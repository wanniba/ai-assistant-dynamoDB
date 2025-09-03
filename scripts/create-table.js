const { DynamoDBClient, CreateTableCommand } = require('@aws-sdk/client-dynamodb');

// 配置DynamoDB客户端
const client = new DynamoDBClient({
  region: process.env.AWS_REGION || 'us-east-1',
  endpoint: process.env.DYNAMODB_ENDPOINT || 'http://localhost:8000',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'dummy',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'dummy',
  },
});

const tableName = process.env.TABLE_NAME || 'ai-assistant-table';

async function createTable() {
  const params = {
    TableName: tableName,
    KeySchema: [
      {
        AttributeName: 'Partition_Key',
        KeyType: 'HASH', // 分区键
      },
      {
        AttributeName: 'Sort_Key',
        KeyType: 'RANGE', // 排序键
      },
    ],
    AttributeDefinitions: [
      {
        AttributeName: 'Partition_Key',
        AttributeType: 'S', // 字符串类型
      },
      {
        AttributeName: 'Sort_Key',
        AttributeType: 'S', // 字符串类型
      },
      {
        AttributeName: 'GIdxS1',
        AttributeType: 'S', // 全局二级索引的分区键
      },
      {
        AttributeName: 'GIdxS1_Sort',
        AttributeType: 'S', // 全局二级索引的排序键
      },
    ],
    GlobalSecondaryIndexes: [
      {
        IndexName: 'GIdxS1',
        KeySchema: [
          {
            AttributeName: 'GIdxS1',
            KeyType: 'HASH',
          },
          {
            AttributeName: 'GIdxS1_Sort',
            KeyType: 'RANGE',
          },
        ],
        Projection: {
          ProjectionType: 'ALL', // 投影所有属性
        },
        ProvisionedThroughput: {
          ReadCapacityUnits: 5,
          WriteCapacityUnits: 5,
        },
      },
    ],
    ProvisionedThroughput: {
      ReadCapacityUnits: 5,
      WriteCapacityUnits: 5,
    },
    TimeToLiveSpecification: {
      AttributeName: 'expiration_time',
      Enabled: true,
    },
  };

  try {
    console.log(`正在创建表: ${tableName}...`);
    const command = new CreateTableCommand(params);
    const result = await client.send(command);
    console.log('✅ 表创建成功!');
    console.log('表状态:', result.TableDescription.TableStatus);
    console.log('表ARN:', result.TableDescription.TableArn);
  } catch (error) {
    if (error.name === 'ResourceInUseException') {
      console.log(`⚠️  表 ${tableName} 已存在`);
    } else {
      console.error('❌ 创建表失败:', error.message);
      process.exit(1);
    }
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  createTable().catch(console.error);
}

module.exports = { createTable };
