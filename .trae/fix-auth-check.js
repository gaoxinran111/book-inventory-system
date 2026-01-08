const fs = require('fs');
const path = require('path');

const authJsPath = path.join(__dirname, '..', 'frontend', 'js', 'auth.js');

let content = fs.readFileSync(authJsPath, 'utf8');

// 查找并替换认证检查代码
const oldPattern = /if \(currentPath !== '\/login\.html' && !Auth\.isAuthenticated\(\)\) \{[\s\S]*?window\.location\.href = '\/login\.html';[\s\S]*?\}/;

const newCode = `if (currentPath !== '/login.html' && currentPath !== '/register.html' && !Auth.isAuthenticated()) {
    window.location.href = '/login.html';
  }`;

if (oldPattern.test(content)) {
  content = content.replace(oldPattern, newCode);
  fs.writeFileSync(authJsPath, content, 'utf8');
  console.log('✓ auth.js 已修复，注册页面现在可以直接访问');
  console.log('请刷新浏览器页面');
} else {
  console.log('✗ 未找到需要修改的代码');
}
