const http = require('http');

const BASE_URL = 'http://localhost:3000/api';

function makeRequest(options, data = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(body);
          resolve({ statusCode: res.statusCode, data: jsonData });
        } catch (e) {
          resolve({ statusCode: res.statusCode, data: body });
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

async function testInOutOperations() {
  console.log('=== 测试入库和出库操作日志 ===\n');

  try {
    console.log('1. 登录获取token...');
    const loginOptions = {
      hostname: 'localhost',
      port: 3000,
      path: '/api/auth/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const loginResponse = await makeRequest(loginOptions, {
      username: 'admin',
      password: 'admin'
    });

    if (loginResponse.statusCode !== 200) {
      console.error('登录失败:', loginResponse.data);
      return;
    }

    const token = loginResponse.data.token;
    console.log('✓ 登录成功，获取token\n');

    const authHeaders = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };

    console.log('2. 获取书本列表...');
    const booksOptions = {
      hostname: 'localhost',
      port: 3000,
      path: '/api/books',
      method: 'GET',
      headers: authHeaders
    };

    const booksResponse = await makeRequest(booksOptions);
    const books = booksResponse.data;
    console.log(`✓ 找到 ${books.length} 本书\n`);

    if (books.length === 0) {
      console.log('没有书本，无法测试入库出库');
      return;
    }

    const testBook = books[0];
    console.log(`3. 测试入库操作 - 书本ID: ${testBook.id}, 书名: ${testBook.title}`);
    const inOptions = {
      hostname: 'localhost',
      port: 3000,
      path: '/api/in',
      method: 'POST',
      headers: authHeaders
    };

    const inResponse = await makeRequest(inOptions, {
      book_id: testBook.id,
      quantity: 5,
      supplier: '测试供应商'
    });

    if (inResponse.statusCode === 201) {
      console.log('✓ 入库操作成功\n');
    } else {
      console.error('✗ 入库操作失败:', inResponse.data);
      return;
    }

    console.log('4. 测试出库操作...');
    const outOptions = {
      hostname: 'localhost',
      port: 3000,
      path: '/api/out',
      method: 'POST',
      headers: authHeaders
    };

    const outResponse = await makeRequest(outOptions, {
      book_id: testBook.id,
      quantity: 2,
      recipient: '测试接收人'
    });

    if (outResponse.statusCode === 201) {
      console.log('✓ 出库操作成功\n');
    } else {
      console.error('✗ 出库操作失败:', outResponse.data);
      return;
    }

    console.log('5. 获取操作日志...');
    const logsOptions = {
      hostname: 'localhost',
      port: 3000,
      path: '/api/operation-logs?limit=10',
      method: 'GET',
      headers: authHeaders
    };

    const logsResponse = await makeRequest(logsOptions);
    const logs = logsResponse.data;

    console.log(`✓ 找到 ${logs.length} 条操作日志\n`);

    console.log('6. 检查入库和出库日志...');
    const inLogs = logs.filter(log => log.action === 'IN');
    const outLogs = logs.filter(log => log.action === 'OUT');

    console.log(`入库日志数量: ${inLogs.length}`);
    console.log(`出库日志数量: ${outLogs.length}\n`);

    if (inLogs.length > 0) {
      console.log('最新入库日志:');
      const latestInLog = inLogs[0];
      console.log(`  时间: ${latestInLog.created_at}`);
      console.log(`  用户: ${latestInLog.username}`);
      console.log(`  操作: ${latestInLog.action}`);
      console.log(`  资源: ${latestInLog.resource_type}`);
      console.log(`  详情: ${latestInLog.details}\n`);
    }

    if (outLogs.length > 0) {
      console.log('最新出库日志:');
      const latestOutLog = outLogs[0];
      console.log(`  时间: ${latestOutLog.created_at}`);
      console.log(`  用户: ${latestOutLog.username}`);
      console.log(`  操作: ${latestOutLog.action}`);
      console.log(`  资源: ${latestOutLog.resource_type}`);
      console.log(`  详情: ${latestOutLog.details}\n`);
    }

    if (inLogs.length > 0 && outLogs.length > 0) {
      console.log('✓ 入库和出库操作日志功能正常！');
    } else {
      console.log('✗ 入库或出库操作日志记录不完整');
    }

  } catch (error) {
    console.error('测试过程中出错:', error.message);
  }
}

testInOutOperations();
