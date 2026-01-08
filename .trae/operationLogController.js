const OperationLog = require('../models/OperationLog');

const getAllLogs = (req, res) => {
  const limit = parseInt(req.query.limit) || 50;
  
  OperationLog.getAll(limit, (err, logs) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to get logs', error: err.message });
    }
    
    res.json(logs);
  });
};

const getLogsByUserId = (req, res) => {
  const userId = parseInt(req.params.userId);
  const limit = parseInt(req.query.limit) || 50;
  
  if (isNaN(userId)) {
    return res.status(400).json({ message: 'Invalid user ID' });
  }
  
  OperationLog.getByUserId(userId, limit, (err, logs) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to get logs', error: err.message });
    }
    
    res.json(logs);
  });
};

const getLogsByResourceType = (req, res) => {
  const resourceType = req.params.type;
  const limit = parseInt(req.query.limit) || 50;
  
  if (!resourceType) {
    return res.status(400).json({ message: 'Resource type is required' });
  }
  
  OperationLog.getByResourceType(resourceType, limit, (err, logs) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to get logs', error: err.message });
    }
    
    res.json(logs);
  });
};

const getLogsByAction = (req, res) => {
  const action = req.params.action;
  const limit = parseInt(req.query.limit) || 50;
  
  if (!action) {
    return res.status(400).json({ message: 'Action is required' });
  }
  
  OperationLog.getByAction(action, limit, (err, logs) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to get logs', error: err.message });
    }
    
    res.json(logs);
  });
};

module.exports = {
  getAllLogs,
  getLogsByUserId,
  getLogsByResourceType,
  getLogsByAction
};
