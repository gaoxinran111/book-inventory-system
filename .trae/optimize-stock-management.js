const fs = require('fs');
const path = require('path');

// 优化库存管理逻辑，确保每本书库存只能为1
console.log('=== 优化库存管理逻辑 ===\n');

// 1. 修改 InRecord.js 模型
const inRecordPath = path.join(__dirname, '..', 'backend', 'models', 'InRecord.js');
console.log('修改 InRecord.js 模型...');

let inRecordContent = fs.readFileSync(inRecordPath, 'utf8');

const inRecordOldCode = `class InRecord {
  static create(book_id, quantity, supplier, callback) {
    db.run(
      'INSERT INTO in_records (book_id, quantity, supplier) VALUES (?, ?, ?)',
      [book_id, quantity, supplier],
      function(err) {
        if (err) return callback(err);
        
        Book.updateStock(book_id, quantity, (err) => {
          if (err) return callback(err);
          callback(null, this.lastID);
        });
      }
    );
  }`;

const inRecordNewCode = `class InRecord {
  static create(book_id, quantity, supplier, callback) {
    Book.findById(book_id, (err, book) => {
      if (err) return callback(err);
      if (!book) return callback(new Error('Book not found'));
      if (book.stock >= 1) return callback(new Error('Insufficient stock capacity'));
      
      db.run(
        'INSERT INTO in_records (book_id, quantity, supplier) VALUES (?, ?, ?)',
        [book_id, quantity, supplier],
        function(err) {
          if (err) return callback(err);
          
          Book.updateStock(book_id, 1, (err) => {
            if (err) return callback(err);
            callback(null, this.lastID);
          });
        }
      );
    });
  }`;

if (inRecordContent.includes(inRecordOldCode)) {
  inRecordContent = inRecordContent.replace(inRecordOldCode, inRecordNewCode);
  fs.writeFileSync(inRecordPath, inRecordContent, 'utf8');
  console.log('✓ InRecord.js 修改成功');
} else {
  console.log('✗ InRecord.js 未找到需要修改的代码');
}

// 2. 修改 OutRecord.js 模型
const outRecordPath = path.join(__dirname, '..', 'backend', 'models', 'OutRecord.js');
console.log('\n修改 OutRecord.js 模型...');

let outRecordContent = fs.readFileSync(outRecordPath, 'utf8');

const outRecordOldCode = `  static create(book_id, quantity, recipient, callback) {
    Book.findById(book_id, (err, book) => {
      if (err) return callback(err);
      if (!book) return callback(new Error('Book not found'));
      if (book.stock < quantity) return callback(new Error('Insufficient stock'));
      
      db.run(
        'INSERT INTO out_records (book_id, quantity, recipient) VALUES (?, ?, ?)',
        [book_id, quantity, recipient],
        function(err) {
          if (err) return callback(err);
          
          Book.updateStock(book_id, -quantity, (err) => {
            if (err) return callback(err);
            callback(null, this.lastID);
          });
        }
      );
    });
  }`;

const outRecordNewCode = `  static create(book_id, quantity, recipient, callback) {
    Book.findById(book_id, (err, book) => {
      if (err) return callback(err);
      if (!book) return callback(new Error('Book not found'));
      if (book.stock <= 0) return callback(new Error('Insufficient stock'));
      
      db.run(
        'INSERT INTO out_records (book_id, quantity, recipient) VALUES (?, ?, ?)',
        [book_id, quantity, recipient],
        function(err) {
          if (err) return callback(err);
          
          Book.updateStock(book_id, -1, (err) => {
            if (err) return callback(err);
            callback(null, this.lastID);
          });
        }
      );
    });
  }`;

if (outRecordContent.includes(outRecordOldCode)) {
  outRecordContent = outRecordContent.replace(outRecordOldCode, outRecordNewCode);
  fs.writeFileSync(outRecordPath, outRecordContent, 'utf8');
  console.log('✓ OutRecord.js 修改成功');
} else {
  console.log('✗ OutRecord.js 未找到需要修改的代码');
}

// 3. 修改 Book.js 模型的 updateStock 方法
const bookPath = path.join(__dirname, '..', 'backend', 'models', 'Book.js');
console.log('\n修改 Book.js 模型...');

let bookContent = fs.readFileSync(bookPath, 'utf8');

const updateStockOldCode = `  // 更新库存
  static updateStock(id, quantity, callback) {
    db.run(
      'UPDATE books SET stock = stock + ? WHERE id = ?',
      [quantity, id],
      function(err) {
        if (err) return callback(err);
        callback(null, this.changes);
      }
    );
  }`;

const updateStockNewCode = `  // 更新库存 - 确保库存只能为0或1
  static updateStock(id, quantity, callback) {
    db.get(
      'SELECT stock FROM books WHERE id = ?',
      [id],
      (err, book) => {
        if (err) return callback(err);
        if (!book) return callback(new Error('Book not found'));
        
        let newStock = book.stock + quantity;
        newStock = Math.max(0, Math.min(1, newStock));
        
        db.run(
          'UPDATE books SET stock = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
          [newStock, id],
          function(err) {
            if (err) return callback(err);
            callback(null, this.changes);
          }
        );
      }
    );
  }`;

if (bookContent.includes(updateStockOldCode)) {
  bookContent = bookContent.replace(updateStockOldCode, updateStockNewCode);
  fs.writeFileSync(bookPath, bookContent, 'utf8');
  console.log('✓ Book.js updateStock 方法修改成功');
} else {
  console.log('✗ Book.js updateStock 方法未找到需要修改的代码');
}

// 4. 修改 Book.js 模型的 create 和 update 方法
const createMethodOld = `  // 创建书本
  static create(bookData, callback) {
    const { title, author, isbn, category, price, certificate_completed, production_completed, download_link, stock } = bookData;
    db.run(
      \`INSERT INTO books (title, author, isbn, category, price, certificate_completed, production_completed, download_link, stock) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)\`,
      [title, author, isbn, category, price, certificate_completed || 0, production_completed || 0, download_link, stock || 0],
      function(err) {
        if (err) return callback(err);
        callback(null, this.lastID);
      }
    );
  }`;

const createMethodNew = `  // 创建书本 - 确保库存只能为0或1
  static create(bookData, callback) {
    const { title, author, isbn, category, price, certificate_completed, production_completed, download_link, stock } = bookData;
    const normalizedStock = Math.max(0, Math.min(1, stock || 0));
    
    db.run(
      \`INSERT INTO books (title, author, isbn, category, price, certificate_completed, production_completed, download_link, stock) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)\`,
      [title, author, isbn, category, price, certificate_completed || 0, production_completed || 0, download_link, normalizedStock],
      function(err) {
        if (err) return callback(err);
        callback(null, this.lastID);
      }
    );
  }`;

if (bookContent.includes(createMethodOld)) {
  bookContent = bookContent.replace(createMethodOld, createMethodNew);
  fs.writeFileSync(bookPath, bookContent, 'utf8');
  console.log('✓ Book.js create 方法修改成功');
} else {
  console.log('✗ Book.js create 方法未找到需要修改的代码');
}

const updateMethodOld = `  // 更新书本
  static update(id, bookData, callback) {
    const { title, author, isbn, category, price, certificate_completed, production_completed, download_link, stock } = bookData;
    db.run(
      \`UPDATE books SET 
       title = ?, author = ?, isbn = ?, category = ?, price = ?, 
       certificate_completed = ?, production_completed = ?, download_link = ?, 
       stock = ?, updated_at = CURRENT_TIMESTAMP 
       WHERE id = ?\`,
      [title, author, isbn, category, price, certificate_completed, production_completed, download_link, stock, id],
      function(err) {
        if (err) return callback(err);
        callback(null, this.changes);
      }
    );
  }`;

const updateMethodNew = `  // 更新书本 - 确保库存只能为0或1
  static update(id, bookData, callback) {
    const { title, author, isbn, category, price, certificate_completed, production_completed, download_link, stock } = bookData;
    const normalizedStock = Math.max(0, Math.min(1, stock));
    
    db.run(
      \`UPDATE books SET 
       title = ?, author = ?, isbn = ?, category = ?, price = ?, 
       certificate_completed = ?, production_completed = ?, download_link = ?, 
       stock = ?, updated_at = CURRENT_TIMESTAMP 
       WHERE id = ?\`,
      [title, author, isbn, category, price, certificate_completed, production_completed, download_link, normalizedStock, id],
      function(err) {
        if (err) return callback(err);
        callback(null, this.changes);
      }
    );
  }`;

if (bookContent.includes(updateMethodOld)) {
  bookContent = bookContent.replace(updateMethodOld, updateMethodNew);
  fs.writeFileSync(bookPath, bookContent, 'utf8');
  console.log('✓ Book.js update 方法修改成功');
} else {
  console.log('✗ Book.js update 方法未找到需要修改的代码');
}

console.log('\n=== 库存管理逻辑优化完成 ===');
