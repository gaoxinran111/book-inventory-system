const fs = require('fs');
const path = require('path');

// 创建库存管理辅助函数
const helperPath = path.join(__dirname, '..', 'backend', 'utils', 'stockHelper.js');

console.log('创建库存管理辅助函数...\n');

// 确保utils目录存在
const utilsDir = path.dirname(helperPath);
if (!fs.existsSync(utilsDir)) {
  fs.mkdirSync(utilsDir);
  console.log('✓ 创建utils目录');
}

const helperContent = `const Book = require('../models/Book');

// 库存验证辅助函数
const stockHelper = {
  // 检查是否可以入库
  canInbound: (stock) => {
    return stock < 1;
  },
  
  // 检查是否可以出库
  canOutbound: (stock) => {
    return stock > 0;
  },
  
  // 验证入库
  validateInbound: (book_id, callback) => {
    Book.findById(book_id, (err, book) => {
      if (err) {
        return callback(new Error('Failed to get book'));
      }
      
      if (!book) {
        return callback(new Error('Book not found'));
      }
      
      if (!stockHelper.canInbound(book.stock)) {
        return callback(new Error('该书库存已满，无法入库'));
      }
      
      callback(null, book);
    });
  },
  
  // 验证出库
  validateOutbound: (book_id, callback) => {
    Book.findById(book_id, (err, book) => {
      if (err) {
        return callback(new Error('Failed to get book'));
      }
      
      if (!book) {
        return callback(new Error('Book not found'));
      }
      
      if (!stockHelper.canOutbound(book.stock)) {
        return callback(new Error('该书库存不足，无法出库'));
      }
      
      callback(null, book);
    });
  }
};

module.exports = stockHelper;
`;

fs.writeFileSync(helperPath, helperContent, 'utf8');
console.log('✓ 创建stockHelper.js辅助函数');

// 更新入库控制器，使用辅助函数
console.log('\n更新入库控制器...');

const inControllerPath = path.join(__dirname, '..', 'backend', 'controllers', 'inController.js');
let inControllerContent = fs.readFileSync(inControllerPath, 'utf8');

const inOldCode = `const InRecord = require('../models/InRecord');
const Book = require('../models/Book');
const OperationLog = require('../models/OperationLog');

// 创建入库记录
const createInRecord = (req, res) => {
  const { book_id, quantity, supplier } = req.body;
  
  if (!book_id || !quantity || isNaN(quantity) || quantity <= 0) {
    return res.status(400).json({ message: 'Book ID and valid quantity are required' });
  }
  
  Book.findById(book_id, (err, book) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to get book', error: err.message });
    }
    
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    
    if (book.stock >= 1) {
      return res.status(400).json({ message: '该书库存已满，无法入库' });
    }
    
    InRecord.create(book_id, quantity, supplier, (err, recordId) => {`;

const inNewCode = `const InRecord = require('../models/InRecord');
const Book = require('../models/Book');
const OperationLog = require('../models/OperationLog');
const { validateInbound } = require('../utils/stockHelper');

// 创建入库记录
const createInRecord = (req, res) => {
  const { book_id, quantity, supplier } = req.body;
  
  if (!book_id || !quantity || isNaN(quantity) || quantity <= 0) {
    return res.status(400).json({ message: 'Book ID and valid quantity are required' });
  }
  
  validateInbound(book_id, (err, book) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to validate inbound', error: err.message });
    }
    
    InRecord.create(book_id, quantity, supplier, (err, recordId) => {`;

if (inControllerContent.includes(inOldCode)) {
  inControllerContent = inControllerContent.replace(inOldCode, inNewCode);
  fs.writeFileSync(inControllerPath, inControllerContent, 'utf8');
  console.log('✓ 入库控制器更新成功');
} else {
  console.log('✗ 入库控制器未找到需要修改的代码');
}

// 更新出库控制器，使用辅助函数
console.log('\n更新出库控制器...');

const outControllerPath = path.join(__dirname, '..', 'backend', 'controllers', 'outController.js');
let outControllerContent = fs.readFileSync(outControllerPath, 'utf8');

const outOldCode = `const OutRecord = require('../models/OutRecord');
const Book = require('../models/Book');
const OperationLog = require('../models/OperationLog');

// 创建出库记录
const createOutRecord = (req, res) => {
  const { book_id, quantity, recipient } = req.body;
  
  if (!book_id || !quantity || isNaN(quantity) || quantity <= 0) {
    return res.status(400).json({ message: 'Book ID and valid quantity are required' });
  }
  
  Book.findById(book_id, (err, book) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to get book', error: err.message });
    }
    
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    
    if (book.stock <= 0) {
      return res.status(400).json({ message: '该书库存不足，无法出库' });
    }
    
    OutRecord.create(book_id, quantity, recipient, (err, recordId) => {`;

const outNewCode = `const OutRecord = require('../models/OutRecord');
const Book = require('../models/Book');
const OperationLog = require('../models/OperationLog');
const { validateOutbound } = require('../utils/stockHelper');

// 创建出库记录
const createOutRecord = (req, res) => {
  const { book_id, quantity, recipient } = req.body;
  
  if (!book_id || !quantity || isNaN(quantity) || quantity <= 0) {
    return res.status(400).json({ message: 'Book ID and valid quantity are required' });
  }
  
  validateOutbound(book_id, (err, book) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to validate outbound', error: err.message });
    }
    
    OutRecord.create(book_id, quantity, recipient, (err, recordId) => {`;

if (outControllerContent.includes(outOldCode)) {
  outControllerContent = outControllerContent.replace(outOldCode, outNewCode);
  fs.writeFileSync(outControllerPath, outControllerContent, 'utf8');
  console.log('✓ 出库控制器更新成功');
} else {
  console.log('✗ 出库控制器未找到需要修改的代码');
}

console.log('\n=== 库存验证辅助函数创建完成 ===');
