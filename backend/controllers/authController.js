const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../middlewares/authMiddleware');

// 生成JWT令牌
const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
};

// 用户注册
const register = (req, res) => {
  const { username, password, role } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }
  
  // 检查用户名是否已存在
  User.findByUsername(username, (err, existingUser) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' });
    }
    
    if (existingUser) {
      return res.status(400).json({ message: 'Username already exists' });
    }
    
    // 创建新用户
    User.create(username, password, role, (err, userId) => {
      if (err) {
        return res.status(500).json({ message: 'Failed to create user' });
      }
      
      res.status(201).json({ message: 'User created successfully', userId });
    });
  });
};

// 用户登录
const login = (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }
  
  // 查找用户
  User.findByUsername(username, (err, user) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' });
    }
    
    if (!user) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }
    
    // 验证密码
    User.comparePassword(password, user.password, (err, isMatch) => {
      if (err) {
        return res.status(500).json({ message: 'Password comparison error' });
      }
      
      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid username or password' });
      }
      
      // 生成JWT令牌
      const token = generateToken(user);
      
      res.json({ 
        message: 'Login successful', 
        token, 
        user: { 
          id: user.id, 
          username: user.username, 
          role: user.role 
        } 
      });
    });
  });
};

// 获取当前用户信息
const getCurrentUser = (req, res) => {
  res.json(req.user);
};

module.exports = { register, login, getCurrentUser };