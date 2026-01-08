const fs = require('fs');
const path = require('path');

const sourcePath = path.join(__dirname, 'bookController.js');
const targetPath = path.join(__dirname, '..', 'backend', 'controllers', 'bookController.js');

fs.copyFileSync(sourcePath, targetPath);
console.log('✓ bookController.js 已复制到 controllers 目录');
