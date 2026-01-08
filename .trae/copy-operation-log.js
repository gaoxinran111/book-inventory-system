const fs = require('fs');
const path = require('path');

const sourcePath = path.join(__dirname, 'OperationLog.js');
const targetPath = path.join(__dirname, '..', 'backend', 'models', 'OperationLog.js');

fs.copyFileSync(sourcePath, targetPath);
console.log('✓ OperationLog.js 已复制到 models 目录');
