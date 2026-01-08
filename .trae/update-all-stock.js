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

async function updateAllStockTo1() {
    console.log('=== 更新所有书本库存为1 ===\n');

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

        if (books.length === 0) {
            console.log('没有书本需要更新');
            return;
        }

        console.log('3. 更新所有书本的库存为1...');
        let updatedCount = 0;

        for (const book of books) {
            if (book.stock !== 1) {
                const updateOptions = {
                    hostname: 'localhost',
                    port: 3000,
                    path: `/api/books/${book.id}`,
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    }
                };

                const updateData = {
                    title: book.title,
                    author: book.author,
                    isbn: book.isbn || '',
                    category: book.category || '',
                    publisher: book.publisher || '',
                    publish_date: book.publish_date || '',
                    price: book.price || 0,
                    stock: 1
                };

                const updateResponse = await makeRequest(updateOptions, updateData);

                if (updateResponse.statusCode === 200) {
                    console.log(`  ✓ 书本ID ${book.id} (${book.title}): 库存从 ${book.stock} 更新为 1`);
                    updatedCount++;
                } else {
                    console.log(`  ✗ 书本ID ${book.id} (${book.title}): 更新失败`);
                }
            } else {
                console.log(`  - 书本ID ${book.id} (${book.title}): 库存已经是1，无需更新`);
            }
        }

        console.log(`\n4. 完成！共更新了 ${updatedCount} 本书的库存`);

    } catch (error) {
        console.error('更新过程中出错:', error.message);
    }
}

updateAllStockTo1();
