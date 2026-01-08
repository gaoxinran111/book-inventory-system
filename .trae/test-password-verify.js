const bcrypt = require('bcryptjs');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'database.db');
const db = new sqlite3.Database(dbPath);

console.log('测试密码验证...\n');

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
    
    console.log('\n测试密码验证:');
    
    const testPasswords = ['admin123', 'admin', '123456'];
    
    testPasswords.forEach(pwd => {
      bcrypt.compare(pwd, row.password, (err, result) => {
        if (err) {
          console.log(`  密码 "${pwd}": 验证失败 - ${err.message}`);
        } else {
          console.log(`  密码 "${pwd}": ${result ? '✓ 正确' : '✗ 错误'}`);
        }
      });
    });
  }
  
  setTimeout(() => db.close(), 1000);
});
