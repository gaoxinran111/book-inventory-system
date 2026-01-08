const Book = require('../models/Book');
const OperationLog = require('../models/OperationLog');

const createBook = (req, res) => {
  const bookData = req.body;
  
  if (!bookData.title || !bookData.author) {
    return res.status(400).json({ message: 'Title and author are required' });
  }
  
  bookData.stock = 1;
  
  Book.create(bookData, (err, bookId) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to create book', error: err.message });
    }
    
    const details = `书名：${bookData.title}，作者：${bookData.author}，ISBN：${bookData.isbn || '无'}，出版社：${bookData.publisher || '无'}，出版日期：${bookData.publish_date || '无'}，价格：${bookData.price || '无'}，库存：${bookData.stock || '无'}`;
    
    OperationLog.create(
      req.user.id,
      req.user.username,
      'CREATE',
      'book',
      bookId,
      details,
      (logErr) => {
        if (logErr) {
          console.error('Failed to create operation log:', logErr);
        }
      }
    );
    
    res.status(201).json({ message: 'Book created successfully', bookId });
  });
};

const getAllBooks = (req, res) => {
  Book.getAll((err, books) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to get books', error: err.message });
    }
    
    res.json(books);
  });
};

const getBookById = (req, res) => {
  const id = parseInt(req.params.id);
  
  if (isNaN(id)) {
    return res.status(400).json({ message: 'Invalid book ID' });
  }
  
  Book.findById(id, (err, book) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to get book', error: err.message });
    }
    
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    
    res.json(book);
  });
};

const updateBook = (req, res) => {
  const id = parseInt(req.params.id);
  const bookData = req.body;
  
  if (isNaN(id)) {
    return res.status(400).json({ message: 'Invalid book ID' });
  }
  
  if (!bookData.title || !bookData.author) {
    return res.status(400).json({ message: 'Title and author are required' });
  }
  
  bookData.stock = 1;
  
  Book.update(id, bookData, (err, changes) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to update book', error: err.message });
    }
    
    if (changes === 0) {
      return res.status(404).json({ message: 'Book not found' });
    }
    
    const details = `书名：${bookData.title}，作者：${bookData.author}，ISBN：${bookData.isbn || '无'}，出版社：${bookData.publisher || '无'}，出版日期：${bookData.publish_date || '无'}，价格：${bookData.price || '无'}，库存：${bookData.stock || '无'}`;
    
    OperationLog.create(
      req.user.id,
      req.user.username,
      'UPDATE',
      'book',
      id,
      details,
      (logErr) => {
        if (logErr) {
          console.error('Failed to create operation log:', logErr);
        }
      }
    );
    
    res.json({ message: 'Book updated successfully', changes });
  });
};

const deleteBook = (req, res) => {
  const id = parseInt(req.params.id);
  
  if (isNaN(id)) {
    return res.status(400).json({ message: 'Invalid book ID' });
  }
  
  Book.findById(id, (err, book) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to get book', error: err.message });
    }
    
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    
    Book.delete(id, (deleteErr, changes) => {
      if (deleteErr) {
        return res.status(500).json({ message: 'Failed to delete book', error: deleteErr.message });
      }
      
      if (changes === 0) {
        return res.status(404).json({ message: 'Book not found' });
      }
      
      const details = `书名：${book.title}，作者：${book.author}，ISBN：${book.isbn || '无'}，出版社：${book.publisher || '无'}，出版日期：${book.publish_date || '无'}，价格：${book.price || '无'}，库存：${book.stock || '无'}`;
      
      OperationLog.create(
        req.user.id,
        req.user.username,
        'DELETE',
        'book',
        id,
        details,
        (logErr) => {
          if (logErr) {
            console.error('Failed to create operation log:', logErr);
          }
        }
      );
      
      res.json({ message: 'Book deleted successfully', changes });
    });
  });
};

const searchBooks = (req, res) => {
  const query = req.query.q || '';
  
  Book.search(query, (err, books) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to search books', error: err.message });
    }
    
    res.json(books);
  });
};

module.exports = {
  createBook,
  getAllBooks,
  getBookById,
  updateBook,
  deleteBook,
  searchBooks
};
