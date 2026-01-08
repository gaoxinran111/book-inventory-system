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

async function testStockLimit() {
    console.log('=== 测试库存限制功能 ===\n');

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

        console.log('\n2. 获取书本信息...');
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

        if (books.length === 0) {
            console.log('没有书本可供测试');
            return;
        }

        const testBook = books[0];
        console.log(`测试书本: ID=${testBook.id}, 书名=${testBook.title}, 当前库存=${testBook.stock}`);

        console.log('\n3. 测试入库（库存已满）...');
        const inOptions = {
            hostname: 'localhost',
            port: 3000,
            path: '/api/in',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        };

        const inResponse = await makeRequest(inOptions, {
            book_id: testBook.id,
            quantity: 1,
            supplier: '测试供应商'
        });

        if (inResponse.statusCode === 400 && inResponse.data.message === '该书库存已满，无法入库') {
            console.log('✓ 入库被正确拒绝: ' + inResponse.data.message);
        } else {
            console.log('✗ 入库测试失败: ' + JSON.stringify(inResponse.data));
        }

        console.log('\n4. 测试出库...');
        const outOptions = {
            hostname: 'localhost',
            port: 3000,
            path: '/api/out',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        };

        const outResponse = await makeRequest(outOptions, {
            book_id: testBook.id,
            quantity: 1,
            recipient: '测试接收人'
        });

        if (outResponse.statusCode === 201) {
            console.log('✓ 出库成功');
        } else {
            console.log('✗ 出库失败: ' + JSON.stringify(outResponse.data));
        }

        console.log('\n5. 检查出库后的库存...');
        const bookOptions = {
            hostname: 'localhost',
            port: 3000,
            path: `/api/books/${testBook.id}`,
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        };

        const bookResponse = await makeRequest(bookOptions);

        if (bookResponse.statusCode === 200) {
            console.log(`✓ 书本当前库存: ${bookResponse.data.stock}`);
            if (bookResponse.data.stock === 0) {
                console.log('✓ 库存正确更新为0');
            } else {
                console.log('✗ 库存应该为0，但实际为: ' + bookResponse.data.stock);
            }
        }

        console.log('\n6. 测试再次出库（库存不足）...');
        const outResponse2 = await makeRequest(outOptions, {
            book_id: testBook.id,
            quantity: 1,
            recipient: '测试接收人'
        });

        if (outResponse2.statusCode === 400 && outResponse2.data.message === '该书库存不足，无法出库') {
            console.log('✓ 出库被正确拒绝: ' + outResponse2.data.message);
        } else {
            console.log('✗ 出库测试失败: ' + JSON.stringify(outResponse2.data));
        }

        console.log('\n7. 测试入库（恢复库存）...');
        const inResponse2 = await makeRequest(inOptions, {
            book_id: testBook.id,
            quantity: 1,
            supplier: '测试供应商'
        });

        if (inResponse2.statusCode === 201) {
            console.log('✓ 入库成功');
        } else {
            console.log('✗ 入库失败: ' + JSON.stringify(inResponse2.data));
        }

        console.log('\n8. 检查恢复后的库存...');
        const bookResponse2 = await makeRequest(bookOptions);

        if (bookResponse2.statusCode === 200) {
            console.log(`✓ 书本当前库存: ${bookResponse2.data.stock}`);
            if (bookResponse2.data.stock === 1) {
                console.log('✓ 库存正确恢复为1');
            } else {
                console.log('✗ 库存应该为1，但实际为: ' + bookResponse2.data.stock);
            }
        }

        console.log('\n=== 测试完成 ===');

    } catch (error) {
        console.error('测试过程中出错:', error.message);
    }
}

testStockLimit();
