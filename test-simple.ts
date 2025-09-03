// 简单的测试脚本，不需要DynamoDB连接
import { Repository } from './repository';
import { UserEntity } from './schema';

// 测试Repository类的实例化
function testRepositoryInstantiation() {
  console.log('🧪 测试Repository实例化...');
  
  try {
    const config = {
      region: 'us-east-1',
      endpoint: 'http://localhost:8000',
      credentials: {
        accessKeyId: 'dummy',
        secretAccessKey: 'dummy',
      },
    };
    
    const userRepo = new Repository<UserEntity>(config, 'test-table');
    console.log('✅ Repository实例化成功');
    console.log('  - 表名:', userRepo['tableName']);
    console.log('  - 配置:', userRepo['config']);
    
    return true;
  } catch (error) {
    console.error('❌ Repository实例化失败:', error);
    return false;
  }
}

// 测试数据模型
function testDataModels() {
  console.log('\n🧪 测试数据模型...');
  
  try {
    const user: UserEntity = {
      Partition_Key: 'USER#test123',
      Sort_Key: 'PROFILE',
      userId: 'test123',
      username: 'testuser',
      email: 'test@example.com',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    
    console.log('✅ 用户实体创建成功');
    console.log('  - 分区键:', user.Partition_Key);
    console.log('  - 排序键:', user.Sort_Key);
    console.log('  - 用户ID:', user.userId);
    console.log('  - 用户名:', user.username);
    
    return true;
  } catch (error) {
    console.error('❌ 数据模型测试失败:', error);
    return false;
  }
}

// 测试工具函数
function testUtilityFunctions() {
  console.log('\n🧪 测试工具函数...');
  
  try {
    const config = {
      region: 'us-east-1',
      endpoint: 'http://localhost:8000',
      credentials: {
        accessKeyId: 'dummy',
        secretAccessKey: 'dummy',
      },
    };
    
    const userRepo = new Repository<UserEntity>(config, 'test-table');
    
    // 测试编码/解码函数
    const testKey = { Partition_Key: { S: 'USER#test123' }, Sort_Key: { S: 'PROFILE' } };
    const encoded = userRepo.encodeStartKey(testKey);
    const decoded = userRepo.decodeStartKey(encoded);
    
    console.log('✅ 编码/解码函数测试成功');
    console.log('  - 原始键:', JSON.stringify(testKey));
    console.log('  - 编码后:', encoded);
    console.log('  - 解码后:', JSON.stringify(decoded));
    
    return true;
  } catch (error) {
    console.error('❌ 工具函数测试失败:', error);
    return false;
  }
}

// 主测试函数
function runTests() {
  console.log('🚀 开始简单测试...\n');
  
  const tests = [
    testRepositoryInstantiation,
    testDataModels,
    testUtilityFunctions,
  ];
  
  let passed = 0;
  let total = tests.length;
  
  for (const test of tests) {
    if (test()) {
      passed++;
    }
  }
  
  console.log(`\n📊 测试结果: ${passed}/${total} 通过`);
  
  if (passed === total) {
    console.log('🎉 所有测试通过！');
  } else {
    console.log('⚠️  部分测试失败');
  }
}

// 运行测试
runTests();
