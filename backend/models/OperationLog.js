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

  static getAll(limit = 50, offset = 0, callback) {
    db.all(
      'SELECT * FROM operation_logs ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [limit, offset],
      callback
    );
  }

  static getByUserId(userId, limit = 50, offset = 0, callback) {
    db.all(
      'SELECT * FROM operation_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [userId, limit, offset],
      callback
    );
  }

  static getByResourceType(resourceType, limit = 50, offset = 0, callback) {
    db.all(
      'SELECT * FROM operation_logs WHERE resource_type = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [resourceType, limit, offset],
      callback
    );
  }

  static getByAction(action, limit = 50, offset = 0, callback) {
    db.all(
      'SELECT * FROM operation_logs WHERE action = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [action, limit, offset],
      callback
    );
  }

  // 获取日志总数
  static getTotalCount(callback) {
    db.get(
      'SELECT COUNT(*) as total FROM operation_logs',
      callback
    );
  }

  // 根据用户ID获取日志总数
  static getTotalCountByUserId(userId, callback) {
    db.get(
      'SELECT COUNT(*) as total FROM operation_logs WHERE user_id = ?',
      [userId],
      callback
    );
  }

  // 根据资源类型获取日志总数
  static getTotalCountByResourceType(resourceType, callback) {
    db.get(
      'SELECT COUNT(*) as total FROM operation_logs WHERE resource_type = ?',
      [resourceType],
      callback
    );
  }

  // 根据操作类型获取日志总数
  static getTotalCountByAction(action, callback) {
    db.get(
      'SELECT COUNT(*) as total FROM operation_logs WHERE action = ?',
      [action],
      callback
    );
  }
}

module.exports = OperationLog;
