import { Repository } from './repository';
import { UserEntity, MessageEntity, ConversationEntity } from './schema';

// 配置DynamoDB客户端
const config = {
  region: process.env['AWS_REGION'] || 'us-east-1',
  endpoint: process.env['DYNAMODB_ENDPOINT'] || 'http://localhost:8000',
  credentials: {
    accessKeyId: process.env['AWS_ACCESS_KEY_ID'] || 'dummy',
    secretAccessKey: process.env['AWS_SECRET_ACCESS_KEY'] || 'dummy',
  },
};

// 创建Repository实例
const userRepo = new Repository<UserEntity>(config, 'ai-assistant-table');
const messageRepo = new Repository<MessageEntity>(config, 'ai-assistant-table');
const conversationRepo = new Repository<ConversationEntity>(config, 'ai-assistant-table');

// 示例：用户操作
async function userExamples() {
  console.log('=== 用户操作示例 ===');
  
  const userId = 'user123';
  const user: UserEntity = {
    Partition_Key: `USER#${userId}`,
    Sort_Key: 'PROFILE',
    userId,
    username: 'testuser',
    email: 'test@example.com',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  try {
    // 创建用户
    await userRepo.putItem(user);
    console.log('✅ 用户创建成功');

    // 获取用户
    const retrievedUser = await userRepo.getItem(`USER#${userId}`, 'PROFILE');
    console.log('✅ 用户获取成功:', retrievedUser);

    // 更新用户信息
    await userRepo.updateAttrStr(`USER#${userId}`, 'PROFILE', 'username', 'updateduser');
    console.log('✅ 用户更新成功');

    // 检查用户是否存在
    const exists = await userRepo.isItemExist(`USER#${userId}`, 'PROFILE');
    console.log('✅ 用户存在检查:', exists);

  } catch (error) {
    console.error('❌ 用户操作失败:', error);
  }
}

// 示例：消息操作
async function messageExamples() {
  console.log('\n=== 消息操作示例 ===');
  
  const conversationId = 'conv123';
  const messageId = 'msg123';
  const timestamp = Date.now();
  
  const message: MessageEntity = {
    Partition_Key: `MESSAGE#${conversationId}`,
    Sort_Key: `MESSAGE#${timestamp}#${messageId}`,
    messageId,
    conversationId,
    content: 'Hello, this is a test message!',
    senderId: 'user123',
    timestamp,
    messageType: 'text',
  };

  try {
    // 创建消息
    await messageRepo.putItem(message);
    console.log('✅ 消息创建成功');

    // 获取消息
    const retrievedMessage = await messageRepo.getItem(
      `MESSAGE#${conversationId}`,
      `MESSAGE#${timestamp}#${messageId}`
    );
    console.log('✅ 消息获取成功:', retrievedMessage);

    // 查询会话中的所有消息
    const messages = await messageRepo.queryItems({
      TableName: 'ai-assistant-table',
      KeyConditionExpression: '#pk = :pk',
      ExpressionAttributeNames: {
        '#pk': 'Partition_Key',
      },
      ExpressionAttributeValues: {
        ':pk': { S: `MESSAGE#${conversationId}` },
      },
    });
    console.log('✅ 会话消息查询成功，消息数量:', messages.length);

  } catch (error) {
    console.error('❌ 消息操作失败:', error);
  }
}

// 示例：会话操作
async function conversationExamples() {
  console.log('\n=== 会话操作示例 ===');
  
  const conversationId = 'conv123';
  const conversation: ConversationEntity = {
    Partition_Key: `CONVERSATION#${conversationId}`,
    Sort_Key: 'METADATA',
    conversationId,
    title: '测试会话',
    participants: ['user123', 'user456'],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  try {
    // 创建会话
    await conversationRepo.putItem(conversation);
    console.log('✅ 会话创建成功');

    // 获取会话
    const retrievedConversation = await conversationRepo.getItem(
      `CONVERSATION#${conversationId}`,
      'METADATA'
    );
    console.log('✅ 会话获取成功:', retrievedConversation);

    // 原子计数器示例
    const count = await conversationRepo.atomicCounterCreate(
      `CONVERSATION#${conversationId}`,
      'METADATA'
    );
    console.log('✅ 原子计数器操作成功，当前计数:', count);

  } catch (error) {
    console.error('❌ 会话操作失败:', error);
  }
}

// 示例：批量操作
async function batchExamples() {
  console.log('\n=== 批量操作示例 ===');
  
  const messages: MessageEntity[] = [];
  const conversationId = 'conv123';
  
  // 创建多个消息
  for (let i = 0; i < 5; i++) {
    const message: MessageEntity = {
      Partition_Key: `MESSAGE#${conversationId}`,
      Sort_Key: `MESSAGE#${Date.now() + i}#msg${i}`,
      messageId: `msg${i}`,
      conversationId,
      content: `批量消息 ${i}`,
      senderId: 'user123',
      timestamp: Date.now() + i,
      messageType: 'text',
    };
    messages.push(message);
  }

  try {
    // 批量插入消息
    await messageRepo.batchPutItems(messages);
    console.log('✅ 批量插入成功，插入消息数量:', messages.length);

    // 批量获取消息
    const messageIds = messages.map(m => m.messageId);
    const retrievedMessages = await messageRepo.loadItems(
      `MESSAGE#${conversationId}#`,
      messageIds
    );
    console.log('✅ 批量获取成功，获取消息数量:', retrievedMessages.length);

  } catch (error) {
    console.error('❌ 批量操作失败:', error);
  }
}

// 示例：分页查询
async function paginationExamples() {
  console.log('\n=== 分页查询示例 ===');
  
  try {
    // 分页查询消息
    const pageResult = await messageRepo.queryPageItems(
      {
        TableName: 'ai-assistant-table',
        KeyConditionExpression: '#pk = :pk',
        ExpressionAttributeNames: {
          '#pk': 'Partition_Key',
        },
        ExpressionAttributeValues: {
          ':pk': { S: 'MESSAGE#conv123' },
        },
      },
      {
        page_size: 2,
        forward: true,
      }
    );
    
    console.log('✅ 分页查询成功');
    console.log('  - 当前页消息数量:', pageResult.itemList.length);
    console.log('  - 是否有下一页:', !!pageResult.startKey);
    console.log('  - 下一页起始键:', pageResult.startKey);

  } catch (error) {
    console.error('❌ 分页查询失败:', error);
  }
}

// 主函数
async function main() {
  console.log('🚀 开始DynamoDB Repository示例...\n');
  
  try {
    await userExamples();
    await messageExamples();
    await conversationExamples();
    await batchExamples();
    await paginationExamples();
    
    console.log('\n🎉 所有示例执行完成！');
  } catch (error) {
    console.error('❌ 示例执行失败:', error);
  }
}

// 如果直接运行此文件，则执行示例
if (require.main === module) {
  main().catch(console.error);
}

export {
  userExamples,
  messageExamples,
  conversationExamples,
  batchExamples,
  paginationExamples,
};
