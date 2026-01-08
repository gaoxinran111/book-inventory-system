const bcrypt = require('bcryptjs');
const db = require('../backend/config/db');

const createAdmin = async () => {
  try {
    const username = 'admin';
    const password = 'admin';
    const role = 'admin';
    
    const hashedPassword = await bcrypt.hash(password, 10);
    
    db.run(
      'INSERT OR REPLACE INTO users (username, password, role) VALUES (?, ?, ?)',
      [username, hashedPassword, role],
      function(err) {
        if (err) {
          console.error('Error creating admin user:', err);
          process.exit(1);
        }
        
        console.log('Admin user created/replaced successfully!');
        console.log('Username: admin');
        console.log('Password: admin');
        console.log('Role: admin');
        process.exit(0);
      }
    );
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

createAdmin();