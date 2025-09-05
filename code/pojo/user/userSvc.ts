import { UserRepo } from "./userRepo";
import { addIndex, genPrimaryKey } from "./user";
import { batchPutItems, batchDeleteItems } from "code/dynamodb/func/batchUtils";
import { queryPageItems, PageInput, PageOutput } from "code/dynamodb/func/pageUtils";

/**
 * 用户业务对象接口
 */
export interface UserEntity {
  id: string;
  name: string;
  sex: string;
  class: string;
}

/**
 * 用户查询条件
 */
export interface UserQuery {
  name?: string;
  sex?: string;
  class?: string;
}

// 获取 UserRepo 实例

/**
 * 创建用户
 * @param user 用户业务对象
 * @returns 创建的用户
 */
export async function createUser(user: UserEntity): Promise<UserEntity> {
  const dbUser = addIndex(user);
  await UserRepo.putItem(dbUser);
  return user;
}

/**
 * 根据 ID 获取用户
 * @param id 用户 ID
 * @returns 用户业务对象
 */
export async function getUserById(id: string): Promise<UserEntity | null> {
  try {
    const keys = genPrimaryKey(id);
    const dbUser = await UserRepo.getItem(keys.pk, keys.sk);
    return {
      id: dbUser.id,
      name: dbUser.name,
      sex: dbUser.sex,
      class: dbUser.class,
    };
  } catch (error) {
    return null;
  }
}

/**
 * 更新用户
 * @param id 用户 ID
 * @param updates 更新字段
 * @returns 更新后的用户
 */
export async function updateUser(
  id: string,
  updates: Partial<UserEntity>
): Promise<UserEntity | null> {
  const keys = genPrimaryKey(id);
  const userRepo = UserRepo;
  const updateInput = {
    TableName: (userRepo as any).tableName,
    Key: {
      Partition_Key: { S: keys.pk },
      Sort_Key: { S: keys.sk },
    },
    UpdateExpression: "SET #name = :name, #sex = :sex, #class = :class",
    ExpressionAttributeNames: {
      "#name": "name",
      "#sex": "sex",
      "#class": "class",
    },
    ExpressionAttributeValues: {
      ":name": { S: updates.name || "" },
      ":sex": { S: updates.sex || "" },
      ":class": { S: updates.class || "" },
    },
  };

  await userRepo.updateItem(updateInput);
  return getUserById(id);
}

/**
 * 删除用户
 * @param id 用户 ID
 * @returns 是否删除成功
 */
export async function deleteUser(id: string): Promise<boolean> {
  try {
    const keys = genPrimaryKey(id);
    await UserRepo.delItem(keys.pk, keys.sk);
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * 获取所有用户（分页）
 * @param pageInput 分页参数
 * @returns 分页结果
 */
export async function getAllUsers(
  pageInput: PageInput
): Promise<PageOutput<UserEntity>> {
  const userRepo = UserRepo;
  const params = {
    TableName: (userRepo as any).tableName,
    KeyConditionExpression: "Partition_Key = :pk",
    ExpressionAttributeValues: {
      ":pk": { S: "User#" },
    },
  };

  const result = await queryPageItems(userRepo, params, pageInput);
  return {
    ...result,
    itemList: result.itemList.map((dbUser) => ({
      id: dbUser.id,
      name: dbUser.name,
      sex: dbUser.sex,
      class: dbUser.class,
    })),
  };
}

/**
 * 根据条件查询用户
 * @param query 查询条件
 * @param pageInput 分页参数
 * @returns 分页结果
 */
export async function searchUsers(
  query: UserQuery,
  pageInput: PageInput
): Promise<PageOutput<UserEntity>> {
  let filterExpression = "";
  const expressionAttributeValues: any = { ":pk": { S: "User#" } };
  const expressionAttributeNames: any = {};

  if (query.name) {
    filterExpression += " AND contains(#name, :name)";
    expressionAttributeNames["#name"] = "name";
    expressionAttributeValues[":name"] = { S: query.name };
  }

  if (query.sex) {
    filterExpression += " AND #sex = :sex";
    expressionAttributeNames["#sex"] = "sex";
    expressionAttributeValues[":sex"] = { S: query.sex };
  }

  if (query.class) {
    filterExpression += " AND #class = :class";
    expressionAttributeNames["#class"] = "class";
    expressionAttributeValues[":class"] = { S: query.class };
  }

  const userRepo = UserRepo;
  const params = {
    TableName: (userRepo as any).tableName,
    KeyConditionExpression: "Partition_Key = :pk",
    FilterExpression: filterExpression.substring(5), // 移除开头的 " AND"
    ExpressionAttributeNames: expressionAttributeNames,
    ExpressionAttributeValues: expressionAttributeValues,
  };

  const result = await queryPageItems(userRepo, params, pageInput);
  return {
    ...result,
    itemList: result.itemList.map((dbUser) => ({
      id: dbUser.id,
      name: dbUser.name,
      sex: dbUser.sex,
      class: dbUser.class,
    })),
  };
}

/**
 * 批量创建用户
 * @param users 用户列表
 * @returns 创建的用户列表
 */
export async function batchCreateUsers(users: UserEntity[]): Promise<UserEntity[]> {
  const dbUsers = users.map((user) => addIndex(user));
  await batchPutItems(UserRepo, dbUsers);
  return users;
}

/**
 * 批量删除用户
 * @param ids 用户 ID 列表
 * @returns 删除成功的数量
 */
export async function batchDeleteUsers(ids: string[]): Promise<number> {
  const keys = ids.map((id) => {
    const key = genPrimaryKey(id);
    return {
      Partition_Key: key.pk,
      Sort_Key: key.sk,
    };
  });

  await batchDeleteItems(UserRepo, keys);
  return ids.length;
}

/**
 * 根据班级获取用户
 * @param className 班级名称
 * @param pageInput 分页参数
 * @returns 分页结果
 */
export async function getUsersByClass(
  className: string,
  pageInput: PageInput
): Promise<PageOutput<UserEntity>> {
  return searchUsers({ class: className }, pageInput);
}

/**
 * 根据性别获取用户
 * @param sex 性别
 * @param pageInput 分页参数
 * @returns 分页结果
 */
export async function getUsersBySex(
  sex: string,
  pageInput: PageInput
): Promise<PageOutput<UserEntity>> {
  return searchUsers({ sex }, pageInput);
}

/**
 * 创建测试用户
 * @param count 创建数量
 * @returns 创建的用户列表
 */
export async function createTestUsers(count: number): Promise<UserEntity[]> {
  const users: UserEntity[] = [];

  for (let i = 1; i <= count; i++) {
    users.push({
      id: `test_${String(i).padStart(3, "0")}`,
      name: `测试用户${i}`,
      sex: i % 2 === 0 ? "女" : "男",
      class: `班级${Math.ceil(i / 10)}`,
    });
  }

  return batchCreateUsers(users);
}

export * as UserSvc from "./userSvc";

