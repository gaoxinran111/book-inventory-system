const bcrypt = require('bcryptjs');

bcrypt.hash('admin', 10, (err, hash) => {
  if (err) {
    console.error('Error:', err);
    process.exit(1);
  }
  
  console.log('Hash:', hash);
  
  bcrypt.compare('admin', hash, (err, isMatch) => {
    if (err) {
      console.error('Error:', err);
      process.exit(1);
    }
    
    console.log('Match:', isMatch);
    process.exit(0);
  });
});