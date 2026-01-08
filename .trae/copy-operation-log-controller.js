const fs = require('fs');
const path = require('path');

const sourcePath = path.join(__dirname, 'operationLogController.js');
const targetPath = path.join(__dirname, '..', 'backend', 'controllers', 'operationLogController.js');

fs.copyFileSync(sourcePath, targetPath);
console.log('✓ operationLogController.js 已复制到 controllers 目录');
