const bcrypt = require('bcryptjs');
const db = require('../backend/config/db');

bcrypt.hash('admin', 10, (err, hash) => {
  if (err) {
    console.error('Error generating hash:', err);
    process.exit(1);
  }
  
  console.log('Generated hash:', hash);
  
  db.run(
    'UPDATE users SET password = ? WHERE username = ?',
    [hash, 'admin'],
    function(err) {
      if (err) {
        console.error('Error updating password:', err);
        process.exit(1);
      }
      
      console.log('Password updated successfully!');
      console.log('Username: admin');
      console.log('Password: admin');
      
      bcrypt.compare('admin', hash, (err, isMatch) => {
        if (err) {
          console.error('Error comparing password:', err);
        } else {
          console.log('Password verification:', isMatch ? 'SUCCESS' : 'FAILED');
        }
        process.exit(0);
      });
    }
  );
});