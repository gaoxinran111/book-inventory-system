@echo off

REM 书本出入库管理系统启动脚本

set "BACKEND_DIR=%~dp0backend"

echo =========================
echo 书本出入库管理系统启动器
echo =========================
echo.

REM 检查Node.js是否安装
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo 错误：未检测到Node.js环境，请先安装Node.js
    echo 下载地址：https://nodejs.org/
    pause
    exit /b 1
)

echo 检测到Node.js环境，版本：
node --version
echo.

REM 切换到后端目录
cd /d "%BACKEND_DIR%"

echo 正在安装依赖...
echo.
npm install

if %errorlevel% neq 0 (
    echo 错误：依赖安装失败，请检查网络连接或Node.js配置
    pause
    exit /b 1
)

echo.
echo 依赖安装成功！
echo.
echo 正在启动服务器...
echo.
echo 服务器启动后，在浏览器中访问：http://localhost:3000
echo 默认账号：
echo - 管理员：admin / admin
echo - 客户：customer / customer
echo.
echo 按 Ctrl + C 停止服务器
echo.

npm start

pause