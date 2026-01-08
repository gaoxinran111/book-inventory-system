const fs = require('fs');
const path = require('path');

const appJsPath = path.join(__dirname, '..', 'backend', 'app.js');

let content = fs.readFileSync(appJsPath, 'utf8');

const oldLine = `const stockRoutes = require('./routes/stockRoutes');`;
const newLine = `const stockRoutes = require('./routes/stockRoutes');
const operationLogRoutes = require('./routes/operationLogRoutes');`;

if (content.includes(oldLine)) {
  content = content.replace(oldLine, newLine);
  
  const oldUse = `app.use('/api/stock', stockRoutes);`;
  const newUse = `app.use('/api/stock', stockRoutes);
app.use('/api/operation-logs', operationLogRoutes);`;
  
  content = content.replace(oldUse, newUse);
  
  fs.writeFileSync(appJsPath, content, 'utf8');
  console.log('✓ 已在 app.js 中注册操作日志路由');
} else {
  console.log('✗ 未找到需要修改的路由代码');
}
