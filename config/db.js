const mongoose = require('mongoose');
const seedCategories = require('../utils/seedCategories');
const seedUsers = require('../utils/seedUsers');
const seedProducts = require('../utils/seedProducts');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pratyush');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
    // Seed default categories, default role users, and mock inventory
    await seedCategories();
    await seedUsers();
    await seedProducts();
  } catch (error) {
    console.error(`Database Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
