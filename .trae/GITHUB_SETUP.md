# GitHub仓库设置指南

## 一、获取GitHub仓库URL

1. 在GitHub上创建仓库后，进入仓库页面
2. 点击页面右侧的绿色 "Code" 按钮
3. 在弹出的窗口中，复制 "HTTPS" 标签下的URL（类似：https://github.com/您的用户名/book-inventory-system.git）

## 二、添加远程仓库并推送代码

### 方法1：使用Git Bash（推荐）

1. 打开Git Bash（可以在开始菜单中搜索）
2. 执行以下命令：
   ```bash
   d:
   cd d:\书本出入\111
   git remote add origin https://github.com/您的用户名/book-inventory-system.git
   git push -u origin master
   ```

### 方法2：使用PowerShell

1. 打开PowerShell
2. 执行以下命令：
   ```powershell
   cd d:\书本出入\111
   & "C:\Program Files\Git\bin\git.exe" remote add origin https://github.com/您的用户名/book-inventory-system.git
   & "C:\Program Files\Git\bin\git.exe" push -u origin master
   ```

### 方法3：使用命令提示符（CMD）

1. 打开命令提示符
2. 执行以下命令：
   ```cmd
   d:
   cd d:\书本出入\111
   set PATH=%PATH%;C:\Program Files\Git\bin
   git remote add origin https://github.com/您的用户名/book-inventory-system.git
   git push -u origin master
   ```

## 三、常见问题解决

1. **Git命令无法识别**
   - 确保Git已正确安装
   - 检查Git安装路径是否正确（通常为 `C:\Program Files\Git`）
   - 在命令中使用完整路径：`"C:\Program Files\Git\bin\git.exe"`

2. **推送失败 - Permission denied**
   - 确保您有权限访问该GitHub仓库
   - 检查您的GitHub账号是否已登录
   - 尝试使用SSH连接或重新输入GitHub凭证

3. **推送失败 - Updates were rejected**
   - 如果GitHub仓库不是空的，先执行 `git pull origin master` 拉取最新代码
   - 解决冲突后再执行 `git push -u origin master`

## 四、后续操作

- 推送成功后，您可以在GitHub上查看您的代码
- 然后继续按照 `DEPLOY_GUIDE.md` 中的步骤部署到Vercel

如果您在操作过程中遇到任何问题，请随时告诉我！