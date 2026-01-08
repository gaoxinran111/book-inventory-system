const fs = require('fs');
const path = require('path');

// 修复入库控制器的错误处理
const controllerPath = path.join(__dirname, '..', 'backend', 'controllers', 'inController.js');

console.log('修复入库控制器的错误处理...\n');

let controllerContent = fs.readFileSync(controllerPath, 'utf8');

// 修复入库控制器
const oldInCode = `  validateInbound(book_id, (err, book) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to validate inbound', error: err.message });
    }`;

const newInCode = `  validateInbound(book_id, (err, book) => {
    if (err) {
      return res.status(400).json({ message: err.message });
    }`;

if (controllerContent.includes(oldInCode)) {
  controllerContent = controllerContent.replace(oldInCode, newInCode);
  fs.writeFileSync(controllerPath, controllerContent, 'utf8');
  console.log('✓ 入库控制器错误处理修复成功');
} else {
  console.log('✗ 未找到需要修改的入库控制器代码');
}

// 修复出库控制器
const outControllerPath = path.join(__dirname, '..', 'backend', 'controllers', 'outController.js');
console.log('\n修复出库控制器的错误处理...');

let outControllerContent = fs.readFileSync(outControllerPath, 'utf8');

const oldOutCode = `  validateOutbound(book_id, (err, book) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to validate outbound', error: err.message });
    }`;

const newOutCode = `  validateOutbound(book_id, (err, book) => {
    if (err) {
      return res.status(400).json({ message: err.message });
    }`;

if (outControllerContent.includes(oldOutCode)) {
  outControllerContent = outControllerContent.replace(oldOutCode, newOutCode);
  fs.writeFileSync(outControllerPath, outControllerContent, 'utf8');
  console.log('✓ 出库控制器错误处理修复成功');
} else {
  console.log('✗ 未找到需要修改的出库控制器代码');
}

console.log('\n=== 错误处理修复完成 ===');
