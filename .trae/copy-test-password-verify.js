const fs = require('fs');
const path = require('path');

const sourcePath = path.join(__dirname, 'test-password-verify.js');
const targetPath = path.join(__dirname, '..', 'backend', 'test-password-verify.js');

fs.copyFileSync(sourcePath, targetPath);
console.log('✓ test-password-verify.js 已复制到 backend 目录');
