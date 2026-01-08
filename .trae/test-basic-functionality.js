const http = require('http');

async function testBasicFunctionality() {
  console.log('=== 测试基本功能 ===\n');

  try {
    console.log('1. 测试登录...');
    const loginData = JSON.stringify({ username: 'admin', password: 'admin' });
    
    const loginResult = await makeRequest('POST', '/api/auth/login', loginData);
    console.log('登录结果:', loginResult);
    
    if (loginResult.token) {
      console.log('✓ 登录成功\n');
      
      console.log('2. 获取书本列表...');
      const booksResult = await makeRequest('GET', '/api/books', null, loginResult.token);
      console.log('书本数量:', booksResult.length);
      if (booksResult.length > 0) {
        console.log('第一本书:', booksResult[0]);
      }
      console.log('✓ 获取书本列表成功\n');
      
      console.log('3. 测试入库...');
      const inData = JSON.stringify({ book_id: 5, quantity: 1, supplier: '测试供应商' });
      const inResult = await makeRequest('POST', '/api/in', inData, loginResult.token);
      console.log('入库结果:', inResult);
      console.log('✓ 入库测试完成\n');
      
      console.log('4. 测试出库...');
      const outData = JSON.stringify({ book_id: 5, quantity: 1, recipient: '测试接收方' });
      const outResult = await makeRequest('POST', '/api/out', outData, loginResult.token);
      console.log('出库结果:', outResult);
      console.log('✓ 出库测试完成\n');
    }
  } catch (error) {
    console.error('测试过程中出错:', error.message);
  }
  
  console.log('=== 测试完成 ===');
}

function makeRequest(method, path, data, token = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };
    
    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }
    
    const req = http.request(options, (res) => {
      let responseData = '';
      
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      
      res.on('end', () => {
        try {
          const parsedData = JSON.parse(responseData);
          resolve(parsedData);
        } catch (e) {
          resolve(responseData);
        }
      });
    });
    
    req.on('error', (err) => {
      reject(err);
    });
    
    if (data) {
      req.write(data);
    }
    
    req.end();
  });
}

testBasicFunctionality();
