# 快速启动指南

## 🚀 立即开始

### 1. 安装依赖
```bash
npm install
```

### 2. 构建项目
```bash
npm run build
```

### 3. 运行简单测试
```bash
npx ts-node test-simple.ts
```

## 🐳 本地DynamoDB环境（可选）

如果你有Docker，可以启动本地DynamoDB：

### 启动DynamoDB
```bash
# 确保Docker正在运行
npm run docker:up
```

### 创建表
```bash
npm run dynamodb:create-table
```

### 运行完整示例
```bash
npx ts-node example.ts
```

### 停止DynamoDB
```bash
npm run docker:down
```

## 📝 基本使用

```typescript
import { Repository } from './repository';
import { UserEntity } from './schema';

// 创建Repository实例
const userRepo = new Repository<UserEntity>({
  region: 'us-east-1',
  endpoint: 'http://localhost:8000', // 本地DynamoDB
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

// 保存用户
await userRepo.putItem(user);

// 获取用户
const retrievedUser = await userRepo.getItem('USER#user123', 'PROFILE');
```

## 🔧 可用命令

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

# Docker（需要Docker运行）
npm run docker:up        # 启动本地DynamoDB
npm run docker:down      # 停止本地DynamoDB

# 数据库管理（需要DynamoDB运行）
npm run dynamodb:create-table  # 创建表
npm run dynamodb:delete-table  # 删除表
```

## 📁 项目结构

```
ai-assistant-dynamoDB/
├── repository.ts          # 主要的Repository类
├── schema.ts             # 数据模型和类型定义
├── example.ts            # 完整使用示例
├── test-simple.ts        # 简单测试脚本
├── package.json          # 项目配置
├── tsconfig.json         # TypeScript配置
├── docker-compose.yml    # 本地DynamoDB配置
├── env.example           # 环境变量示例
├── scripts/              # 辅助脚本
│   ├── create-table.js   # 创建表脚本
│   └── delete-table.js   # 删除表脚本
└── README.md             # 详细文档
```

## 🎯 下一步

1. 查看 `example.ts` 了解完整的使用示例
2. 阅读 `README.md` 获取详细文档
3. 根据需要修改 `schema.ts` 中的数据模型
4. 开始构建你的AI助手应用！

## ❓ 需要帮助？

- 查看 `README.md` 获取完整文档
- 运行 `npx ts-node test-simple.ts` 验证安装
- 检查 `example.ts` 了解使用方法
