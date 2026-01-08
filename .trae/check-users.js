const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, '..', 'backend', 'database.db');
const db = new sqlite3.Database(dbPath);

console.log('检查数据库中的用户...\n');

db.all('SELECT id, username, role, created_at FROM users', (err, rows) => {
  if (err) {
    console.error('Error:', err.message);
    return;
  }
  
  if (rows.length === 0) {
    console.log('数据库中没有用户');
  } else {
    console.log('用户列表:');
    rows.forEach(user => {
      console.log(`  ID: ${user.id}, 用户名: ${user.username}, 角色: ${user.role}, 创建时间: ${user.created_at}`);
    });
  }
  
  db.close();
});
