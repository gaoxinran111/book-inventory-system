const fs = require('fs');
const path = require('path');

const sourcePath = path.join(__dirname, 'check-users-backend.js');
const targetPath = path.join(__dirname, '..', 'backend', 'check-users.js');

fs.copyFileSync(sourcePath, targetPath);
console.log('✓ check-users.js 已复制到 backend 目录');
