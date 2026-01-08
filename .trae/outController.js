const OutRecord = require('../models/OutRecord');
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
    
    OutRecord.create(book_id, quantity, recipient, (err, recordId) => {
      if (err) {
        return res.status(500).json({ message: 'Failed to create out record', error: err.message });
      }
      
      const logDetails = {
        book_id: book_id,
        book_title: book.title,
        book_author: book.author,
        quantity: quantity,
        recipient: recipient || '无'
      };
      
      OperationLog.create(
        req.user.id,
        req.user.username,
        'OUT',
        'stock',
        recordId,
        JSON.stringify(logDetails),
        (logErr) => {
          if (logErr) {
            console.error('Failed to create operation log:', logErr);
          }
        }
      );
      
      res.status(201).json({ message: 'Out record created successfully', recordId });
    });
  });
};

// 获取所有出库记录
const getAllOutRecords = (req, res) => {
  OutRecord.getAll((err, records) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to get out records', error: err.message });
    }
    
    res.json(records);
  });
};

// 根据书本ID获取出库记录
const getOutRecordsByBookId = (req, res) => {
  const book_id = parseInt(req.params.book_id);
  
  if (isNaN(book_id)) {
    return res.status(400).json({ message: 'Invalid book ID' });
  }
  
  OutRecord.getByBookId(book_id, (err, records) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to get out records', error: err.message });
    }
    
    res.json(records);
  });
};

module.exports = {
  createOutRecord,
  getAllOutRecords,
  getOutRecordsByBookId
};
