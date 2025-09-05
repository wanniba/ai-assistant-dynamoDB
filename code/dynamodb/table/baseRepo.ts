import {
  DeleteItemCommand,
  DynamoDBClient,
  DynamoDBClientConfig,
  GetItemCommand,
  GetItemOutput,
  PutItemCommand,
  QueryCommand,
  QueryCommandInput,
  UpdateItemCommand,
  UpdateItemCommandInput,
} from "@aws-sdk/client-dynamodb";
import {
  NativeAttributeValue,
  marshall,
  unmarshall,
} from "@aws-sdk/util-dynamodb";
import { UpdateItemCommandOutput } from "@aws-sdk/client-dynamodb";

export const marshallOptions = {
  convertClassInstanceToMap: true,
  removeUndefinedValues: true,
};

export class Repository<T> {
  protected config: DynamoDBClientConfig;
  protected tableName: string;
  protected client: DynamoDBClient;
  constructor(config?: DynamoDBClientConfig, tableName?: string) {
    this.config = config ? config : {};
    this.tableName = tableName
      ? tableName
      : (process.env["TABLE_NAME"] as string);
    this.client = new DynamoDBClient(this.config);
  }
  // --------------------------- base function ------------------
  async putItem(entity: T): Promise<void> {
    // 将ts对象转成dynamodb item 对象
    try {
      console.log("## put entity ->", entity);
      const item = marshall(entity, marshallOptions);
      // console.log("## put TableName ->", this.tableName);
      const params = {
        TableName: this.tableName,
        Item: item,
      };
      // console.log("## put params ->", JSON.stringify(params));
      const command = new PutItemCommand(params);
      await this.client.send(command);
    } catch (e) {
      console.error("!! put item error", e);
      // throw new Error("put item error.");
    }
  }

  async getItem(pk: string, sk: string): Promise<T> {
    const input = {
      TableName: this.tableName,
      Key: {
        Partition_Key: { S: pk },
        Sort_Key: { S: sk },
      },
    };
    try {
      const command = new GetItemCommand(input);
      const getResult: GetItemOutput = await this.client.send(command);
      if (getResult.Item !== undefined) {
        return unmarshall(getResult.Item) as T;
      } else {
        const errorMessage = `Miss get item ${pk} -> ${sk}`;
        throw new Error(errorMessage);
      }
    } catch (e) {
      console.log(`## getItem input ->${JSON.stringify(input)}`);
      console.error("get item error", e);
      throw new Error("get item failed.");
    }
  }

  async delItem(pk: string, sk: string): Promise<void> {
    const params = {
      TableName: this.tableName,
      Key: {
        Partition_Key: { S: pk },
        Sort_Key: { S: sk },
      },
    };
    try {
      const command = new DeleteItemCommand(params);
      await this.client.send(command);
    } catch (e) {
      console.log(`>> del item ${JSON.stringify(params)}`);
      console.error("delete items failed.", e);
      throw new Error("delete items failed.");
    }
  }
  async updateItem(
    input: UpdateItemCommandInput
  ): Promise<UpdateItemCommandOutput> {
    // 将ts对象转成dynamodb item 对象
    try {
      console.log("## Update Input ->", JSON.stringify(input));
      const command = new UpdateItemCommand(input);
      return await this.client.send(command);
    } catch (e) {
      console.error("Update Input item error", e);
      throw new Error("update item error.");
    }
  }

  async queryItems(params: QueryCommandInput): Promise<T[]> {
    try {
      const command = new QueryCommand(params);
      const res = await this.client.send(command);
      if (res.Items !== undefined && res.Items.length > 0) {
        return res.Items.map(
          (item: NativeAttributeValue) => unmarshall(item) as T
        );
      } else {
        return [];
      }
    } catch (e) {
      console.error(`!! query items failed input -> ${JSON.stringify(params)}`);
      throw new Error("query items failed.");
    }
  }
}
