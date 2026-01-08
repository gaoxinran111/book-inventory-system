const fs = require('fs');
const path = require('path');

const dbJsPath = path.join(__dirname, '..', 'backend', 'config', 'db.js');

let content = fs.readFileSync(dbJsPath, 'utf8');

const insertPosition = content.indexOf('  // 创建默认管理员账号');

const newTableCode = `  // 创建操作日志表
  db.run(\`
    CREATE TABLE IF NOT EXISTS operation_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      username TEXT NOT NULL,
      action TEXT NOT NULL,
      resource_type TEXT NOT NULL,
      resource_id INTEGER,
      details TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id)
    )
  \`);

`;

if (insertPosition !== -1) {
  content = content.slice(0, insertPosition) + newTableCode + content.slice(insertPosition);
  fs.writeFileSync(dbJsPath, content, 'utf8');
  console.log('✓ 已添加 operation_logs 表到 db.js');
} else {
  console.log('✗ 未找到插入位置');
}
