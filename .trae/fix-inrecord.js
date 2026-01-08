const fs = require('fs');

const fixedContent = `const db = require('../config/db');
const Book = require('./Book');

class InRecord {
  static create(book_id, quantity, supplier, callback) {
    db.run(
      'INSERT INTO in_records (book_id, quantity, supplier) VALUES (?, ?, ?)',
      [book_id, quantity, supplier],
      function(err) {
        if (err) return callback(err);
        
        Book.updateStock(book_id, quantity, (err) => {
          if (err) return callback(err);
          callback(null, this.lastID);
        });
      }
    );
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
`;

fs.writeFileSync('d:\\\\书本出入\\\\111\\\\backend\\\\models\\\\InRecord.js', fixedContent, 'utf8');
console.log('File fixed successfully');