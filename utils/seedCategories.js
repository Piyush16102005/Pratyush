const Category = require('../models/Category');

/**
 * Automatically seeds default categories into the database if the collection is empty.
 */
const seedCategories = async () => {
  try {
    // Clean up any corrupt null-slug rows from failed insertMany attempts
    await Category.deleteMany({ slug: null });

    const count = await Category.countDocuments();
    if (count > 0) {
      return; // Already populated
    }

    const defaultCategories = [
      { name: 'Food', description: 'Prepared meals, gourmet ready-to-eat products.' },
      { name: 'Grocery', description: 'Atta, rice, dal, spices, sugar, cooking oil, etc.' },
      { name: 'Stationery', description: 'Notebooks, pens, paper, sticky notes, small office tools.' },
      { name: 'Electronics', description: 'USB cords, mobile adapters, earphones, cell batteries.' },
      { name: 'Bakery', description: 'Breads, cakes, fresh cookies, donuts, pastries.' },
      { name: 'Fruits & Vegetables', description: 'Farm-fresh green veggies, fruits, salad mixers.' },
      { name: 'Dairy', description: 'Milk, fresh curd, cheese slices, butter, paneer.' },
      { name: 'Beverages', description: 'Cold drinks, juices, soda, mineral water, tea, coffee.' },
      { name: 'Snacks', description: 'Namkeen, potato chips, biscuits, chocolates, candies.' },
      { name: 'Personal Care', description: 'Soaps, handwashes, shampoos, skin lotions, toothpaste.' },
      { name: 'Home Essentials', description: 'Dishwash liquid, floor cleaners, trash bags, tissues.' }
    ];

    // Loop and create each individually to guarantee slugs and hooks fire
    for (const cat of defaultCategories) {
      // Pre-compute slug just in case
      cat.slug = cat.name
        .toLowerCase()
        .replace(/[^\w ]+/g, '')
        .replace(/ +/g, '-');
      
      await Category.create(cat);
    }

    console.log('🌱 Database: Default categories seeded successfully!');
  } catch (error) {
    console.error('❌ Error seeding categories:', error);
  }
};

module.exports = seedCategories;
