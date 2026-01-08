const fs = require('fs');
const path = require('path');

const sourcePath = path.join(__dirname, 'operationLogRoutes.js');
const targetPath = path.join(__dirname, '..', 'backend', 'routes', 'operationLogRoutes.js');

fs.copyFileSync(sourcePath, targetPath);
console.log('✓ operationLogRoutes.js 已复制到 routes 目录');
