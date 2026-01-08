const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('d:\\书本出入\\111\\backend\\database.db');

console.log('=== 检查数据库中的库存数量 ===\n');

db.all('SELECT id, title, author, stock FROM books', [], (err, rows) => {
    if (err) {
        console.error('查询失败:', err.message);
        db.close();
        return;
    }

    console.log('数据库中的书本：');
    rows.forEach(row => {
        console.log(`  ID: ${row.id}, 书名: ${row.title}, 作者: ${row.author}, 库存: ${row.stock}`);
    });

    const totalStock = rows.reduce((sum, row) => sum + row.stock, 0);
    console.log(`\n总库存数量（数据库）: ${totalStock}`);

    db.close();
});
