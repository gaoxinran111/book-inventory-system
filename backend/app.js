const express = require('express');
const cors = require('cors');
const path = require('path');

// 创建Express应用
const app = express();

// 中间件配置
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 静态文件服务
app.use(express.static(path.join(__dirname, '../frontend')));

// 路由配置
const authRoutes = require('./routes/authRoutes');
const bookRoutes = require('./routes/bookRoutes');
const inRoutes = require('./routes/inRoutes');
const outRoutes = require('./routes/outRoutes');
const stockRoutes = require('./routes/stockRoutes');
const operationLogRoutes = require('./routes/operationLogRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/in', inRoutes);
app.use('/api/out', outRoutes);
app.use('/api/stock', stockRoutes);
app.use('/api/operation-logs', operationLogRoutes);

// 首页路由
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// 404处理
app.use((req, res) => {
  res.status(404).json({ message: 'Not Found' });
});

// 错误处理
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal Server Error' });
});

// 启动服务器
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Frontend available at http://localhost:${PORT}`);
});