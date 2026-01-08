const fs = require('fs');
const path = require('path');

const sourcePath = path.join(__dirname, 'index.html');
const targetPath = path.join(__dirname, '..', 'frontend', 'index.html');

try {
  fs.copyFileSync(sourcePath, targetPath);
  console.log('✓ index.html 已复制到 frontend 目录');
} catch (error) {
  console.error('✗ 复制失败:', error.message);
}
