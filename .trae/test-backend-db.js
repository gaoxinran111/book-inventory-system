const db = require('./config/db');

console.log('Checking database tables...');

db.all("SELECT name FROM sqlite_master WHERE type='table'", (err, tables) => {
  if (err) {
    console.error('Error:', err);
  } else {
    console.log('Tables:', tables);
  }
  
  db.close();
});