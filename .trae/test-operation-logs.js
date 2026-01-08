const http = require('http');

const BASE_URL = 'http://localhost:3000';

function makeRequest(options, data = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(body));
        } catch {
          resolve(body);
        }
      });
    });
    
    req.on('error', reject);
    
    if (data) {
      req.write(JSON.stringify(data));
    }
    
    req.end();
  });
}

async function testOperationLogs() {
  console.log('开始测试操作日志功能...\n');
  
  try {
    console.log('1. 登录获取token...');
    const loginResponse = await makeRequest({
      hostname: 'localhost',
      port: 3000,
      path: '/api/auth/login',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, { username: 'admin', password: 'admin' });
    
    if (!loginResponse.token) {
      throw new Error('登录失败');
    }
    
    console.log('✓ 登录成功\n');
    const token = loginResponse.token;
    const authHeader = { 'Authorization': `Bearer ${token}` };
    
    console.log('2. 添加一本书...');
    const addBookResponse = await makeRequest({
      hostname: 'localhost',
      port: 3000,
      path: '/api/books',
      method: 'POST',
      headers: { ...authHeader, 'Content-Type': 'application/json' }
    }, {
      title: '测试书本',
      author: '测试作者',
      isbn: '9787111111111',
      publisher: '测试出版社',
      publish_date: '2024-01-01',
      price: 99.99,
      stock: 10
    });
    
    console.log('✓ 添加书本成功，ID:', addBookResponse.bookId, '\n');
    const bookId = addBookResponse.bookId;
    
    console.log('3. 更新书本...');
    await makeRequest({
      hostname: 'localhost',
      port: 3000,
      path: `/api/books/${bookId}`,
      method: 'PUT',
      headers: { ...authHeader, 'Content-Type': 'application/json' }
    }, {
      title: '测试书本（已更新）',
      author: '测试作者',
      isbn: '9787111111111',
      publisher: '测试出版社',
      publish_date: '2024-01-01',
      price: 99.99,
      stock: 15
    });
    
    console.log('✓ 更新书本成功\n');
    
    console.log('4. 删除书本...');
    await makeRequest({
      hostname: 'localhost',
      port: 3000,
      path: `/api/books/${bookId}`,
      method: 'DELETE',
      headers: authHeader
    });
    
    console.log('✓ 删除书本成功\n');
    
    console.log('5. 查看操作日志...');
    const logsResponse = await makeRequest({
      hostname: 'localhost',
      port: 3000,
      path: '/api/operation-logs?limit=10',
      method: 'GET',
      headers: authHeader
    });
    
    console.log('✓ 操作日志获取成功\n');
    console.log('=== 操作日志 ===');
    logsResponse.forEach((log, index) => {
      console.log(`\n日志 ${index + 1}:`);
      console.log(`  时间: ${log.created_at}`);
      console.log(`  用户: ${log.username}`);
      console.log(`  操作: ${log.action}`);
      console.log(`  资源类型: ${log.resource_type}`);
      console.log(`  资源ID: ${log.resource_id}`);
      console.log(`  详情: ${log.details}`);
    });
    
    console.log('\n\n✓ 操作日志功能测试完成！');
    
  } catch (error) {
    console.error('✗ 测试失败:', error.message);
  }
}

testOperationLogs();
