const fs = require('fs');

const sourceFile = 'd:\\书本出入\\111\\backend\\controllers\\outController.js';
const targetFile = 'd:\\书本出入\\111\\backend\\controllers\\outController.js';

fs.readFile(sourceFile, 'utf8', (err, data) => {
    if (err) {
        console.error('读取文件失败:', err);
        return;
    }

    const oldCode = `    if (book.stock <= 0) {
      return res.status(400).json({ message: '该书库存不足，无法出库' });
    }
    
    Book.update(book_id, { stock: 0 }, (updateErr, changes) => {
      if (updateErr) {
        return res.status(500).json({ message: 'Failed to update book stock', error: updateErr.message });
      }`;

    const newCode = `    if (book.stock <= 0) {
      return res.status(400).json({ message: '该书库存不足，无法出库' });
    }
    
    Book.updateStock(book_id, -1, (updateErr, changes) => {
      if (updateErr) {
        return res.status(500).json({ message: 'Failed to update book stock', error: updateErr.message });
      }`;

    const modifiedData = data.replace(oldCode, newCode);

    fs.writeFile(targetFile, modifiedData, 'utf8', (err) => {
        if (err) {
            console.error('写入文件失败:', err);
            return;
        }
        console.log('✓ outController.js 修改成功');
        console.log('  使用 updateStock 方法更新库存');
    });
});
