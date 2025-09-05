import {
  BatchWriteItemCommand,
  BatchWriteItemCommandInput,
} from "@aws-sdk/client-dynamodb";
import { marshallOptions, Repository } from "../table/baseRepo";
import { marshall } from "@aws-sdk/util-dynamodb";

/**
 * 批量插入项目
 * @param repo Repository 实例
 * @param tList 要插入的项目列表
 */
export async function batchPutItems<T>(
  repo: Repository<T>,
  tList: T[]
): Promise<void> {
  const batches: T[][] = [];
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
    const tableItems = { [(repo as any).tableName]: items };
    const input: BatchWriteItemCommandInput = {
      RequestItems: tableItems,
    };
    const command = new BatchWriteItemCommand(input);
    console.log(`## BatchWriteItemCommand -> ${JSON.stringify(command)}`);
    await (repo as any).client.send(command);
  });
  await Promise.all(promises);
}

/**
 * 批量删除项目
 * @param repo Repository 实例
 * @param tList 要删除的项目键列表
 */
export async function batchDeleteItems<T>(
  repo: Repository<T>,
  tList: Record<string, any>[]
): Promise<void> {
  const batches: Record<string, any>[][] = [];
  for (let i = 0; i < tList.length; i += 25) {
    batches.push(tList.slice(i, i + 25));
  }
  
  const promises = batches.map(async (batch) => {
    const items: any[] = [];
    for (const t of batch) {
      items.push({
        DeleteRequest: {
          Key: marshall({
            Partition_Key: t["Partition_Key"],
            Sort_Key: t["Sort_Key"],
          }),
        },
      });
    }
    const tableItems = { [(repo as any).tableName]: items };
    const input: BatchWriteItemCommandInput = {
      RequestItems: tableItems,
    };
    console.log(`## batch delete input -> ${JSON.stringify(input)}`);
    const command = new BatchWriteItemCommand(input);
    await (repo as any).client.send(command);
  });
  await Promise.all(promises);
}
