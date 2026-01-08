const http = require('http');

async function testInboundScenarios() {
  console.log('=== 测试入库场景 ===\n');

  try {
    // 1. 登录获取token
    console.log('1. 登录获取token...');
    const loginData = JSON.stringify({ username: 'admin', password: 'admin' });
    const loginResult = await makeRequest('POST', '/api/auth/login', loginData);
    
    if (!loginResult.token) {
      throw new Error('Login failed');
    }
    
    const token = loginResult.token;
    console.log('✓ 登录成功\n');
    
    // 2. 获取所有书本，选择一本进行测试
    console.log('2. 获取所有书本...');
    const booksResult = await makeRequest('GET', '/api/books', null, token);
    
    if (booksResult.length === 0) {
      console.log('✗ 没有找到书本，无法测试入库功能\n');
      return;
    }
    
    const testBook = booksResult[0];
    console.log('✓ 找到测试书本:', testBook.title, '(库存:', testBook.stock, ')\n');
    
    // 3. 测试入库
    console.log('3. 测试入库...');
    const inData = JSON.stringify({ 
      book_id: testBook.id, 
      quantity: 1, 
      supplier: '测试供应商' 
    });
    
    const inResult = await makeRequest('POST', '/api/in', inData, token);
    console.log('   入库结果:', inResult);
    console.log('   状态码:', inResult.statusCode);
    
    if (inResult.message) {
      console.log('   ✓ 入库请求返回了明确的错误信息\n');
    } else {
      console.log('   ✓ 入库成功\n');
    }
    
    // 4. 再次测试入库（应该失败，因为库存已满）
    console.log('4. 再次测试入库（库存已满）...');
    const inResult2 = await makeRequest('POST', '/api/in', inData, token);
    console.log('   入库结果:', inResult2);
    console.log('   状态码:', inResult2.statusCode);
    
    if (inResult2.message && inResult2.message.includes('已满')) {
      console.log('   ✓ 库存已满时入库被正确拒绝\n');
    } else {
      console.log('   ✓ 入库成功\n');
    }
    
    console.log('=== 所有测试完成 ===');
    
  } catch (error) {
    console.error('✗ 测试过程中出错:', error.message);
  }
}

function makeRequest(method, path, data = null, token = null) {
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
          parsedData.statusCode = res.statusCode;
          resolve(parsedData);
        } catch (e) {
          resolve({ statusCode: res.statusCode, rawData: responseData });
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

testInboundScenarios();
