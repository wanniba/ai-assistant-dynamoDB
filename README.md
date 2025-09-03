# AI助手DynamoDB仓库层

一个功能完整的DynamoDB操作封装库，专为AI助手应用设计，提供类型安全的数据库操作接口。

## 🚀 特性

- **类型安全**: 完整的TypeScript支持，提供类型安全的数据库操作
- **功能丰富**: 支持CRUD、批量操作、分页查询、原子计数器等
- **本地开发**: 内置Docker Compose配置，支持本地DynamoDB开发
- **灵活配置**: 支持本地和生产环境配置
- **易于使用**: 简洁的API设计，降低使用复杂度

## 📦 安装

```bash
npm install
```

## 🛠️ 本地开发环境设置

### 1. 启动本地DynamoDB

```bash
# 启动DynamoDB本地实例和管理界面
npm run docker:up
```

这将启动：
- DynamoDB Local: http://localhost:8000
- DynamoDB Admin UI: http://localhost:8001

### 2. 创建表

```bash
# 创建DynamoDB表
npm run dynamodb:create-table
```

### 3. 配置环境变量

复制环境变量示例文件：
```bash
cp env.example .env
```

编辑 `.env` 文件，配置你的环境变量。

## 📖 使用方法

### 基本用法

```typescript
import { Repository } from './repository';
import { UserEntity } from './schema';

// 创建Repository实例
const userRepo = new Repository<UserEntity>({
  region: 'us-east-1',
  endpoint: 'http://localhost:8000',
  credentials: {
    accessKeyId: 'dummy',
    secretAccessKey: 'dummy',
  },
}, 'ai-assistant-table');

// 创建用户
const user: UserEntity = {
  Partition_Key: 'USER#user123',
  Sort_Key: 'PROFILE',
  userId: 'user123',
  username: 'testuser',
  email: 'test@example.com',
  createdAt: Date.now(),
  updatedAt: Date.now(),
};

await userRepo.putItem(user);

// 获取用户
const retrievedUser = await userRepo.getItem('USER#user123', 'PROFILE');
```

### 批量操作

```typescript
// 批量插入
const users: UserEntity[] = [/* 用户数组 */];
await userRepo.batchPutItems(users);

// 批量获取
const userIds = ['user1', 'user2', 'user3'];
const users = await userRepo.loadItems('USER#', userIds);
```

### 分页查询

```typescript
const pageResult = await userRepo.queryPageItems(
  {
    TableName: 'ai-assistant-table',
    KeyConditionExpression: '#pk = :pk',
    ExpressionAttributeNames: { '#pk': 'Partition_Key' },
    ExpressionAttributeValues: { ':pk': { S: 'USER#user123' } },
  },
  {
    page_size: 10,
    forward: true,
  }
);
```

### 原子计数器

```typescript
// 创建并递增计数器
const count = await userRepo.atomicCounterCreate('USER#user123', 'METADATA');

// 递增现有计数器
const newCount = await userRepo.atomicCounter('USER#user123', 'METADATA');
```

## 🏗️ 项目结构

```
ai-assistant-dynamoDB/
├── repository.ts          # 主要的Repository类
├── schema.ts             # 数据模型和类型定义
├── example.ts            # 使用示例
├── package.json          # 项目配置
├── tsconfig.json         # TypeScript配置
├── docker-compose.yml    # 本地DynamoDB配置
├── env.example           # 环境变量示例
├── scripts/              # 辅助脚本
│   ├── create-table.js   # 创建表脚本
│   └── delete-table.js   # 删除表脚本
└── README.md             # 项目说明
```

## 🔧 可用脚本

```bash
# 开发
npm run dev              # 启动开发服务器
npm run build            # 构建项目
npm run start            # 启动生产服务器

# 测试
npm test                 # 运行测试
npm run test:watch       # 监视模式运行测试

# 代码质量
npm run lint             # 代码检查
npm run lint:fix         # 自动修复代码问题

# Docker
npm run docker:up        # 启动本地DynamoDB
npm run docker:down      # 停止本地DynamoDB

# 数据库管理
npm run dynamodb:create-table  # 创建表
npm run dynamodb:delete-table  # 删除表
```

## 📊 数据模型

### 用户实体 (UserEntity)
```typescript
interface UserEntity {
  Partition_Key: string;  // "USER#userId"
  Sort_Key: string;       // "PROFILE"
  userId: string;
  username: string;
  email: string;
  createdAt: number;
  updatedAt: number;
  expiration_time?: number; // TTL字段
}
```

### 消息实体 (MessageEntity)
```typescript
interface MessageEntity {
  Partition_Key: string;  // "MESSAGE#conversationId"
  Sort_Key: string;       // "MESSAGE#timestamp#messageId"
  messageId: string;
  conversationId: string;
  content: string;
  senderId: string;
  timestamp: number;
  messageType: 'text' | 'image' | 'file';
  expiration_time?: number; // TTL字段
}
```

### 会话实体 (ConversationEntity)
```typescript
interface ConversationEntity {
  Partition_Key: string;  // "CONVERSATION#conversationId"
  Sort_Key: string;       // "METADATA"
  conversationId: string;
  title: string;
  participants: string[];
  createdAt: number;
  updatedAt: number;
  lastMessageAt?: number;
  expiration_time?: number; // TTL字段
}
```

## 🌐 环境配置

### 本地开发环境
```env
TABLE_NAME=ai-assistant-table
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=dummy
AWS_SECRET_ACCESS_KEY=dummy
DYNAMODB_ENDPOINT=http://localhost:8000
NODE_ENV=development
```

### 生产环境
```env
TABLE_NAME=your-production-table
AWS_REGION=us-west-2
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
NODE_ENV=production
```

## 🔍 运行示例

```bash
# 运行完整示例
npx ts-node example.ts
```

## 🤝 贡献

欢迎提交Issue和Pull Request来改进这个项目。

## 📄 许可证

MIT License
