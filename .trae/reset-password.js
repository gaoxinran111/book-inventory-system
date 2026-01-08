const bcrypt = require('bcryptjs');
const db = require('../backend/config/db');

const resetPassword = async () => {
  try {
    const newPassword = 'admin';
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    db.run(
      'UPDATE users SET password = ? WHERE username = ?',
      [hashedPassword, 'admin'],
      function(err) {
        if (err) {
          console.error('Error updating password:', err);
          process.exit(1);
        }
        
        console.log('Admin password reset successfully!');
        console.log('Username: admin');
        console.log('Password: admin');
        process.exit(0);
      }
    );
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

resetPassword();