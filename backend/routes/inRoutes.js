const express = require('express');
const router = express.Router();
const inController = require('../controllers/inController');
const { authenticateToken } = require('../middlewares/authMiddleware');

// 创建入库记录（需要认证）
router.post('/', authenticateToken, inController.createInRecord);

// 获取所有入库记录（需要认证）
router.get('/', authenticateToken, inController.getAllInRecords);

// 根据书本ID获取入库记录（需要认证）
router.get('/book/:book_id', authenticateToken, inController.getInRecordsByBookId);

module.exports = router;