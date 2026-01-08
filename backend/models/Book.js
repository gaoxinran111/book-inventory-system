const db = require('../config/db');

class Book {
  // 创建书本 - 确保库存只能为0或1
  static create(bookData, callback) {
    const { title, author, isbn, category, price, certificate_completed, production_completed, download_link, stock } = bookData;
    const normalizedStock = Math.max(0, Math.min(1, stock || 0));
    
    db.run(
      `INSERT INTO books (title, author, isbn, category, price, certificate_completed, production_completed, download_link, stock) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, author, isbn, category, price, certificate_completed || 0, production_completed || 0, download_link, normalizedStock],
      function(err) {
        if (err) return callback(err);
        callback(null, this.lastID);
      }
    );
  }

  // 更新书本 - 确保库存只能为0或1
  static update(id, bookData, callback) {
    const { title, author, isbn, category, price, certificate_completed, production_completed, download_link, stock } = bookData;
    const normalizedStock = Math.max(0, Math.min(1, stock));
    
    db.run(
      `UPDATE books SET 
       title = ?, author = ?, isbn = ?, category = ?, price = ?, 
       certificate_completed = ?, production_completed = ?, download_link = ?, 
       stock = ?, updated_at = CURRENT_TIMESTAMP 
       WHERE id = ?`,
      [title, author, isbn, category, price, certificate_completed, production_completed, download_link, normalizedStock, id],
      function(err) {
        if (err) return callback(err);
        callback(null, this.changes);
      }
    );
  }

  // 根据ID删除书本
  static delete(id, callback) {
    db.run(
      'DELETE FROM books WHERE id = ?',
      [id],
      function(err) {
        if (err) return callback(err);
        callback(null, this.changes);
      }
    );
  }

  // 根据ID查找书本
  static findById(id, callback) {
    db.get(
      'SELECT * FROM books WHERE id = ?',
      [id],
      callback
    );
  }

  // 获取所有书本
  static getAll(callback) {
    db.all('SELECT * FROM books', callback);
  }

  // 根据条件查询书本
  static search(query, callback) {
    const sql = `SELECT * FROM books WHERE 
                title LIKE ? OR author LIKE ? OR isbn LIKE ? OR category LIKE ?`;
    const searchTerm = `%${query}%`;
    db.all(sql, [searchTerm, searchTerm, searchTerm, searchTerm], callback);
  }

  // 更新库存 - 确保库存只能为0或1
  static updateStock(id, quantity, callback) {
    db.get(
      'SELECT stock FROM books WHERE id = ?',
      [id],
      (err, book) => {
        if (err) return callback(err);
        if (!book) return callback(new Error('Book not found'));
        
        let newStock = book.stock + quantity;
        newStock = Math.max(0, Math.min(1, newStock));
        
        db.run(
          'UPDATE books SET stock = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
          [newStock, id],
          function(err) {
            if (err) return callback(err);
            callback(null, this.changes);
          }
        );
      }
    );
  }

  // 获取库存状态
  static getStockStatus(callback) {
    db.all('SELECT id, title, stock FROM books', callback);
  }
}

module.exports = Book;