const fs = require('fs');
const path = require('path');

// 修改前端页面，支持操作日志分页显示
const indexPath = path.join(__dirname, '..', 'frontend', 'index.html');

console.log('修改前端页面，支持操作日志分页显示...\n');

let indexContent = fs.readFileSync(indexPath, 'utf8');

// 1. 修改操作日志的HTML结构，添加分页控件
const logsContainerOld = `<div id="operation-logs">
                    <p>加载中...</p>
                </div>`;

const logsContainerNew = `<div id="operation-logs">
                    <p>加载中...</p>
                </div>
                <!-- 分页控件 -->
                <div class="pagination-container" id="logs-pagination">
                    <div class="pagination-info">
                        <span id="current-page-info">第 1 页，共 0 页</span>
                    </div>
                    <div class="pagination-controls">
                        <button id="prev-page" class="btn btn-secondary" disabled>
                            上一页
                        </button>
                        <div class="page-numbers" id="page-numbers">
                            <!-- 页码按钮将动态生成 -->
                        </div>
                        <button id="next-page" class="btn btn-secondary" disabled>
                            下一页
                        </button>
                    </div>
                    <div class="pagination-limit">
                        <label for="limit-select">每页显示:</label>
                        <select id="limit-select" class="form-control">
                            <option value="5">5条</option>
                            <option value="10" selected>10条</option>
                            <option value="20">20条</option>
                            <option value="50">50条</option>
                        </select>
                    </div>
                </div>`;

if (indexContent.includes(logsContainerOld)) {
  indexContent = indexContent.replace(logsContainerOld, logsContainerNew);
  console.log('✓ 操作日志HTML结构修改成功，添加了分页控件');
} else {
  console.log('✗ 操作日志HTML结构未找到需要修改的代码');
}

// 2. 修改操作日志的JavaScript代码，支持分页
const logsJsOld = `            // 获取操作日志
            Api.get('/operation-logs?limit=10')
                .then(logs => {
                    const logsContainer = document.getElementById('operation-logs');
                    
                    if (logs.length === 0) {
                        logsContainer.innerHTML = '<p>暂无操作日志</p>';
                    } else {
                        let html = '<table>';
                        html += '<tr><th>时间</th><th>用户</th><th>操作</th><th>资源</th><th>详情</th></tr>';
                        
                        logs.forEach(log => {
                            const actionText = {
                                'CREATE': '添加',
                                'UPDATE': '更新',
                                'DELETE': '删除',
                                'IN': '入库',
                                'OUT': '出库'
                            }[log.action] || log.action;
                            
                            const resourceText = {
                                'book': '书本',
                                'stock': '库存'
                            }[log.resource_type] || log.resource_type;
                            
                            let details = log.details || '-';
                            
                            if (details.startsWith('{') && details.endsWith('}')) {
                                try {
                                    const data = JSON.parse(details);
                                    
                                    if (data.book_title) {
                                        details = `书名：${data.book_title || '无'}，作者：${data.book_author || '无'}，数量：${data.quantity || '无'}`;
                                        
                                        if (data.supplier) {
                                            details += `，供应商：${data.supplier}`;
                                        }
                                        
                                        if (data.recipient) {
                                            details += `，接收人：${data.recipient}`;
                                        }
                                    } else {
                                        details = `书名：${data.title || '无'}，作者：${data.author || '无'}，ISBN：${data.isbn || '无'}，出版社：${data.publisher || '无'}，出版日期：${data.publish_date || '无'}，价格：${data.price || '无'}，库存：${data.stock || '无'}`;
                                    }
                                } catch (e) {
                                    details = log.details || '-';
                                }
                            }
                            
                            html += `<tr>`;
                            html += `<td>${new Date(log.created_at).toLocaleString('zh-CN')}</td>`;
                            html += `<td>${log.username}</td>`;
                            html += `<td>${actionText}</td>`;
                            html += `<td>${resourceText}</td>`;
                            html += `<td>${details}</td>`;
                            html += `</tr>`;
                        });
                        
                        html += '</table>';
                        logsContainer.innerHTML = html;
                    }
                })
                .catch(error => {
                    console.error('Failed to get operation logs:', error);
                    document.getElementById('operation-logs').innerHTML = '<p>加载失败</p>';
                });`;

const logsJsNew = `            // 操作日志分页变量
            let currentPage = 1;
            let currentLimit = 10;
            let totalPages = 0;
            
            // 获取操作日志
            function loadLogs(page = 1, limit = 10) {
                currentPage = page;
                currentLimit = limit;
                
                Api.get(`/operation-logs?page=${page}&limit=${limit}`)
                    .then(response => {
                        const logs = response.logs;
                        const pagination = response.pagination;
                        
                        const logsContainer = document.getElementById('operation-logs');
                        
                        if (logs.length === 0) {
                            logsContainer.innerHTML = '<p>暂无操作日志</p>';
                        } else {
                            let html = '<table>';
                            html += '<tr><th>时间</th><th>用户</th><th>操作</th><th>资源</th><th>详情</th></tr>';
                            
                            logs.forEach(log => {
                                const actionText = {
                                    'CREATE': '添加',
                                    'UPDATE': '更新',
                                    'DELETE': '删除',
                                    'IN': '入库',
                                    'OUT': '出库'
                                }[log.action] || log.action;
                                
                                const resourceText = {
                                    'book': '书本',
                                    'stock': '库存'
                                }[log.resource_type] || log.resource_type;
                                
                                let details = log.details || '-';
                                
                                if (details.startsWith('{') && details.endsWith('}')) {
                                    try {
                                        const data = JSON.parse(details);
                                        
                                        if (data.book_title) {
                                            details = `书名：${data.book_title || '无'}，作者：${data.book_author || '无'}，数量：${data.quantity || '无'}`;
                                            
                                            if (data.supplier) {
                                                details += `，供应商：${data.supplier}`;
                                            }
                                            
                                            if (data.recipient) {
                                                details += `，接收人：${data.recipient}`;
                                            }
                                        } else {
                                            details = `书名：${data.title || '无'}，作者：${data.author || '无'}，ISBN：${data.isbn || '无'}，出版社：${data.publisher || '无'}，出版日期：${data.publish_date || '无'}，价格：${data.price || '无'}，库存：${data.stock || '无'}`;
                                        }
                                    } catch (e) {
                                        details = log.details || '-';
                                    }
                                }
                                
                                html += `<tr>`;
                                html += `<td>${new Date(log.created_at).toLocaleString('zh-CN')}</td>`;
                                html += `<td>${log.username}</td>`;
                                html += `<td>${actionText}</td>`;
                                html += `<td>${resourceText}</td>`;
                                html += `<td>${details}</td>`;
                                html += `</tr>`;
                            });
                            
                            html += '</table>';
                            logsContainer.innerHTML = html;
                        }
                        
                        // 更新分页信息
                        totalPages = pagination.totalPages;
                        updatePagination();
                    })
                    .catch(error => {
                        console.error('Failed to get operation logs:', error);
                        document.getElementById('operation-logs').innerHTML = '<p>加载失败</p>';
                    });
            }
            
            // 更新分页控件
            function updatePagination() {
                // 更新页码信息
                const pageInfo = document.getElementById('current-page-info');
                pageInfo.textContent = `第 ${currentPage} 页，共 ${totalPages} 页`;
                
                // 更新上一页/下一页按钮状态
                const prevBtn = document.getElementById('prev-page');
                const nextBtn = document.getElementById('next-page');
                
                prevBtn.disabled = currentPage === 1;
                nextBtn.disabled = currentPage === totalPages;
                
                // 生成页码按钮
                const pageNumbersContainer = document.getElementById('page-numbers');
                pageNumbersContainer.innerHTML = '';
                
                for (let i = 1; i <= totalPages; i++) {
                    const pageBtn = document.createElement('button');
                    pageBtn.className = `btn ${i === currentPage ? 'btn-primary' : 'btn-secondary'} page-btn`;
                    pageBtn.textContent = i;
                    pageBtn.dataset.page = i;
                    
                    pageBtn.addEventListener('click', () => {
                        loadLogs(i, currentLimit);
                    });
                    
                    pageNumbersContainer.appendChild(pageBtn);
                }
            }
            
            // 初始化分页控件事件
            function initPagination() {
                // 上一页按钮
                document.getElementById('prev-page').addEventListener('click', () => {
                    if (currentPage > 1) {
                        loadLogs(currentPage - 1, currentLimit);
                    }
                });
                
                // 下一页按钮
                document.getElementById('next-page').addEventListener('click', () => {
                    if (currentPage < totalPages) {
                        loadLogs(currentPage + 1, currentLimit);
                    }
                });
                
                // 每页条数选择
                document.getElementById('limit-select').addEventListener('change', (e) => {
                    const newLimit = parseInt(e.target.value);
                    loadLogs(1, newLimit);
                });
            }
            
            // 首次加载日志
            loadLogs(currentPage, currentLimit);
            initPagination();`;

if (indexContent.includes(logsJsOld)) {
  indexContent = indexContent.replace(logsJsOld, logsJsNew);
  console.log('✓ 操作日志JavaScript代码修改成功，添加了分页支持');
} else {
  console.log('✗ 操作日志JavaScript代码未找到需要修改的代码');
}

// 3. 添加分页CSS样式
const cssPath = path.join(__dirname, '..', 'frontend', 'css', 'style.css');
console.log('\n添加分页CSS样式...');

let cssContent = fs.readFileSync(cssPath, 'utf8');

const paginationCss = `/* 分页样式 */
.pagination-container {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 20px;
    padding: 15px;
    background-color: #f5f5f5;
    border-radius: 5px;
}

.pagination-info {
    font-size: 14px;
    color: #666;
}

.pagination-controls {
    display: flex;
    align-items: center;
    gap: 10px;
}

.pagination-limit {
    display: flex;
    align-items: center;
    gap: 10px;
}

.page-numbers {
    display: flex;
    gap: 5px;
}

.page-btn {
    padding: 5px 12px;
    font-size: 14px;
    cursor: pointer;
    border: none;
    border-radius: 3px;
    background-color: #6c757d;
    color: white;
    transition: background-color 0.2s;
}

.page-btn:hover {
    background-color: #5a6268;
}

.page-btn.btn-primary {
    background-color: #007bff;
}

.page-btn.btn-primary:hover {
    background-color: #0056b3;
}

.form-control {
    padding: 5px 10px;
    border: 1px solid #ddd;
    border-radius: 3px;
    font-size: 14px;
}`;

if (!cssContent.includes('.pagination-container')) {
  cssContent += '\n\n' + paginationCss;
  fs.writeFileSync(cssPath, cssContent, 'utf8');
  console.log('✓ 分页CSS样式添加成功');
} else {
  console.log('✗ 分页CSS样式已存在');
}

// 保存修改后的HTML文件
fs.writeFileSync(indexPath, indexContent, 'utf8');
console.log('\n✓ 前端页面修改完成，支持操作日志分页显示');

console.log('\n=== 操作日志分页功能前端修改完成 ===');
