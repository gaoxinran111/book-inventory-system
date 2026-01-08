const http = require('http');

function makeRequest(options, data = null) {
    return new Promise((resolve, reject) => {
        const req = http.request(options, (res) => {
            let responseData = '';
            res.on('data', (chunk) => {
                responseData += chunk;
            });
            res.on('end', () => {
                try {
                    resolve({
                        statusCode: res.statusCode,
                        data: JSON.parse(responseData)
                    });
                } catch (e) {
                    resolve({
                        statusCode: res.statusCode,
                        data: responseData
                    });
                }
            });
        });
        req.on('error', (err) => {
            reject(err);
        });
        if (data) {
            req.write(JSON.stringify(data));
        }
        req.end();
    });
}

async function checkStock() {
    console.log('=== 检查库存数量 ===\n');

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
        console.log('✓ 登录成功');

        console.log('\n2. 获取所有书本...');
        const booksOptions = {
            hostname: 'localhost',
            port: 3000,
            path: '/api/books',
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        };

        const booksResponse = await makeRequest(booksOptions);

        if (booksResponse.statusCode !== 200) {
            console.error('获取书本失败:', booksResponse.data);
            return;
        }

        const books = booksResponse.data;
        console.log(`✓ 找到 ${books.length} 本书\n`);

        console.log('3. 详细信息：');
        let totalStock = 0;
        books.forEach(book => {
            console.log(`  ID: ${book.id}, 书名: ${book.title}, 作者: ${book.author}, 库存: ${book.stock}`);
            totalStock += book.stock;
        });

        console.log(`\n4. 统计汇总：`);
        console.log(`  书本种类数: ${books.length}`);
        console.log(`  总库存数量: ${totalStock}`);
        console.log(`  首页应显示: 总书本数=${books.length}, 总库存=${totalStock}`);

    } catch (error) {
        console.error('检查过程中出错:', error.message);
    }
}

checkStock();
