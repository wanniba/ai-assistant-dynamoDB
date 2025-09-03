const { DynamoDBClient, DeleteTableCommand } = require('@aws-sdk/client-dynamodb');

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

async function deleteTable() {
  const params = {
    TableName: tableName,
  };

  try {
    console.log(`正在删除表: ${tableName}...`);
    const command = new DeleteTableCommand(params);
    const result = await client.send(command);
    console.log('✅ 表删除成功!');
    console.log('表状态:', result.TableDescription.TableStatus);
  } catch (error) {
    if (error.name === 'ResourceNotFoundException') {
      console.log(`⚠️  表 ${tableName} 不存在`);
    } else {
      console.error('❌ 删除表失败:', error.message);
      process.exit(1);
    }
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  deleteTable().catch(console.error);
}

module.exports = { deleteTable };
