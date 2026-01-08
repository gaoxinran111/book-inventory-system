const fs = require('fs');

const sourceFile = 'd:\\书本出入\\111\\backend\\controllers\\outController.js';
const targetFile = 'd:\\书本出入\\111\\backend\\controllers\\outController.js';

fs.readFile(sourceFile, 'utf8', (err, data) => {
    if (err) {
        console.error('读取文件失败:', err);
        return;
    }

    const oldCode = `// 创建出库记录
const createOutRecord = (req, res) => {
  const { book_id, quantity, recipient } = req.body;
  
  if (!book_id || !quantity || isNaN(quantity) || quantity <= 0) {
    return res.status(400).json({ message: 'Book ID and valid quantity are required' });
  }
  
  Book.findById(book_id, (err, book) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to get book', error: err.message });
    }
    
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    
    if (book.stock <= 0) {
      return res.status(400).json({ message: '该书库存不足，无法出库' });
    }
    
    Book.updateStock(book_id, -1, (updateErr, changes) => {
      if (updateErr) {
        return res.status(500).json({ message: 'Failed to update book stock', error: updateErr.message });
      }
      
      OutRecord.create(book_id, quantity, recipient, (err, recordId) => {
        if (err) {
          return res.status(500).json({ message: 'Failed to create out record', error: err.message });
        }
        
        const logDetails = {
          book_id: book_id,
          book_title: book.title,
          book_author: book.author,
          quantity: quantity,
          recipient: recipient || '无'
        };
        
        OperationLog.create(
          req.user.id,
          req.user.username,
          'OUT',
          'stock',
          recordId,
          JSON.stringify(logDetails),
          (logErr) => {
            if (logErr) {
              console.error('Failed to create operation log:', logErr);
            }
          }
        );
        
        res.status(201).json({ message: 'Out record created successfully', recordId });
      });
    });
  });
};`;

    const newCode = `// 创建出库记录
const createOutRecord = (req, res) => {
  const { book_id, quantity, recipient } = req.body;
  
  if (!book_id || !quantity || isNaN(quantity) || quantity <= 0) {
    return res.status(400).json({ message: 'Book ID and valid quantity are required' });
  }
  
  Book.findById(book_id, (err, book) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to get book', error: err.message });
    }
    
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    
    if (book.stock <= 0) {
      return res.status(400).json({ message: '该书库存不足，无法出库' });
    }
    
    OutRecord.create(book_id, quantity, recipient, (err, recordId) => {
      if (err) {
        return res.status(500).json({ message: 'Failed to create out record', error: err.message });
      }
      
      const logDetails = {
        book_id: book_id,
        book_title: book.title,
        book_author: book.author,
        quantity: quantity,
        recipient: recipient || '无'
      };
      
      OperationLog.create(
        req.user.id,
        req.user.username,
        'OUT',
        'stock',
        recordId,
        JSON.stringify(logDetails),
        (logErr) => {
          if (logErr) {
            console.error('Failed to create operation log:', logErr);
          }
        }
      );
      
      res.status(201).json({ message: 'Out record created successfully', recordId });
    });
  });
};`;

    const modifiedData = data.replace(oldCode, newCode);

    fs.writeFile(targetFile, modifiedData, 'utf8', (err) => {
        if (err) {
            console.error('写入文件失败:', err);
            return;
        }
        console.log('✓ outController.js 修改成功');
        console.log('  移除重复的库存更新逻辑');
    });
});
