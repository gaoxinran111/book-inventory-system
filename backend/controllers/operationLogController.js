const OperationLog = require('../models/OperationLog');

const getAllLogs = (req, res) => {
  const limit = parseInt(req.query.limit) || 50;
  const page = parseInt(req.query.page) || 1;
  const offset = (page - 1) * limit;
  
  // 获取日志列表
  OperationLog.getAll(limit, offset, (err, logs) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to get logs', error: err.message });
    }
    
    // 获取日志总数
    OperationLog.getTotalCount((countErr, countResult) => {
      if (countErr) {
        return res.status(500).json({ message: 'Failed to get logs count', error: countErr.message });
      }
      
      const total = countResult.total;
      const totalPages = Math.ceil(total / limit);
      
      res.json({
        logs,
        pagination: {
          page,
          limit,
          total,
          totalPages
        }
      });
    });
  });
};

const getLogsByUserId = (req, res) => {
  const userId = parseInt(req.params.userId);
  const limit = parseInt(req.query.limit) || 50;
  const page = parseInt(req.query.page) || 1;
  const offset = (page - 1) * limit;
  
  if (isNaN(userId)) {
    return res.status(400).json({ message: 'Invalid user ID' });
  }
  
  // 获取日志列表
  OperationLog.getByUserId(userId, limit, offset, (err, logs) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to get logs', error: err.message });
    }
    
    // 获取日志总数
    OperationLog.getTotalCountByUserId(userId, (countErr, countResult) => {
      if (countErr) {
        return res.status(500).json({ message: 'Failed to get logs count', error: countErr.message });
      }
      
      const total = countResult.total;
      const totalPages = Math.ceil(total / limit);
      
      res.json({
        logs,
        pagination: {
          page,
          limit,
          total,
          totalPages
        }
      });
    });
  });
};

const getLogsByResourceType = (req, res) => {
  const resourceType = req.params.type;
  const limit = parseInt(req.query.limit) || 50;
  const page = parseInt(req.query.page) || 1;
  const offset = (page - 1) * limit;
  
  if (!resourceType) {
    return res.status(400).json({ message: 'Resource type is required' });
  }
  
  // 获取日志列表
  OperationLog.getByResourceType(resourceType, limit, offset, (err, logs) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to get logs', error: err.message });
    }
    
    // 获取日志总数
    OperationLog.getTotalCountByResourceType(resourceType, (countErr, countResult) => {
      if (countErr) {
        return res.status(500).json({ message: 'Failed to get logs count', error: countErr.message });
      }
      
      const total = countResult.total;
      const totalPages = Math.ceil(total / limit);
      
      res.json({
        logs,
        pagination: {
          page,
          limit,
          total,
          totalPages
        }
      });
    });
  });
};

const getLogsByAction = (req, res) => {
  const action = req.params.action;
  const limit = parseInt(req.query.limit) || 50;
  const page = parseInt(req.query.page) || 1;
  const offset = (page - 1) * limit;
  
  if (!action) {
    return res.status(400).json({ message: 'Action is required' });
  }
  
  // 获取日志列表
  OperationLog.getByAction(action, limit, offset, (err, logs) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to get logs', error: err.message });
    }
    
    // 获取日志总数
    OperationLog.getTotalCountByAction(action, (countErr, countResult) => {
      if (countErr) {
        return res.status(500).json({ message: 'Failed to get logs count', error: countErr.message });
      }
      
      const total = countResult.total;
      const totalPages = Math.ceil(total / limit);
      
      res.json({
        logs,
        pagination: {
          page,
          limit,
          total,
          totalPages
        }
      });
    });
  });
};

module.exports = {
  getAllLogs,
  getLogsByUserId,
  getLogsByResourceType,
  getLogsByAction
};
