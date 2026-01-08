const db = require('../config/db');
const bcrypt = require('bcryptjs');

class User {
  // 创建用户
  static create(username, password, role = 'customer', callback) {
    bcrypt.hash(password, 10, (err, hashedPassword) => {
      if (err) return callback(err);
      
      db.run(
        'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
        [username, hashedPassword, role],
        function(err) {
          if (err) return callback(err);
          callback(null, this.lastID);
        }
      );
    });
  }

  // 根据用户名查找用户
  static findByUsername(username, callback) {
    db.get(
      'SELECT * FROM users WHERE username = ?',
      [username],
      callback
    );
  }

  // 根据ID查找用户
  static findById(id, callback) {
    db.get(
      'SELECT * FROM users WHERE id = ?',
      [id],
      callback
    );
  }

  // 验证密码
  static comparePassword(password, hashedPassword, callback) {
    bcrypt.compare(password, hashedPassword, callback);
  }

  // 获取所有用户
  static getAll(callback) {
    db.all('SELECT * FROM users', callback);
  }
}

module.exports = User;