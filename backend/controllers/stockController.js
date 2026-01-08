const Book = require('../models/Book');

// 获取实时库存状态
const getStockStatus = (req, res) => {
  Book.getStockStatus((err, stock) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to get stock status', error: err.message });
    }
    
    res.json(stock);
  });
};

// 获取低库存预警
const getLowStockAlert = (req, res) => {
  const threshold = parseInt(req.query.threshold) || 10; // 默认阈值为10
  
  const db = require('../config/db');
  db.all(
    'SELECT * FROM books WHERE stock < ? AND stock >= 0',
    [threshold],
    (err, books) => {
      if (err) {
        return res.status(500).json({ message: 'Failed to get low stock alert', error: err.message });
      }
      
      res.json({ threshold, books });
    }
  );
};

// 获取库存统计报表
const getStockReport = (req, res) => {
  const db = require('../config/db');
  
  // 总库存数量和总价值
  db.get(
    'SELECT COUNT(*) as total_books, SUM(stock) as total_stock, SUM(stock * price) as total_value FROM books',
    (err, summary) => {
      if (err) {
        return res.status(500).json({ message: 'Failed to get stock report', error: err.message });
      }
      
      // 分类统计
      db.all(
        'SELECT category, COUNT(*) as book_count, SUM(stock) as stock_count, SUM(stock * price) as category_value FROM books GROUP BY category',
        (err, categoryStats) => {
          if (err) {
            return res.status(500).json({ message: 'Failed to get category stats', error: err.message });
          }
          
          res.json({
            summary,
            categoryStats
          });
        }
      );
    }
  );
};

module.exports = {
  getStockStatus,
  getLowStockAlert,
  getStockReport
};