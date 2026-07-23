const User = require('../models/User');

/**
 * Seeds test accounts for each role if User collection is empty.
 */
const seedUsers = async () => {
  try {
    const count = await User.countDocuments();
    if (count > 0) {
      return; // Already populated
    }

    const testUsers = [
      {
        name: 'Pratyush Admin',
        email: 'admin@pratyush.com',
        password: 'adminpassword123', // Hashed by User schema pre-save hook
        role: 'admin',
        isVerified: true,
        phoneNumber: '9999999999'
      },
      {
        name: 'Merchant Store',
        email: 'seller@pratyush.com',
        password: 'sellerpassword123',
        role: 'seller',
        isVerified: true,
        phoneNumber: '8888888888'
      },
      {
        name: 'Delivery Rider',
        email: 'delivery@pratyush.com',
        password: 'riderpassword123',
        role: 'delivery',
        isVerified: true,
        phoneNumber: '7777777777'
      },
      {
        name: 'Loyal Customer',
        email: 'customer@pratyush.com',
        password: 'customerpassword123',
        role: 'customer',
        isVerified: true,
        phoneNumber: '6666666666'
      }
    ];

    // Individual creates to trigger password-hashing hooks
    for (const usr of testUsers) {
      await User.create(usr);
    }

    console.log('🌱 Database: Default role test accounts seeded successfully!');
    console.log('   - Admin    : admin@pratyush.com / adminpassword123');
    console.log('   - Seller   : seller@pratyush.com / sellerpassword123');
    console.log('   - Delivery : delivery@pratyush.com / riderpassword123');
    console.log('   - Customer : customer@pratyush.com / customerpassword123');
  } catch (error) {
    console.error('❌ Error seeding users:', error.message);
  }
};

module.exports = seedUsers;
