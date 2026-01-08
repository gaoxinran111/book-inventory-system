const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, '../backend/database.db');
const db = new sqlite3.Database(dbPath);

console.log('Checking database tables...');

db.all("SELECT name FROM sqlite_master WHERE type='table'", (err, tables) => {
  if (err) {
    console.error('Error:', err);
  } else {
    console.log('Tables in database:', tables);
    if (tables.length === 0) {
      console.log('No tables found. Database may need to be initialized.');
    }
  }
  
  db.close();
});