import { Repository } from "code/dynamodb/table/baseRepo";
import { User } from "./user";

/**
 * User Repository - 只负责基本的 CRUD 操作
 * 分页和批量操作通过 utils 和 service 层处理
 */
class UserRepository extends Repository<User.DB> {
  constructor(config?: any, tableName?: string) {
    super(config, tableName);
  }
}

export const UserRepo = new UserRepository();