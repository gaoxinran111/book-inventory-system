const db = require('../config/db');
const Book = require('./Book');

class OutRecord {
  static create(book_id, quantity, recipient, callback) {
    Book.findById(book_id, (err, book) => {
      if (err) return callback(err);
      if (!book) return callback(new Error('Book not found'));
      if (book.stock <= 0) return callback(new Error('Insufficient stock'));
      
      db.run(
        'INSERT INTO out_records (book_id, quantity, recipient) VALUES (?, ?, ?)',
        [book_id, quantity, recipient],
        function(err) {
          if (err) return callback(err);
          
          Book.updateStock(book_id, -1, (err) => {
            if (err) return callback(err);
            callback(null, this.lastID);
          });
        }
      );
    });
  }

  static getAll(callback) {
    db.all(
      'SELECT out_records.*, books.title FROM out_records JOIN books ON out_records.book_id = books.id ORDER BY out_records.out_date DESC',
      callback
    );
  }

  static getByBookId(book_id, callback) {
    db.all(
      'SELECT * FROM out_records WHERE book_id = ? ORDER BY out_date DESC',
      [book_id],
      callback
    );
  }
}

module.exports = OutRecord;
