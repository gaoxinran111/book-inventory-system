const fs = require('fs');
const path = require('path');

const inControllerPath = path.join(__dirname, '..', 'backend', 'controllers', 'inController.js');
const outControllerPath = path.join(__dirname, '..', 'backend', 'controllers', 'outController.js');

console.log('恢复入库控制器到上一版本...\n');

let inControllerContent = fs.readFileSync(inControllerPath, 'utf8');

const inOldCode = `    if (book.stock >= 1) {
      return res.status(400).json({ message: '该书库存已满，无法入库' });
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
      stock: 1
    };
    
    Book.update(book_id, updatedBookData, (updateErr, changes) => {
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
    });`;

const inNewCode = `    if (book.stock >= 1) {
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
    });`;

if (inControllerContent.includes(inOldCode)) {
  inControllerContent = inControllerContent.replace(inOldCode, inNewCode);
  fs.writeFileSync(inControllerPath, inControllerContent, 'utf8');
  console.log('✓ inController.js 恢复成功');
  console.log('  移除控制器层的库存更新逻辑');
} else {
  console.log('✗ inController.js 未找到需要恢复的代码');
}

console.log('\n恢复出库控制器到上一版本...\n');

let outControllerContent = fs.readFileSync(outControllerPath, 'utf8');

const outOldCode = `    if (book.stock <= 0) {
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

const outNewCode = `    if (book.stock <= 0) {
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
    });`;

if (outControllerContent.includes(outOldCode)) {
  outControllerContent = outControllerContent.replace(outOldCode, outNewCode);
  fs.writeFileSync(outControllerPath, outControllerContent, 'utf8');
  console.log('✓ outController.js 恢复成功');
  console.log('  移除控制器层的库存更新逻辑');
} else {
  console.log('✗ outController.js 未找到需要恢复的代码');
}

console.log('\n恢复完成！');
