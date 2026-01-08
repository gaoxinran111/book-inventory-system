const fs = require('fs');
const path = require('path');

const sourcePath = path.join(__dirname, 'outController.js');
const targetPath = path.join(__dirname, '..', 'backend', 'controllers', 'outController.js');

try {
  fs.copyFileSync(sourcePath, targetPath);
  console.log('✓ outController.js 已复制到 backend/controllers 目录');
} catch (error) {
  console.error('✗ 复制失败:', error.message);
}
