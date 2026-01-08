const db = require('../config/db');

class OperationLog {
  static create(userId, username, action, resourceType, resourceId, details, callback) {
    db.run(
      'INSERT INTO operation_logs (user_id, username, action, resource_type, resource_id, details) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, username, action, resourceType, resourceId, details],
      function(err) {
        if (err) return callback(err);
        callback(null, this.lastID);
      }
    );
  }

  static getAll(limit = 50, callback) {
    db.all(
      'SELECT * FROM operation_logs ORDER BY created_at DESC LIMIT ?',
      [limit],
      callback
    );
  }

  static getByUserId(userId, limit = 50, callback) {
    db.all(
      'SELECT * FROM operation_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT ?',
      [userId, limit],
      callback
    );
  }

  static getByResourceType(resourceType, limit = 50, callback) {
    db.all(
      'SELECT * FROM operation_logs WHERE resource_type = ? ORDER BY created_at DESC LIMIT ?',
      [resourceType, limit],
      callback
    );
  }

  static getByAction(action, limit = 50, callback) {
    db.all(
      'SELECT * FROM operation_logs WHERE action = ? ORDER BY created_at DESC LIMIT ?',
      [action, limit],
      callback
    );
  }
}

module.exports = OperationLog;
