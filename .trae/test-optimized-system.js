const http = require('http');

async function testLogin() {
  console.log('1. 测试登录...');
  const loginData = JSON.stringify({ username: 'admin', password: 'admin' });
  
  const loginResult = await makeRequest('POST', '/api/auth/login', loginData);
  console.log('登录结果:', loginResult);
  
  if (loginResult.token) {
    console.log('✓ 登录成功\n');
    return loginResult.token;
  } else {
    console.error('✗ 登录失败\n');
    throw new Error('Login failed');
  }
}

async function testGetBooks(token) {
  console.log('2. 获取书本列表...');
  const booksResult = await makeRequest('GET', '/api/books', null, token);
  console.log('书本数量:', booksResult.length);
  
  if (booksResult.length > 0) {
    console.log('第一本书:', booksResult[0]);
    console.log('✓ 获取书本列表成功\n');
    return booksResult[0];
  } else {
    console.error('✗ 未找到书本\n');
    throw new Error('No books found');
  }
}

async function testInbound(token, book) {
  console.log('3. 测试入库...');
  const inData = JSON.stringify({ book_id: book.id, quantity: 1, supplier: '测试供应商' });
  const inResult = await makeRequest('POST', '/api/in', inData, token);
  
  if (inResult.message && (inResult.message.includes('成功') || inResult.message.includes('success'))) {
    console.log('✓ 入库成功\n');
  } else if (inResult.message && inResult.message.includes('已满')) {
    console.log('✓ 入库被正确拒绝（库存已满）\n');
  } else if (inResult.message && inResult.message.includes('validate inbound')) {
    if (inResult.error && inResult.error.includes('已满')) {
      console.log('✓ 入库被正确拒绝（库存已满）\n');
    } else {
      console.error('✗ 入库验证失败:', inResult.error);
      console.error('✗ 入库验证失败\n');
      throw new Error('Inbound validation failed');
    }
  } else {
    console.error('✗ 入库失败:', inResult);
    console.error('✗ 入库失败\n');
    throw new Error('Inbound failed');
  }
}

async function testInboundFull(token, book) {
  console.log('4. 测试入库（库存已满）...');
  const inData = JSON.stringify({ book_id: book.id, quantity: 1, supplier: '测试供应商' });
  const inResult = await makeRequest('POST', '/api/in', inData, token);
  
  let isRejected = false;
  let rejectionMessage = '';
  
  if (inResult.message && inResult.message.includes('已满')) {
    isRejected = true;
    rejectionMessage = inResult.message;
  } else if (inResult.message && inResult.message.includes('validate inbound') && inResult.error && inResult.error.includes('已满')) {
    isRejected = true;
    rejectionMessage = inResult.error;
  }
  
  if (isRejected) {
    console.log('✓ 入库被正确拒绝（库存已满）:', rejectionMessage);
    console.log('✓ 入库满额测试成功\n');
  } else {
    console.error('✗ 入库满额测试失败:', inResult);
    console.error('✗ 入库满额测试失败\n');
    throw new Error('Inbound full test failed');
  }
}

async function testOutbound(token, book) {
  console.log('5. 测试出库...');
  const outData = JSON.stringify({ book_id: book.id, quantity: 1, recipient: '测试接收方' });
  const outResult = await makeRequest('POST', '/api/out', outData, token);
  
  if (outResult.message && outResult.message.includes('success')) {
    console.log('✓ 出库成功\n');
  } else if (outResult.message && outResult.message.includes('不足')) {
    console.log('✓ 出库被正确拒绝（库存不足）\n');
  } else if (outResult.message && outResult.message.includes('validate outbound') && outResult.error && outResult.error.includes('不足')) {
    console.log('✓ 出库被正确拒绝（库存不足）\n');
  } else {
    console.error('✗ 出库失败:', outResult);
    console.error('✗ 出库失败\n');
    throw new Error('Outbound failed');
  }
}

async function testOutboundEmpty(token, book) {
  console.log('6. 测试出库（库存不足）...');
  const outData = JSON.stringify({ book_id: book.id, quantity: 1, recipient: '测试接收方' });
  const outResult = await makeRequest('POST', '/api/out', outData, token);
  
  let isRejected = false;
  let rejectionMessage = '';
  
  if (outResult.message && outResult.message.includes('不足')) {
    isRejected = true;
    rejectionMessage = outResult.message;
  } else if (outResult.message && outResult.message.includes('validate outbound') && outResult.error && outResult.error.includes('不足')) {
    isRejected = true;
    rejectionMessage = outResult.error;
  }
  
  if (isRejected) {
    console.log('✓ 出库被正确拒绝（库存不足）:', rejectionMessage);
    console.log('✓ 出库不足测试成功\n');
  } else {
    console.error('✗ 出库不足测试失败:', outResult);
    console.error('✗ 出库不足测试失败\n');
    throw new Error('Outbound empty test failed');
  }
}

async function testGetBookStock(token, bookId) {
  console.log('7. 检查库存状态...');
  const bookResult = await makeRequest('GET', `/api/books/${bookId}`, null, token);
  
  if (bookResult.stock !== undefined) {
    console.log('库存状态:', { title: bookResult.title, stock: bookResult.stock });
    console.log('✓ 库存状态获取成功\n');
    return bookResult.stock;
  } else {
    console.error('✗ 库存状态获取失败:', bookResult);
    console.error('✗ 库存状态获取失败\n');
    throw new Error('Get stock failed');
  }
}

async function testStockLimit() {
  console.log('=== 测试库存限制功能 ===\n');

  try {
    const token = await testLogin();
    const book = await testGetBooks(token);
    
    await testInbound(token, book);
    await testInboundFull(token, book);
    await testGetBookStock(token, book.id);
    
    await testOutbound(token, book);
    await testOutboundEmpty(token, book);
    await testGetBookStock(token, book.id);
    
    await testInbound(token, book);
    await testGetBookStock(token, book.id);
    
    console.log('=== 所有测试通过！ ===\n');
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

testStockLimit().then(success => {
  process.exit(success ? 0 : 1);
});
