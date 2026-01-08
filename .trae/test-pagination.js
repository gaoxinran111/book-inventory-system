const http = require('http');

async function testPagination() {
  console.log('=== 测试操作日志分页功能 ===\n');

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
    
    // 2. 测试获取第一页日志
    console.log('2. 测试获取第一页日志...');
    const page1Result = await makeRequest('GET', '/api/operation-logs?page=1&limit=2', token);
    
    if (page1Result.logs && page1Result.pagination) {
      console.log('✓ 第一页日志获取成功');
      console.log('   日志数量:', page1Result.logs.length);
      console.log('   分页信息:', page1Result.pagination);
      console.log();
    } else {
      throw new Error('Failed to get page 1 logs');
    }
    
    // 3. 测试获取第二页日志
    console.log('3. 测试获取第二页日志...');
    const page2Result = await makeRequest('GET', '/api/operation-logs?page=2&limit=2', token);
    
    if (page2Result.logs && page2Result.pagination) {
      console.log('✓ 第二页日志获取成功');
      console.log('   日志数量:', page2Result.logs.length);
      console.log('   分页信息:', page2Result.pagination);
      console.log();
    } else {
      throw new Error('Failed to get page 2 logs');
    }
    
    // 4. 测试不同每页条数
    console.log('4. 测试每页显示5条日志...');
    const page5Result = await makeRequest('GET', '/api/operation-logs?page=1&limit=5', token);
    
    if (page5Result.logs && page5Result.pagination) {
      console.log('✓ 每页5条日志获取成功');
      console.log('   日志数量:', page5Result.logs.length);
      console.log('   分页信息:', page5Result.pagination);
      console.log();
    } else {
      throw new Error('Failed to get 5 logs per page');
    }
    
    // 5. 测试操作日志不可删除（检查是否有删除路由）
    console.log('5. 测试操作日志不可删除...');
    const deleteResult = await makeRequest('DELETE', '/api/operation-logs/1', token);
    
    // 如果返回404或405，说明没有删除功能，符合要求
    console.log('   删除操作结果:', deleteResult);
    
    if (deleteResult.message === 'Not Found' || deleteResult.statusCode === 404 || deleteResult.statusCode === 405) {
      console.log('✓ 操作日志不可删除，符合要求');
    } else {
      console.error('✗ 操作日志可以删除，不符合要求');
      throw new Error('Operation logs can be deleted');
    }
    
    console.log('\n=== 所有测试通过！操作日志分页功能和不可删除功能正常 ===');
    return true;
    
  } catch (error) {
    console.error('\n=== 测试失败 ===\n');
    console.error('错误信息:', error.message);
    return false;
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
          resolve({ statusCode: res.statusCode, message: responseData });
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

testPagination().then(success => {
  process.exit(success ? 0 : 1);
});
