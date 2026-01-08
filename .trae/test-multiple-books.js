const http = require('http');

async function testMultipleBooksStock() {
  console.log('=== 测试多本书库存限制 ===\n');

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
    
    // 2. 创建第一本书
    console.log('2. 创建第一本书...');
    const book1Data = JSON.stringify({
      title: '测试书1',
      author: '作者1',
      isbn: '1234567890',
      category: '测试',
      price: 100,
      certificate_completed: 0,
      production_completed: 1,
      download_link: '',
      stock: 1
    });
    
    const book1Result = await makeRequest('POST', '/api/books', book1Data, token);
    console.log('第一本书创建结果:', book1Result);
    console.log('✓ 第一本书创建成功\n');
    
    // 3. 创建第二本书
    console.log('3. 创建第二本书...');
    const book2Data = JSON.stringify({
      title: '测试书2',
      author: '作者2',
      isbn: '0987654321',
      category: '测试',
      price: 200,
      certificate_completed: 1,
      production_completed: 1,
      download_link: '',
      stock: 1
    });
    
    const book2Result = await makeRequest('POST', '/api/books', book2Data, token);
    console.log('第二本书创建结果:', book2Result);
    console.log('✓ 第二本书创建成功\n');
    
    // 4. 获取所有书本，检查库存
    console.log('4. 获取所有书本，检查库存...');
    const booksResult = await makeRequest('GET', '/api/books', null, token);
    console.log('书本数量:', booksResult.length);
    
    booksResult.forEach((book, index) => {
      console.log(`\n书本 ${index + 1}:`);
      console.log(`  标题: ${book.title}`);
      console.log(`  库存: ${book.stock}`);
      console.log(`  库存是否合法: ${book.stock === 0 || book.stock === 1}`);
    });
    
    // 5. 检查第一本书的库存限制
    console.log('\n5. 测试第一本书入库（库存已满）...');
    const inData1 = JSON.stringify({ 
      book_id: booksResult[0].id, 
      quantity: 1, 
      supplier: '测试供应商' 
    });
    
    const inResult1 = await makeRequest('POST', '/api/in', inData1, token);
    console.log('入库结果:', inResult1);
    
    if (inResult1.message && (inResult1.message.includes('已满') || inResult1.error && inResult1.error.includes('已满'))) {
      console.log('✓ 第一本书入库被正确拒绝（库存已满）\n');
    } else {
      console.error('✗ 第一本书入库测试失败\n');
      throw new Error('Inbound test failed for book 1');
    }
    
    // 6. 检查第二本书的库存限制
    console.log('6. 测试第二本书入库（库存已满）...');
    const inData2 = JSON.stringify({ 
      book_id: booksResult[1].id, 
      quantity: 1, 
      supplier: '测试供应商' 
    });
    
    const inResult2 = await makeRequest('POST', '/api/in', inData2, token);
    console.log('入库结果:', inResult2);
    
    if (inResult2.message && (inResult2.message.includes('已满') || inResult2.error && inResult2.error.includes('已满'))) {
      console.log('✓ 第二本书入库被正确拒绝（库存已满）\n');
    } else {
      console.error('✗ 第二本书入库测试失败\n');
      throw new Error('Inbound test failed for book 2');
    }
    
    console.log('=== 所有测试通过！系统可以有多个书，但每本书的库存只能为0或1 ===');
    return true;
    
  } catch (error) {
    console.error('=== 测试失败 ===\n');
    console.error('错误信息:', error.message);
    return false;
  }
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

testMultipleBooksStock().then(success => {
  process.exit(success ? 0 : 1);
});
