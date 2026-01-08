const express = require('express');
const router = express.Router();
const outController = require('../controllers/outController');
const { authenticateToken } = require('../middlewares/authMiddleware');

// 创建出库记录（需要认证）
router.post('/', authenticateToken, outController.createOutRecord);

// 获取所有出库记录（需要认证）
router.get('/', authenticateToken, outController.getAllOutRecords);

// 根据书本ID获取出库记录（需要认证）
router.get('/book/:book_id', authenticateToken, outController.getOutRecordsByBookId);

module.exports = router;