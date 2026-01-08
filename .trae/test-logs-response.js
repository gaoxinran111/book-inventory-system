const http = require('http');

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

async function testLoginAndGetLogs() {
  console.log('1. 登录获取token...');
  const loginResponse = await makeRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/auth/login',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  }, { username: 'admin', password: 'admin' });
  
  console.log('登录响应:', JSON.stringify(loginResponse, null, 2));
  
  const token = loginResponse.token;
  const authHeader = { 'Authorization': `Bearer ${token}` };
  
  console.log('\n2. 获取操作日志...');
  const logsResponse = await makeRequest({
    hostname: 'localhost',
    port: 3000,
    path: '/api/operation-logs?limit=10',
    method: 'GET',
    headers: authHeader
  });
  
  console.log('日志响应:', JSON.stringify(logsResponse, null, 2));
  console.log('日志类型:', typeof logsResponse);
  console.log('是否为数组:', Array.isArray(logsResponse));
}

testLoginAndGetLogs();
