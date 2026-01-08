const fs = require('fs');
const path = require('path');

const sourcePath = path.join(__dirname, 'check-password.js');
const targetPath = path.join(__dirname, '..', 'backend', 'check-password.js');

fs.copyFileSync(sourcePath, targetPath);
console.log('✓ check-password.js 已复制到 backend 目录');
