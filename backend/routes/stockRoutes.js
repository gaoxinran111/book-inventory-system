const express = require('express');
const router = express.Router();
const stockController = require('../controllers/stockController');
const { authenticateToken } = require('../middlewares/authMiddleware');

// 获取实时库存状态（需要认证）
router.get('/status', authenticateToken, stockController.getStockStatus);

// 获取低库存预警（需要认证）
router.get('/low-alert', authenticateToken, stockController.getLowStockAlert);

// 获取库存统计报表（需要认证）
router.get('/report', authenticateToken, stockController.getStockReport);

module.exports = router;