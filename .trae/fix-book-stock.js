const fs = require('fs');

const sourceFile = 'd:\\书本出入\\111\\backend\\controllers\\bookController.js';
const targetFile = 'd:\\书本出入\\111\\backend\\controllers\\bookController.js';

fs.readFile(sourceFile, 'utf8', (err, data) => {
    if (err) {
        console.error('读取文件失败:', err);
        return;
    }

    let modifiedData = data;

    modifiedData = modifiedData.replace(
        `const createBook = (req, res) => {
  const bookData = req.body;
  
  if (!bookData.title || !bookData.author) {
    return res.status(400).json({ message: 'Title and author are required' });
  }
  
  Book.create(bookData, (err, bookId) => {`,
        `const createBook = (req, res) => {
  const bookData = req.body;
  
  if (!bookData.title || !bookData.author) {
    return res.status(400).json({ message: 'Title and author are required' });
  }
  
  bookData.stock = 1;
  
  Book.create(bookData, (err, bookId) => {`
    );

    modifiedData = modifiedData.replace(
        `const updateBook = (req, res) => {
  const id = parseInt(req.params.id);
  const bookData = req.body;
  
  if (isNaN(id)) {
    return res.status(400).json({ message: 'Invalid book ID' });
  }
  
  if (!bookData.title || !bookData.author) {
    return res.status(400).json({ message: 'Title and author are required' });
  }
  
  Book.update(id, bookData, (err, changes) => {`,
        `const updateBook = (req, res) => {
  const id = parseInt(req.params.id);
  const bookData = req.body;
  
  if (isNaN(id)) {
    return res.status(400).json({ message: 'Invalid book ID' });
  }
  
  if (!bookData.title || !bookData.author) {
    return res.status(400).json({ message: 'Title and author are required' });
  }
  
  bookData.stock = 1;
  
  Book.update(id, bookData, (err, changes) => {`
    );

    fs.writeFile(targetFile, modifiedData, 'utf8', (err) => {
        if (err) {
            console.error('写入文件失败:', err);
            return;
        }
        console.log('✓ bookController.js 修改成功');
        console.log('  创建和更新书本时，库存将自动设置为1');
    });
});
