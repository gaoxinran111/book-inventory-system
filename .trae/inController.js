const InRecord = require('../models/InRecord');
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
    
    InRecord.create(book_id, quantity, supplier, (err, recordId) => {
      if (err) {
        return res.status(500).json({ message: 'Failed to create in record', error: err.message });
      }
      
      const logDetails = {
        book_id: book_id,
        book_title: book.title,
        book_author: book.author,
        quantity: quantity,
        supplier: supplier || '无'
      };
      
      OperationLog.create(
        req.user.id,
        req.user.username,
        'IN',
        'stock',
        recordId,
        JSON.stringify(logDetails),
        (logErr) => {
          if (logErr) {
            console.error('Failed to create operation log:', logErr);
          }
        }
      );
      
      res.status(201).json({ message: 'In record created successfully', recordId });
    });
  });
};

// 获取所有入库记录
const getAllInRecords = (req, res) => {
  InRecord.getAll((err, records) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to get in records', error: err.message });
    }
    
    res.json(records);
  });
};

// 根据书本ID获取入库记录
const getInRecordsByBookId = (req, res) => {
  const book_id = parseInt(req.params.book_id);
  
  if (isNaN(book_id)) {
    return res.status(400).json({ message: 'Invalid book ID' });
  }
  
  InRecord.getByBookId(book_id, (err, records) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to get in records', error: err.message });
    }
    
    res.json(records);
  });
};

module.exports = {
  createInRecord,
  getAllInRecords,
  getInRecordsByBookId
};
