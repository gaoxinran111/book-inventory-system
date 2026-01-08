const Book = require('../models/Book');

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
