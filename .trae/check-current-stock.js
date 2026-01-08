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

async function checkCurrentStock() {
  console.log('=== 检查当前库存状态 ===\n');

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

    console.log('2. 获取所有书本...');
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

    console.log('3. 详细信息：');
    books.forEach(book => {
      console.log(`  ID: ${book.id}`);
      console.log(`  书名: ${book.title}`);
      console.log(`  作者: ${book.author}`);
      console.log(`  库存数量: ${book.stock}`);
      console.log(`  价格: ¥${book.price || '0.00'}`);
      console.log('  ---');
    });

    const totalBooks = books.length;
    const totalStock = books.reduce((sum, book) => sum + (book.stock || 0), 0);

    console.log(`\n4. 统计汇总：`);
    console.log(`  书本种类数: ${totalBooks}`);
    console.log(`  总库存数量: ${totalStock}`);
    console.log(`  首页显示: 总书本数=${totalBooks}, 总库存=${totalStock}`);

  } catch (error) {
    console.error('检查过程中出错:', error.message);
  }
}

checkCurrentStock();
