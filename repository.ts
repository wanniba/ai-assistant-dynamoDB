import {
    AttributeValue,
    BatchGetItemCommand,
    BatchGetItemCommandInput,
    BatchGetItemOutput,
    BatchWriteItemCommand,
    BatchWriteItemCommandInput,
    DeleteItemCommand,
    DynamoDBClient,
    DynamoDBClientConfig,
    GetItemCommand,
    GetItemOutput,
    PutItemCommand,
    QueryCommand,
    QueryCommandInput,
    Select,
    UpdateItemCommand,
    UpdateItemCommandInput,
  } from "@aws-sdk/client-dynamodb";
  import {
    NativeAttributeValue,
    marshall,
    unmarshall,
  } from "@aws-sdk/util-dynamodb";
  import { UpdateItemCommandOutput } from "@aws-sdk/client-dynamodb";
  import { GIdx_S1, GIdxS1, Index } from "./schema";
  export const schema = {
    pk: {
      pk: "Partition_Key",
      sk: "Sort_Key",
    },
    GIdx: {
      pk: "GIdx_Partition",
      sk: "GIdx_Sort",
    },
  };
  
  export enum ValueType {
    str = "string",
    num = "number",
  }
  export interface SchemaIndex {
    name?: string;
    pk: string;
    sk?: string;
  }
  export interface BaseItem {
    Partition_Key: string;
    Sort_Key: string;
  }
  
  export interface PageOutput<T> {
    startKey?: string;
    itemList: T[];
  }
  
  export interface NewPageOutput<T> {
    start_key?: string;
    itemList: T[];
  }
  export interface contextPageOutput<T> {
    above_key?: string;
    below_key?: string;
    itemList: T[];
  }
  export interface PageInput {
    start_key?: string;
    page_size?: number;
    forward?: boolean;
  }
  const marshallOptions = {
    convertClassInstanceToMap: true,
    removeUndefinedValues: true,
  };
  
  export class Repository<T> {
    protected config: DynamoDBClientConfig;
    protected tableName: string;
    protected client: DynamoDBClient;
    constructor(config?: DynamoDBClientConfig, tableName?: string) {
      this.config = config ? config : {};
      this.tableName = tableName ? tableName : (process.env['TABLE_NAME'] as string);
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
    async putMarshallItem(item: Record<string, AttributeValue>): Promise<void> {
      // 将ts对象转成dynamodb item 对象
      try {
        // console.log("## put item ->", item);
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
    async getItemRecord(
      pk: string,
      sk: string
    ): Promise<Record<string, AttributeValue>> {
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
          return getResult.Item;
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
    async updateItem(input: UpdateItemCommandInput): Promise<UpdateItemCommandOutput> {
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
  
    async atomicCounter(pk: string, sk: string): Promise<number> {
      const input: UpdateItemCommandInput = {
        TableName: this.tableName,
        Key: {
          Partition_Key: { S: pk },
          Sort_Key: { S: sk },
        },
        UpdateExpression: "SET countIdx = countIdx + :val",
        ExpressionAttributeValues: {
          ":val": { N: "1" }, // 增加访问量的数量
        },
        ReturnValues: "UPDATED_NEW", // 返回更新后的值
      };
      const res = await this.updateItem(input);
      console.log(`## atomicCounterres -> ${JSON.stringify(res)}`);
      return Number(res.Attributes?.['countIdx']?.N);
    }
  
    async addCount(
      pk: string,
      sk: string,
      attribute: string,
      addNumber: number
    ): Promise<void> {
      const input: UpdateItemCommandInput = {
        TableName: this.tableName,
        Key: marshall({
          Partition_Key: pk,
          Sort_Key: sk,
        }),
        UpdateExpression: `SET  ${attribute} = ${attribute} + :val`,
        ExpressionAttributeValues: marshall({
          ":val": addNumber, // 增加访问量的数量
        }),
        ReturnValues: "UPDATED_NEW", // 返回更新后的值
      };
      await this.updateItem(input);
    }
    async atomicCounterCreate(pk: string, sk: string): Promise<number> {
      if (!(await this.isItemExist(pk, sk))) {
        const params = {
          TableName: this.tableName,
          Item: marshall({
            Partition_Key: pk,
            Sort_Key: sk,
            countIdx: 0,
          }),
        };
        console.log("## create new Counter ->", JSON.stringify(params));
        const command = new PutItemCommand(params);
        await this.client.send(command);
      }
      return this.atomicCounter(pk, sk);
    }
    async isItemExist(pk: string, sk: string): Promise<boolean> {
      try {
        await this.getItem(pk, sk);
        return true;
      } catch (error) {
        return false;
      }
    }
    // --------------------------- utils ------------------
  
    public decodeStartKey(
      startKey: string
    ): Record<string, NativeAttributeValue> {
      try {
        if (startKey.length > 0) {
          return JSON.parse(Buffer.from(startKey, "base64").toString()) as Record<
            string,
            NativeAttributeValue
          >;
        } else {
          return {};
        }
      } catch (e) {
        console.error("decodeStartKey error", startKey, e);
        return {};
      }
    }
  
    public encodeStartKey(
      exclusiveStartKey: Record<string, NativeAttributeValue>
    ): string {
      try {
        return Buffer.from(JSON.stringify(exclusiveStartKey)).toString("base64");
      } catch (e) {
        console.error("encodeStartKey error", exclusiveStartKey, e);
        return "";
      }
    }
  
    // --------------------------- query enhance function ------------------
    async queryPageItems(
      params: QueryCommandInput,
      pageInput: PageInput
    ): Promise<PageOutput<T>> {
      console.log(`##  queryPageItems pageInput-> ${JSON.stringify(pageInput)}`);
      try {
        if (pageInput?.start_key !== undefined && pageInput?.start_key !== "") {
          params.ExclusiveStartKey = this.decodeStartKey(pageInput.start_key);
        }
        if (pageInput?.page_size !== undefined) {
          params.Limit = pageInput.page_size;
        } else {
          params.Limit = 20;
        }
        params.ScanIndexForward = pageInput.forward ?? false;
        console.log("## pageQueryItems ->", params);
        const command = new QueryCommand(params);
        const res = await this.client.send(command);
        console.log("## queryPageItems res ->", res);
        const out: PageOutput<T> = { itemList: [], startKey: "" };
        if (res.LastEvaluatedKey !== undefined) {
          out.startKey = this.encodeStartKey(res.LastEvaluatedKey);
        }
        if (res.Items !== undefined && res.Items.length > 0) {
          out.itemList = res.Items.map(
            (item: NativeAttributeValue) => unmarshall(item) as T
          );
        }
        return out;
      } catch (e) {
        console.error("pageQueryItems failed.", e);
        throw new Error("query items failed.");
      }
    }
    async queryAllItems(input: QueryCommandInput): Promise<T[]> {
      try {
        let done = false;
        let items: T[] = [];
        while (!done) {
          // console.log(`##  queryAllItems input-> ${JSON.stringify(input)}`);
          const command = new QueryCommand(input);
          const res = await this.client.send(command);
          // console.log(`##  queryAllItems res-> ${JSON.stringify(res)}`);
          if (res.Items !== undefined && res.Items.length > 0) {
            items = items.concat(
              res.Items.map((item: NativeAttributeValue) => unmarshall(item) as T)
            );
          }
          // console.log(`##  queryAllItems items-> ${JSON.stringify(items)}`);
          if (res.LastEvaluatedKey) {
            input.ExclusiveStartKey = res.LastEvaluatedKey;
          } else {
            done = true;
          }
        }
        return items;
      } catch (e) {
        console.error(
          `!! query all items failed input -> ${JSON.stringify(input)}`
        );
        console.error(`!! error -> ${JSON.stringify((e as Error).message)}`);
        throw new Error("query all qitems failed.");
      }
    }
    protected async getAllItemsByPrefix(
      prefix: string,
      key: Index
    ): Promise<T[]> {
      const input: QueryCommandInput = {
        TableName: this.tableName,
        IndexName: key.name,
        KeyConditionExpression: "#pk = :pk",
        ExpressionAttributeNames: {
          "#pk": key.pk,
        },
        ExpressionAttributeValues: marshall({ ":pk": prefix }),
      };
      return await this.queryAllItems(input);
    }
    protected async getPageItemsByPrefix(
      prefix: string,
      key: Index,
      page: PageInput
    ): Promise<PageOutput<T>> {
      const input: QueryCommandInput = {
        TableName: this.tableName,
        IndexName: key.name,
        KeyConditionExpression: "#pk = :pk",
        ExpressionAttributeNames: {
          "#pk": key.pk,
        },
        ExpressionAttributeValues: marshall({ ":pk": prefix }),
      };
      return await this.queryPageItems(input, page);
    }
    // only use when entity schema match {pk:"prefix#id",sk:"#"}
    async loadItems(prefix: string, id_list: string[]): Promise<T[]> {
      console.log(`>> loadItems ${prefix} len ->[${id_list.length}]`);
      if (id_list.length === 0) {
        return [];
      }
      const keys = id_list.map((id) =>
        marshall({
          Partition_Key: prefix + id,
          Sort_Key: "#",
        })
      );
  
      const input: BatchGetItemCommandInput = {
        RequestItems: {
          [this.tableName]: {
            Keys: keys,
          },
        },
      };
      console.log(`>> load item input ->${JSON.stringify(input)}`);
      const command = new BatchGetItemCommand(input);
      // 一个 BatchGetItem 操作可包含多达 100 个单独的 GetItem 请求且可检索多达 16 MB 的数据。此外，一个 BatchGetItem 操作可从多个表中检索项目。
      const response: BatchGetItemOutput = await this.client.send(command);
      console.log(`## response -> ${JSON.stringify(response)}`);
      const resMap = new Map<string, unknown>();
      if (response?.Responses?.[this.tableName] !== undefined) {
        for (const item of response?.Responses?.[this.tableName] || []) {
          // console.log(`## item -> ${JSON.stringify(item)}`);
          // console.log(
          //   `## key -> ${JSON.stringify(item.Partition_Key.S as string)}`
          // );
          // console.log(`## value -> ${JSON.stringify(unmarshall(item) as T)}`);
          resMap.set(item['Partition_Key']?.S as string, unmarshall(item) as T);
          // console.log(`## resMap -> ${JSON.stringify(resMap)}`);
        }
      }
      console.log(`## resMap -> ${JSON.stringify(resMap)}`);
      // 根据 id_list 的顺序重新排列响应数据
      const itemList: Array<unknown> = id_list.map((id) =>
        resMap.get(prefix + id)
      );
      console.log(`## itemList -> ${JSON.stringify(itemList)}`);
      const list: T[] = itemList.filter((item): item is T => item !== undefined);
      return list;
    }
    async batchPutItems(tList: T[]): Promise<void> {
      const batches: any[][] = [];
      for (let i = 0; i < tList.length; i += 25) {
        batches.push(tList.slice(i, i + 25));
      }
  
      const promises = batches.map(async (batch) => {
        const items: any[] = [];
        for (const t of batch) {
          items.push({
            PutRequest: {
              Item: marshall(t, marshallOptions),
            },
          });
        }
        const tableItems = { [this.tableName]: items };
        const input: BatchWriteItemCommandInput = {
          RequestItems: tableItems,
        };
        const command = new BatchWriteItemCommand(input);
        console.log(`## BatchWriteItemCommand -> ${JSON.stringify(command)}`);
        await this.client.send(command);
      });
      await Promise.all(promises);
    }
  
    async batchDeleteItems(tList: Record<string, any>[]): Promise<void> {
      const batches: any[][] = [];
      for (let i = 0; i < tList.length; i += 25) {
        batches.push(tList.slice(i, i + 25));
      }
      const promises = batches.map(async (batch) => {
        const items: any[] = [];
        for (const t of batch) {
          items.push({
            DeleteRequest: {
              Key: marshall({
                Partition_Key: t.Partition_Key,
                Sort_Key: t.Sort_Key,
              }),
            },
          });
        }
        const tableItems = { [this.tableName]: items };
        const input: BatchWriteItemCommandInput = {
          RequestItems: tableItems,
        };
        console.log(`##  batch delete input -> ${JSON.stringify(input)}`);
        const command = new BatchWriteItemCommand(input);
        await this.client.send(command);
      });
      await Promise.all(promises);
    }
  
    async countItems(input: QueryCommandInput): Promise<number> {
      console.log(`## countItems input->  ${JSON.stringify(input)}`);
      const res = await this.client.send(new QueryCommand(input));
      console.log(`## countItems res -> ${JSON.stringify(res)}`);
      if (res.Count) {
        return res.Count;
      } else {
        return 0;
      }
    }
    // only use when set GidS1 as table name
    protected async clearTableTTL(table: string): Promise<void> {
      const now = Math.floor(Date.now() / 1000);
      const input: QueryCommandInput = {
        TableName: this.tableName,
        IndexName: "GIdxS1",
        KeyConditionExpression: "#pk = :pk",
        ExpressionAttributeNames: {
          "#pk": "GIdxS1",
          "#expiration_time": "expiration_time",
        },
        ExpressionAttributeValues: marshall({ ":pk": table, ":now": now }),
        FilterExpression: `attribute_exists(#expiration_time) AND #expiration_time < :now`,
      };
      const expiredItems = await this.queryAllItems(input);
      await this.batchDeleteItems(expiredItems as Record<string, any>[]);
    }
    // --------------------------- customization function ------------------
    async updateAttrStr(
      pk: string,
      sk: string,
      attr: string,
      value: string | number
    ): Promise<void> {
      const marshalledValue = marshall({ [attr]: value });
      const input: UpdateItemCommandInput = {
        TableName: this.tableName,
        Key: marshall({
          Partition_Key: pk,
          Sort_Key: sk,
        }),
        UpdateExpression: "SET #attr = :value",
        ExpressionAttributeNames: {
          "#attr": attr,
        },
        ExpressionAttributeValues: {
          ":value": marshalledValue[attr]!,
        },
      };
      await this.updateItem(input);
    }
  
    async countByIdxBetween(
      index: SchemaIndex,
      pk: string,
      start: string,
      end: string,
      valueType: ValueType
    ): Promise<number> {
      let attributeValues: { [key: string]: any };
      if (valueType === ValueType.num) {
        attributeValues = {
          ":pk": { S: pk },
          ":start": { N: start },
          ":end": { N: end },
        };
      } else {
        attributeValues = {
          ":pk": { S: pk },
          ":start": { S: start },
          ":end": { S: end },
        };
      }
      const input: QueryCommandInput = {
        TableName: this.tableName,
        IndexName: index.name,
        KeyConditionExpression: "#pk = :pk AND #sk BETWEEN :start AND :end",
        ExpressionAttributeNames: {
          "#pk": index.pk,
          "#sk": index.sk!,
        },
        ExpressionAttributeValues: attributeValues,
        Select: Select.COUNT,
      };
      return this.countItems(input);
    }
    async countByPk(pk: string, filterTTl = false): Promise<number> {
      const input: QueryCommandInput = {
        TableName: this.tableName,
        KeyConditionExpression: "#pk = :pk",
        ExpressionAttributeNames: {
          "#pk": "Partition_Key",
        },
        ExpressionAttributeValues: marshall({
          ":pk": pk,
        }),
        Select: Select.COUNT,
      };
      if (filterTTl) {
        const now = Math.floor(Date.now() / 1000);
        input.FilterExpression = `attribute_not_exists(#expiration_time) OR #expiration_time > :now`;
        input.ExpressionAttributeNames!["#expiration_time"] = "expiration_time";
        input.ExpressionAttributeValues = marshall({ ":pk": pk, ":now": now });
      }
      return this.countItems(input);
    }
    async queryByIdxPk(
      index: SchemaIndex,
      pk: string,
      forward = true
    ): Promise<T[]> {
      const input = this.makeQueryByPk(index, pk, forward);
      return this.queryItems(input);
    }
  
    protected async queryPageByIdxPk(
      index: SchemaIndex,
      pk: string,
      page: PageInput,
      filterTTl = false
    ): Promise<PageOutput<T>> {
      console.log(`## page -> ${JSON.stringify(page)}`);
      const input = this.makeQueryByPk(index, pk, page.forward ?? true, filterTTl);
      console.log(`## queryPageByIdxPk input -> ${JSON.stringify(input)}`);
      return await this.queryPageItems(input, page);
    }
  
    protected async queryPageByIdxPkFilter(
      index: SchemaIndex,
      pk: string,
      page: PageInput
    ): Promise<PageOutput<T>> {
      console.log(`## page -> ${JSON.stringify(page)}`);
      const input = this.makeQueryByPk(index, pk, page.forward ?? true);
      console.log(`## queryPageByIdxPk input -> ${JSON.stringify(input)}`);
      return await this.queryPageItems(input, page);
    }
    protected async queryAllByIdxPk(
      index: SchemaIndex,
      pk: string,
      forward = true,
      filterTTl = false
    ): Promise<T[]> {
      const input = this.makeQueryByPk(index, pk, forward, filterTTl);
      return await this.queryAllItems(input);
    }
    protected async queryAllByGIdxS1(GIdxS1: string): Promise<T[]> {
      const input = this.makeQueryByGIdxS1(GIdxS1);
      return await this.queryAllItems(input);
    }
    protected async clearAllByIdxPk(
      index: SchemaIndex,
      pk: string,
      forward = true
    ): Promise<void> {
      const items = await this.queryAllByIdxPk(index, pk, forward);
      const userPromises = items.map(async (item) => {
        const base = item as BaseItem;
        await this.delItem(base.Partition_Key, base.Sort_Key);
      });
      await Promise.allSettled(userPromises);
    }
    // only use for entity witch put table name as GIdxS1
    protected async queryPageTable(
      table: string,
      page: PageInput,
      forward = true
    ): Promise<PageOutput<T>> {
      const input = this.makeQueryByPk(GIdx_S1, table, forward);
      return this.queryPageItems(input, page);
    }
    // 使用主键查询
    protected async pageQueryMain(
      pk: string,
      page: PageInput,
      forward = true
    ): Promise<PageOutput<T>> {
      const input = this.makeQueryInputByMain(pk, forward);
      return this.queryPageItems(input, page);
    }
    // ================= generate input ============
    makeQueryByPk(
      index: SchemaIndex,
      pk: string,
      forward: boolean,
      filterTTl = false
    ): QueryCommandInput {
      const input: QueryCommandInput = {
        TableName: this.tableName,
        // IndexName: index.name,
        KeyConditionExpression: "#pk = :pk",
        ExpressionAttributeNames: {
          "#pk": index.pk,
        },
        ExpressionAttributeValues: { ":pk": { S: pk } },
        ScanIndexForward: forward,
      };
      if (filterTTl) {
        const now = Math.floor(Date.now() / 1000);
        input.FilterExpression = `attribute_not_exists(#expiration_time) OR #expiration_time > :now`;
        input.ExpressionAttributeNames!["#expiration_time"] = "expiration_time";
        input.ExpressionAttributeValues = marshall({ ":pk": pk, ":now": now });
      }
      if (index.name) {
        input.IndexName = index.name;
      }
      return input;
    }
    protected makeQueryInputByMain(
      pk: string,
      forward: boolean
    ): QueryCommandInput {
      const input: QueryCommandInput = {
        TableName: this.tableName,
        KeyConditionExpression: "#pk = :pk",
        ExpressionAttributeNames: {
          "#pk": "Partition_Key",
        },
        ExpressionAttributeValues: { ":pk": { S: pk } },
        ScanIndexForward: forward,
      };
      return input;
    }
    makeQueryByGIdxS1(pk: string, forward?: boolean): QueryCommandInput {
      const input: QueryCommandInput = {
        TableName: this.tableName,
        IndexName: GIdxS1.name,
        KeyConditionExpression: "#pk = :pk",
        ExpressionAttributeNames: {
          "#pk": GIdxS1.pk,
        },
        ExpressionAttributeValues: { ":pk": { S: pk } },
      };
      if (forward !== undefined) {
        input.ScanIndexForward = forward;
      }
      return input;
    }
    genQueryInputEqualWithSortKey(
      idx: SchemaIndex,
      pk: string,
      sk: string | number
    ): QueryCommandInput {
      const input: QueryCommandInput = {
        TableName: this.tableName,
        IndexName: idx.name,
        KeyConditionExpression: "#pk = :pk and #sk = :sk ",
        ExpressionAttributeNames: {
          "#pk": idx.pk,
          "#sk": idx.sk as string,
        },
        ExpressionAttributeValues: marshall(
          {
            ":pk": pk,
            ":sk": sk,
          },
          marshallOptions
        ),
      };
      return input;
    }
  
    genQueryInputEqual(idx: SchemaIndex, pk: string): QueryCommandInput {
      const input: QueryCommandInput = {
        TableName: this.tableName,
        IndexName: idx.name,
        KeyConditionExpression: "#pk = :pk",
        ExpressionAttributeNames: {
          "#pk": idx.pk,
        },
        ExpressionAttributeValues: marshall(
          {
            ":pk": pk,
          },
          marshallOptions
        ),
      };
      return input;
    }
  
    genQueryInputGreaterThan(
      idx: SchemaIndex,
      pk: string,
      sk: number | string
    ): QueryCommandInput {
      const input: QueryCommandInput = {
        TableName: this.tableName,
        IndexName: idx.name,
        KeyConditionExpression: "#pk = :pk and #sk > :sk",
        ExpressionAttributeNames: {
          "#pk": idx.pk,
          "#sk": idx.sk!,
        },
        ExpressionAttributeValues: marshall(
          {
            ":pk": pk,
            ":sk": sk,
          },
          marshallOptions
        ),
      };
      return input;
    }
    genQueryInoutNotLessThan(
      idx: SchemaIndex,
      pk: string,
      sk: number | string
    ): QueryCommandInput {
      const input: QueryCommandInput = {
        TableName: this.tableName,
        IndexName: idx.name,
        KeyConditionExpression: "#pk = :pk and #sk >= :sk",
        ExpressionAttributeNames: {
          "#pk": idx.pk,
          "#sk": idx.sk!,
        },
        ExpressionAttributeValues: marshall(
          {
            ":pk": pk,
            ":sk": sk,
          },
          marshallOptions
        ),
      };
      return input;
    }
    CountNumber(
      idx: SchemaIndex,
      pk: string,
      sk?: number | string
    ): QueryCommandInput {
      const input: QueryCommandInput = {
        TableName: this.tableName,
        IndexName: idx.name,
        KeyConditionExpression: "#pk = :pk",
        ExpressionAttributeNames: {
          "#pk": idx.pk,
        },
        ExpressionAttributeValues: marshall(
          {
            ":pk": pk,
          },
          marshallOptions
        ),
        Select: "COUNT",
      };
      if (sk) {
        input.KeyConditionExpression += " and #sk > :sk";
        input.ExpressionAttributeNames!["#sk"] = idx.sk!;
        input.ExpressionAttributeValues = marshall(
          {
            ":pk": pk,
            ":sk": sk,
          },
          marshallOptions
        );
      }
      return input;
    }
  }
  