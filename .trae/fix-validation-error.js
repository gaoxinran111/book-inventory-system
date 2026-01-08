const fs = require('fs');
const path = require('path');

// 修复入库控制器的错误处理
const controllerPath = path.join(__dirname, '..', 'backend', 'controllers', 'inController.js');

console.log('修复入库控制器的错误处理...\n');

let controllerContent = fs.readFileSync(controllerPath, 'utf8');

const oldValidateInbound = `  validateInbound(book_id, (err, book) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to validate inbound', error: err.message });
    }
    `;

const newValidateInbound = `  validateInbound(book_id, (err, book) => {
    if (err) {
      return res.status(400).json({ message: err.message });
    }
    `;

if (controllerContent.includes(oldValidateInbound)) {
  controllerContent = controllerContent.replace(oldValidateInbound, newValidateInbound);
  fs.writeFileSync(controllerPath, controllerContent, 'utf8');
  console.log('✓ 入库控制器错误处理修复成功');
  console.log('  - 状态码从 500 改为 400');
  console.log('  - 直接返回实际错误信息，不再包装为 \