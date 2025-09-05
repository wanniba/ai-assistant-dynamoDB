# DynamoDB 用户管理系统

基于 TypeScript 和 DynamoDB 的轻量级用户管理系统。

## 🏗️ 架构

```
code/
├── dynamodb/
│   ├── func/           # 工具函数
│   │   ├── batchUtils.ts    # 批量操作
│   │   └── pageUtils.ts     # 分页查询
│   └── table/
│       ├── baseRepo.ts      # 基础 Repository
│       └── schema.ts        # 数据模型
└── pojo/
    └── user/
        ├── user.ts          # 用户数据模型
        ├── userRepo.ts      # 用户 Repository
        └── userSvc.ts       # 用户 Service
```

## 🚀 快速开始

### 1. 安装依赖
```bash
npm install
```

### 2. 启动本地 DynamoDB
```bash
docker-compose up -d
```

### 3. 创建表
```bash
npm run create-table
```

### 4. 运行测试
```bash
npm run test
```

## 📖 使用示例

### 基本使用
```typescript
import { UserService, UserEntity } from "./code/pojo/user/userSvc";

const userService = UserService.getInstance();

// 创建用户
const user: UserEntity = {
  id: "user_001",
  name: "张三",
  sex: "男",
  class: "计算机1班",
};

await userService.createUser(user);

// 获取用户
const retrievedUser = await userService.getUserById("user_001");

// 更新用户
await userService.updateUser("user_001", {
  name: "张三丰",
  class: "计算机2班",
});

// 删除用户
await userService.deleteUser("user_001");
```

### 查询操作
```typescript
// 分页获取所有用户
const pageInput = {
  start_key: "",
  page_size: 10,
  forward: true,
};

const allUsers = await userService.getAllUsers(pageInput);

// 搜索用户
const searchResult = await userService.searchUsers({
  sex: "男",
  class: "计算机1班",
}, pageInput);
```

### 批量操作
```typescript
// 批量创建用户
const users: UserEntity[] = [
  { id: "user_002", name: "李四", sex: "女", class: "计算机1班" },
  { id: "user_003", name: "王五", sex: "男", class: "计算机2班" },
];

await userService.batchCreateUsers(users);

// 批量删除用户
await userService.batchDeleteUsers(["user_002", "user_003"]);
```

## 🧪 测试

### 本地测试（无需 DynamoDB）
```bash
npm run test:local
```

### 完整测试（需要 DynamoDB）
```bash
npm run test
```

## 📁 项目结构

- `code/dynamodb/` - DynamoDB 相关代码
- `code/pojo/` - 业务对象和服务
- `test-local.ts` - 本地测试文件
- `docker-compose.yml` - 本地 DynamoDB 配置

## 🔧 开发

### 编译
```bash
npm run build
```

### 清理
```bash
npm run clean
```

## 📝 特性

- ✅ 类型安全的 TypeScript
- ✅ 轻量级 Service 层
- ✅ 高性能工具函数
- ✅ 分页查询支持
- ✅ 批量操作支持
- ✅ 本地测试支持