const express = require('express');
const router = express.Router();
const operationLogController = require('../controllers/operationLogController');
const { authenticateToken } = require('../middlewares/authMiddleware');

// 获取所有操作日志（需要认证）
router.get('/', authenticateToken, operationLogController.getAllLogs);

// 根据用户ID获取操作日志（需要认证）
router.get('/user/:userId', authenticateToken, operationLogController.getLogsByUserId);

// 根据资源类型获取操作日志（需要认证）
router.get('/resource/:type', authenticateToken, operationLogController.getLogsByResourceType);

// 根据操作类型获取操作日志（需要认证）
router.get('/action/:action', authenticateToken, operationLogController.getLogsByAction);

module.exports = router;
