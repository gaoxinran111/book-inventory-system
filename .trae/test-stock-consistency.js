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

async function testStockConsistency() {
  console.log('=== 检查首页和库存管理页面的库存数据一致性 ===\n');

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
    console.log('✓ 登录成功\n');

    const authHeaders = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };

    console.log('2. 获取书本列表（首页计算方式）...');
    const booksOptions = {
      hostname: 'localhost',
      port: 3000,
      path: '/api/books',
      method: 'GET',
      headers: authHeaders
    };

    const booksResponse = await makeRequest(booksOptions);
    const books = booksResponse.data;

    const totalBooks = books.length;
    const totalStockFromBooks = books.reduce((sum, book) => sum + (book.stock || 0), 0);

    console.log(`✓ 书本总数: ${totalBooks}`);
    console.log(`✓ 首页计算的总库存: ${totalStockFromBooks}\n`);

    console.log('3. 获取库存报表（库存管理页面计算方式）...');
    const reportOptions = {
      hostname: 'localhost',
      port: 3000,
      path: '/api/stock/report',
      method: 'GET',
      headers: authHeaders
    };

    const reportResponse = await makeRequest(reportOptions);
    const report = reportResponse.data;

    const totalBooksFromReport = report.summary.total_books || 0;
    const totalStockFromReport = report.summary.total_stock || 0;

    console.log(`✓ 库存报表书本总数: ${totalBooksFromReport}`);
    console.log(`✓ 库存报表总库存: ${totalStockFromReport}\n`);

    console.log('4. 比较结果...');
    console.log(`书本总数: 首页=${totalBooks}, 库存管理=${totalBooksFromReport}, 一致=${totalBooks === totalBooksFromReport}`);
    console.log(`总库存: 首页=${totalStockFromBooks}, 库存管理=${totalStockFromReport}, 一致=${totalStockFromBooks === totalStockFromReport}\n`);

    if (totalStockFromBooks !== totalStockFromReport) {
      console.log('⚠️  发现不一致！详细分析：');
      console.log('各书本的库存详情：');
      books.forEach(book => {
        console.log(`  ID=${book.id}, 书名=${book.title}, 库存=${book.stock}`);
      });
    } else {
      console.log('✓ 数据一致！');
    }

  } catch (error) {
    console.error('测试过程中出错:', error.message);
  }
}

testStockConsistency();
