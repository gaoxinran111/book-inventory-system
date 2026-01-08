const fs = require('fs');
const path = require('path');

const loginHtmlPath = path.join(__dirname, '..', 'frontend', 'login.html');

let content = fs.readFileSync(loginHtmlPath, 'utf8');

const oldCode = `<div style="text-align: center; margin-top: 20px;">
                <p><a href="register.html" style="color: #007bff; text-decoration: none; cursor: pointer;">注册新用户</a></p>
                <p style="margin-top: 10px;">默认管理员账号：admin / admin</p>
                <p>默认客户账号：customer / customer</p>
            </div>`;

const newCode = `<div style="text-align: center; margin-top: 20px;">
                <p><a href="register.html" style="color: #007bff; text-decoration: none; cursor: pointer;">注册新用户</a></p>
            </div>`;

if (content.includes(oldCode)) {
  content = content.replace(oldCode, newCode);
  fs.writeFileSync(loginHtmlPath, content, 'utf8');
  console.log('✓ login.html 已更新，默认账号密码已删除');
  console.log('请刷新浏览器页面');
} else {
  console.log('✗ 未找到需要删除的默认账号密码');
}
