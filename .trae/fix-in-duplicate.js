const fs = require('fs');

const sourceFile = 'd:\\书本出入\\111\\backend\\controllers\\inController.js';
const targetFile = 'd:\\书本出入\\111\\backend\\controllers\\inController.js';

fs.readFile(sourceFile, 'utf8', (err, data) => {
    if (err) {
        console.error('读取文件失败:', err);
        return;
    }

    const oldCode = `// 创建入库记录
const createInRecord = (req, res) => {
  const { book_id, quantity, supplier } = req.body;
  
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
    
    if (book.stock >= 1) {
      return res.status(400).json({ message: '该书库存已满，无法入库' });
    }
    
    Book.updateStock(book_id, 1, (updateErr, changes) => {
      if (updateErr) {
        return res.status(500).json({ message: 'Failed to update book stock', error: updateErr.message });
      }
      
      InRecord.create(book_id, quantity, supplier, (err, recordId) => {
        if (err) {
          return res.status(500).json({ message: 'Failed to create in record', error: err.message });
        }
        
        const logDetails = {
          book_id: book_id,
          book_title: book.title,
          book_author: book.author,
          quantity: quantity,
          supplier: supplier || '无'
        };
        
        OperationLog.create(
          req.user.id,
          req.user.username,
          'IN',
          'stock',
          recordId,
          JSON.stringify(logDetails),
          (logErr) => {
            if (logErr) {
              console.error('Failed to create operation log:', logErr);
            }
          }
        );
        
        res.status(201).json({ message: 'In record created successfully', recordId });
      });
    });
  });
};`;

    const newCode = `// 创建入库记录
const createInRecord = (req, res) => {
  const { book_id, quantity, supplier } = req.body;
  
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
    
    if (book.stock >= 1) {
      return res.status(400).json({ message: '该书库存已满，无法入库' });
    }
    
    InRecord.create(book_id, quantity, supplier, (err, recordId) => {
      if (err) {
        return res.status(500).json({ message: 'Failed to create in record', error: err.message });
      }
      
      const logDetails = {
        book_id: book_id,
        book_title: book.title,
        book_author: book.author,
        quantity: quantity,
        supplier: supplier || '无'
      };
      
      OperationLog.create(
        req.user.id,
        req.user.username,
        'IN',
        'stock',
        recordId,
        JSON.stringify(logDetails),
        (logErr) => {
          if (logErr) {
            console.error('Failed to create operation log:', logErr);
          }
        }
      );
      
      res.status(201).json({ message: 'In record created successfully', recordId });
    });
  });
};`;

    const modifiedData = data.replace(oldCode, newCode);

    fs.writeFile(targetFile, modifiedData, 'utf8', (err) => {
        if (err) {
            console.error('写入文件失败:', err);
            return;
        }
        console.log('✓ inController.js 修改成功');
        console.log('  移除重复的库存更新逻辑');
    });
});
