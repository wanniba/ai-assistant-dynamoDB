import {
  QueryCommand,
  QueryCommandInput,
} from "@aws-sdk/client-dynamodb";
import { Repository } from "../table/baseRepo";
import { NativeAttributeValue, unmarshall } from "@aws-sdk/util-dynamodb";

// 分页相关接口
export interface PageOutput<T> {
  startKey?: string;
  itemList: T[];
}

export interface contextPageOutput<T> {
  aboveKey?: string;
  belowKey?: string;
  itemList: T[];
}

export interface PageInput {
  start_key?: string;
  page_size?: number;
  forward?: boolean;
}

/**
 * 解码分页开始键
 * @param startKey 编码的分页键
 * @returns 解码后的键对象
 */
export function decodeStartKey(
  startKey: string
): Record<string, NativeAttributeValue> {
  try {
    if (startKey.length > 0) {
      return JSON.parse(Buffer.from(startKey, "base64").toString()) as Record<
        string,
        NativeAttributeValue
      >;
    }
    return {};
  } catch (e) {
    console.error("decodeStartKey error", startKey, e);
    return {};
  }
}

/**
 * 编码分页开始键
 * @param exclusiveStartKey 要编码的键对象
 * @returns 编码后的字符串
 */
export function encodeStartKey(
  exclusiveStartKey: Record<string, NativeAttributeValue>
): string {
  try {
    return Buffer.from(JSON.stringify(exclusiveStartKey)).toString("base64");
  } catch (e) {
    console.error("encodeStartKey error", exclusiveStartKey, e);
    return "";
  }
}

/**
 * 分页查询项目
 * @param repo Repository 实例
 * @param params 查询参数
 * @param pageInput 分页输入参数
 * @returns 分页查询结果
 */
export async function queryPageItems<T>(
  repo: Repository<T>,
  params: QueryCommandInput,
  pageInput: PageInput
): Promise<PageOutput<T>> {
  console.log(`## queryPageItems pageInput-> ${JSON.stringify(pageInput)}`);
  try {
    if (pageInput?.start_key !== undefined && pageInput?.start_key !== "") {
      params.ExclusiveStartKey = decodeStartKey(pageInput.start_key);
    }
    if (pageInput?.page_size !== undefined) {
      params.Limit = pageInput.page_size;
    } else {
      params.Limit = 20;
    }
    params.ScanIndexForward = pageInput.forward ?? false;
    console.log("## pageQueryItems ->", params);
    const command = new QueryCommand(params);
    const res = await (repo as any).client.send(command);
    console.log("## queryPageItems res ->", res);
    const out: PageOutput<T> = { itemList: [], startKey: "" };
    if (res.LastEvaluatedKey !== undefined) {
      out.startKey = encodeStartKey(res.LastEvaluatedKey);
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
