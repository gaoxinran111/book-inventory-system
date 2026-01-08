const fs = require('fs');
const path = require('path');

const outControllerPath = path.join(__dirname, '..', 'backend', 'controllers', 'outController.js');

console.log('修复出库控制器...\n');

let outControllerContent = fs.readFileSync(outControllerPath, 'utf8');

const outOldCode = `    if (book.stock <= 0) {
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
    });`;

const outNewCode = `    if (book.stock <= 0) {
      return res.status(400).json({ message: '该书库存不足，无法出库' });
    }
    
    const updatedBookData = {
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      category: book.category,
      price: book.price,
      certificate_completed: book.certificate_completed,
      production_completed: book.production_completed,
      download_link: book.download_link,
      stock: 0
    };
    
    Book.update(book_id, updatedBookData, (updateErr, changes) => {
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
    });`;

if (outControllerContent.includes(outOldCode)) {
  outControllerContent = outControllerContent.replace(outOldCode, outNewCode);
  fs.writeFileSync(outControllerPath, outControllerContent, 'utf8');
  console.log('✓ outController.js 修改成功');
  console.log('  使用完整书本数据更新库存');
} else {
  console.log('✗ outController.js 未找到需要修改的代码');
}

console.log('\n修复完成！');
