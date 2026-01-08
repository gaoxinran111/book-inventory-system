const fs = require('fs');
const path = require('path');

// 修改操作日志模型，添加分页支持
const modelPath = path.join(__dirname, '..', 'backend', 'models', 'OperationLog.js');

console.log('修改操作日志模型，添加分页支持...\n');

let modelContent = fs.readFileSync(modelPath, 'utf8');

const oldMethods = `  static getAll(limit = 50, callback) {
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
  }`;

const newMethods = `  static getAll(limit = 50, offset = 0, callback) {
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
  }`;

if (modelContent.includes(oldMethods)) {
  modelContent = modelContent.replace(oldMethods, newMethods);
  fs.writeFileSync(modelPath, modelContent, 'utf8');
  console.log('✓ OperationLog.js 模型修改成功，添加了分页支持和总数统计方法');
} else {
  console.log('✗ OperationLog.js 模型未找到需要修改的代码');
}

// 修改操作日志控制器，添加分页支持
const controllerPath = path.join(__dirname, '..', 'backend', 'controllers', 'operationLogController.js');
console.log('\n修改操作日志控制器，添加分页支持...');

let controllerContent = fs.readFileSync(controllerPath, 'utf8');

const oldGetAllLogs = `const getAllLogs = (req, res) => {
  const limit = parseInt(req.query.limit) || 50;
  
  OperationLog.getAll(limit, (err, logs) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to get logs', error: err.message });
    }
    
    res.json(logs);
  });
};`;

const newGetAllLogs = `const getAllLogs = (req, res) => {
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
};`;

if (controllerContent.includes(oldGetAllLogs)) {
  controllerContent = controllerContent.replace(oldGetAllLogs, newGetAllLogs);
  console.log('✓ getAllLogs 方法修改成功');
} else {
  console.log('✗ getAllLogs 方法未找到需要修改的代码');
}

const oldGetLogsByUserId = `const getLogsByUserId = (req, res) => {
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
};`;

const newGetLogsByUserId = `const getLogsByUserId = (req, res) => {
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
};`;

if (controllerContent.includes(oldGetLogsByUserId)) {
  controllerContent = controllerContent.replace(oldGetLogsByUserId, newGetLogsByUserId);
  console.log('✓ getLogsByUserId 方法修改成功');
} else {
  console.log('✗ getLogsByUserId 方法未找到需要修改的代码');
}

const oldGetLogsByResourceType = `const getLogsByResourceType = (req, res) => {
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
};`;

const newGetLogsByResourceType = `const getLogsByResourceType = (req, res) => {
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
};`;

if (controllerContent.includes(oldGetLogsByResourceType)) {
  controllerContent = controllerContent.replace(oldGetLogsByResourceType, newGetLogsByResourceType);
  console.log('✓ getLogsByResourceType 方法修改成功');
} else {
  console.log('✗ getLogsByResourceType 方法未找到需要修改的代码');
}

const oldGetLogsByAction = `const getLogsByAction = (req, res) => {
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
};`;

const newGetLogsByAction = `const getLogsByAction = (req, res) => {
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
};`;

if (controllerContent.includes(oldGetLogsByAction)) {
  controllerContent = controllerContent.replace(oldGetLogsByAction, newGetLogsByAction);
  console.log('✓ getLogsByAction 方法修改成功');
} else {
  console.log('✗ getLogsByAction 方法未找到需要修改的代码');
}

fs.writeFileSync(controllerPath, controllerContent, 'utf8');
console.log('✓ 操作日志控制器修改成功，添加了分页支持');

console.log('\n=== 操作日志分页功能添加完成 ===');
