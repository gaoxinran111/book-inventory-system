const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.db');
const db = new sqlite3.Database(dbPath);

console.log('检查admin用户的密码哈希...\n');

db.get('SELECT id, username, password FROM users WHERE username = ?', ['admin'], (err, row) => {
  if (err) {
    console.error('Error:', err.message);
    return;
  }
  
  if (!row) {
    console.log('未找到admin用户');
  } else {
    console.log('用户信息:');
    console.log(`  ID: ${row.id}`);
    console.log(`  用户名: ${row.username}`);
    console.log(`  密码哈希: ${row.password}`);
    console.log(`  密码哈希长度: ${row.password.length}`);
  }
  
  db.close();
});
