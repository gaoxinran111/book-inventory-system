const http = require('http');

async function testApi() {
  console.log('=== 测试操作日志API ===\n');

  try {
    // 1. 登录获取token
    console.log('1. 登录获取token...');
    const loginResult = await postRequest('/api/auth/login', { username: 'admin', password: 'admin' });
    
    if (loginResult.token) {
      console.log('✓ 登录成功');
      console.log('   Token:', loginResult.token.substring(0, 20) + '...');
      console.log();
      
      const token = loginResult.token;
      
      // 2. 测试获取日志
      console.log('2. 测试获取操作日志...');
      const logsResult = await getRequest('/api/operation-logs', token);
      
      if (logsResult.logs) {
        console.log('✓ 操作日志获取成功');
        console.log('   日志数量:', logsResult.logs.length);
        console.log('   分页信息:', logsResult.pagination);
        console.log();
      } else {
        console.error('✗ 操作日志获取失败:', logsResult);
        return;
      }
      
      // 3. 测试分页功能
      console.log('3. 测试分页功能...');
      const page1Result = await getRequest('/api/operation-logs?page=1&limit=2', token);
      
      if (page1Result.logs) {
        console.log('✓ 第一页日志获取成功');
        console.log('   日志数量:', page1Result.logs.length);
        console.log('   分页信息:', page1Result.pagination);
        console.log();
      } else {
        console.error('✗ 第一页日志获取失败:', page1Result);
        return;
      }
      
      // 4. 测试不同每页条数
      console.log('4. 测试每页显示5条日志...');
      const page5Result = await getRequest('/api/operation-logs?page=1&limit=5', token);
      
      if (page5Result.logs) {
        console.log('✓ 每页5条日志获取成功');
        console.log('   日志数量:', page5Result.logs.length);
        console.log('   分页信息:', page5Result.pagination);
        console.log();
      } else {
        console.error('✗ 每页5条日志获取失败:', page5Result);
        return;
      }
      
      console.log('=== 所有API测试通过！ ===');
    } else {
      console.error('✗ 登录失败:', loginResult);
    }
  } catch (error) {
    console.error('✗ 测试过程中出错:', error.message);
  }
}

function getRequest(path, token) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: path,
      method: 'GET',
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
          resolve(JSON.parse(data));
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

testApi();
