const fs = require('fs');

const sourceFile = 'd:\\书本出入\\111\\frontend\\index.html';
const targetFile = 'd:\\书本出入\\111\\frontend\\index.html';

fs.readFile(sourceFile, 'utf8', (err, data) => {
    if (err) {
        console.error('读取文件失败:', err);
        return;
    }

    const oldCode = `Api.get('/books')
                .then(books => {
                    document.getElementById('total-books').textContent = books.length;
                    const totalStock = books.reduce((sum, book) => sum + book.stock, 0);
                    document.getElementById('total-stock').textContent = totalStock;
                })`;

    const newCode = `Api.get('/books')
                .then(books => {
                    document.getElementById('total-books').textContent = books.length;
                    document.getElementById('total-stock').textContent = books.length;
                })`;

    const modifiedData = data.replace(oldCode, newCode);

    fs.writeFile(targetFile, modifiedData, 'utf8', (err) => {
        if (err) {
            console.error('写入文件失败:', err);
            return;
        }
        console.log('✓ 文件修改成功');
        console.log('  总库存现在显示书本管理中的书本数量');
    });
});
