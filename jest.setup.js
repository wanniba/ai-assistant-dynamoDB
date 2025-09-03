// Jest setup file
// 设置测试环境变量
process.env.NODE_ENV = 'test';
process.env.TABLE_NAME = 'test-table';
process.env.AWS_REGION = 'us-east-1';
process.env.AWS_ACCESS_KEY_ID = 'dummy';
process.env.AWS_SECRET_ACCESS_KEY = 'dummy';
process.env.DYNAMODB_ENDPOINT = 'http://localhost:8000';

// 增加超时时间
jest.setTimeout(10000);
