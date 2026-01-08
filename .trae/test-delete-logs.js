const http = require('http');

async function testDeleteLogs() {
  console.log('=== 测试操作日志不可删除功能 ===\n');

  try {
    // 1. 登录获取token
    console.log('1. 登录获取token...');
    const loginResult = await postRequest('/api/auth/login', { username: 'admin', password: 'admin' });
    
    if (!loginResult.token) {
      throw new Error('Login failed');
    }
    
    const token = loginResult.token;
    console.log('✓ 登录成功\n');
    
    // 2. 尝试删除操作日志
    console.log('2. 尝试删除操作日志...');
    const deleteResult = await deleteRequest('/api/operation-logs/1', token);
    
    console.log('删除操作结果:', deleteResult);
    console.log('状态码:', deleteResult.statusCode);
    
    if (deleteResult.statusCode === 404 || deleteResult.statusCode === 405) {
      console.log('✓ 操作日志不可删除，符合要求\n');
    } else {
      console.error('✗ 操作日志可以删除，不符合要求\n');
    }
    
    console.log('=== 测试完成 ===');
  } catch (error) {
    console.error('✗ 测试过程中出错:', error.message);
  }
}

function postRequest(path, data) {
  const postData = JSON.stringify(data);
  
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: path,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };
    
    const req = http.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          resolve({ statusCode: res.statusCode, rawData: data });
        }
      });
    });
    
    req.on('error', (err) => {
      reject(err);
    });
    
    req.write(postData);
    req.end();
  });
}

function deleteRequest(path, token) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: path,
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    };
    
    const req = http.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const result = JSON.parse(data);
          result.statusCode = res.statusCode;
          resolve(result);
        } catch (e) {
          resolve({ statusCode: res.statusCode, rawData: data });
        }
      });
    });
    
    req.on('error', (err) => {
      reject(err);
    });
    
    req.end();
  });
}

testDeleteLogs();
