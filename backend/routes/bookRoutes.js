const express = require('express');
const router = express.Router();
const bookController = require('../controllers/bookController');
const { authenticateToken } = require('../middlewares/authMiddleware');

// 创建书本（需要认证）
router.post('/', authenticateToken, bookController.createBook);

// 获取所有书本（需要认证）
router.get('/', authenticateToken, bookController.getAllBooks);

// 根据ID获取书本（需要认证）
router.get('/:id', authenticateToken, bookController.getBookById);

// 更新书本（需要认证）
router.put('/:id', authenticateToken, bookController.updateBook);

// 删除书本（需要认证）
router.delete('/:id', authenticateToken, bookController.deleteBook);

// 搜索书本（需要认证）
router.get('/search', authenticateToken, bookController.searchBooks);

module.exports = router;