const fs = require('fs');
const path = require('path');

const sourcePath = path.join(__dirname, 'inController.js');
const targetPath = path.join(__dirname, '..', 'backend', 'controllers', 'inController.js');

try {
  fs.copyFileSync(sourcePath, targetPath);
  console.log('✓ inController.js 已复制到 backend/controllers 目录');
} catch (error) {
  console.error('✗ 复制失败:', error.message);
}
