# 书本出入库管理系统 - 部署指南

## 一、准备部署文件

1. **复制部署所需文件**
   - 进入目录 `d:\书本出入\111\.trae`
   - 将以下文件复制到项目根目录 `d:\书本出入\111`：
     - `vercel.json` - Vercel部署配置文件
     - `package.json` - 项目主配置文件

2. **确认文件结构**
   复制完成后，项目根目录应包含以下文件：
   ```
   d:\书本出入\111\
   ├── .gitignore
   ├── backend/
   ├── frontend/
   ├── package.json      # 新复制的文件
   ├── start.bat
   ├── start-quick.bat
   └── vercel.json       # 新复制的文件
   ```

## 二、在GitHub上创建仓库

1. 访问 [GitHub](https://github.com) 并登录您的账号
2. 点击页面右上角的 "+" 图标，选择 "New repository"
3. 填写仓库信息：
   - 仓库名称：输入 `book-inventory-system`
   - 仓库类型：选择 "Public" 或 "Private"
   - 不要勾选任何初始化选项（README、.gitignore、License）
4. 点击 "Create repository"
5. 在仓库创建成功页面，复制 "git remote add origin" 命令

## 三、关联本地仓库

打开命令提示符（cmd），执行以下命令：

```bash
d:  # 切换到D盘
cd d:\书本出入\111  # 进入项目目录
set PATH=%PATH%;C:\Program Files\Git\bin  # 添加Git到环境变量

# 粘贴您从GitHub复制的命令，类似：
git remote add origin https://github.com/您的用户名/book-inventory-system.git

# 推送代码到GitHub
git push -u origin master
```

## 四、部署到Vercel

1. 访问 [Vercel](https://vercel.com) 并登录（使用GitHub账号）
2. 点击 "Add New Project"
3. 选择您刚刚创建的GitHub仓库 `book-inventory-system`
4. 点击 "Import"
5. 保持默认设置，点击 "Deploy"
6. 等待部署完成，获取访问URL

## 五、本地运行

如果您想在本地运行项目，执行以下命令：

```bash
cd d:\书本出入\111\backend
npm install  # 安装依赖
node app.js  # 启动服务器
```

然后在浏览器中访问 `http://localhost:3000`

## 六、功能说明

- ✅ 登录注册功能
- ✅ 书本管理（增删改查）
- ✅ 入库出库管理
- ✅ 库存管理
- ✅ 操作日志记录
- ✅ 分页功能
- ✅ 低库存预警
- ✅ 每本书库存限制为1

## 七、默认管理员账号

- 用户名：admin
- 密码：admin123

请在首次登录后修改密码！
