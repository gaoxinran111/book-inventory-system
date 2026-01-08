const db = require('../config/db');
const Book = require('./Book');

class InRecord {
  static create(book_id, quantity, supplier, callback) {
    Book.findById(book_id, (err, book) => {
      if (err) return callback(err);
      if (!book) return callback(new Error('Book not found'));
      if (book.stock >= 1) return callback(new Error('Insufficient stock capacity'));
      
      db.run(
        'INSERT INTO in_records (book_id, quantity, supplier) VALUES (?, ?, ?)',
        [book_id, quantity, supplier],
        function(err) {
          if (err) return callback(err);
          
          Book.updateStock(book_id, 1, (err) => {
            if (err) return callback(err);
            callback(null, this.lastID);
          });
        }
      );
    });
  }

  static getAll(callback) {
    db.all(
      'SELECT in_records.*, books.title FROM in_records JOIN books ON in_records.book_id = books.id ORDER BY in_records.in_date DESC',
      callback
    );
  }

  static getByBookId(book_id, callback) {
    db.all(
      'SELECT * FROM in_records WHERE book_id = ? ORDER BY in_date DESC',
      [book_id],
      callback
    );
  }
}

module.exports = InRecord;
