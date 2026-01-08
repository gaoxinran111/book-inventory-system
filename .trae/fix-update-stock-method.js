const fs = require('fs');
const path = require('path');

const inControllerPath = path.join(__dirname, '..', 'backend', 'controllers', 'inController.js');
const outControllerPath = path.join(__dirname, '..', 'backend', 'controllers', 'outController.js');

console.log('修复入库控制器...\n');

let inControllerContent = fs.readFileSync(inControllerPath, 'utf8');

const inOldCode = `    if (book.stock >= 1) {
      return res.status(400).json({ message: '该书库存已满，无法入库' });
    }
    
    Book.update(book_id, { stock: 1 }, (updateErr, changes) => {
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
    });`;

if (inControllerContent.includes(inOldCode)) {
  inControllerContent = inControllerContent.replace(inOldCode, inNewCode);
  fs.writeFileSync(inControllerPath, inControllerContent, 'utf8');
  console.log('✓ inController.js 修改成功');
  console.log('  使用 updateStock 方法');
} else {
  console.log('✗ inController.js 未找到需要修改的代码');
}

console.log('\n修复出库控制器...\n');

let outControllerContent = fs.readFileSync(outControllerPath, 'utf8');

const outOldCode = `    if (book.stock <= 0) {
      return res.status(400).json({ message: '该书库存不足，无法出库' });
    }
    
    Book.update(book_id, { stock: 0 }, (updateErr, changes) => {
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

if (outControllerContent.includes(outOldCode)) {
  outControllerContent = outControllerContent.replace(outOldCode, outNewCode);
  fs.writeFileSync(outControllerPath, outControllerContent, 'utf8');
  console.log('✓ outController.js 修改成功');
  console.log('  使用 updateStock 方法');
} else {
  console.log('✗ outController.js 未找到需要修改的代码');
}

console.log('\n修复完成！');
