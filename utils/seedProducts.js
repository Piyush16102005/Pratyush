const Product = require('../models/Product');
const Category = require('../models/Category');
const User = require('../models/User');

/**
 * Seeds initial store inventory items under the default merchant seller account.
 */
const seedProducts = async () => {
  try {
    // Seed default coupons
    const Coupon = require('../models/Coupon');
    const couponCount = await Coupon.countDocuments();
    if (couponCount === 0) {
      const defaultCoupons = [
        {
          code: 'FRESH50',
          discountType: 'percentage',
          discountValue: 50,
          minOrderValue: 100,
          maxDiscount: 200,
          expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // 1 year from now
        },
        {
          code: 'SAVE20',
          discountType: 'flat',
          discountValue: 20,
          minOrderValue: 50,
          expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
        },
        {
          code: 'WELCOME10',
          discountType: 'percentage',
          discountValue: 10,
          minOrderValue: 0,
          expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
        }
      ];
      await Coupon.insertMany(defaultCoupons);
      console.log('🌱 Database: Coupons seeded successfully!');
    }

    const count = await Product.countDocuments();
    if (count >= 100) {
      console.log('🌱 Database: Products already seeded with 100+ items.');
      return; // Already populated with enough products
    }

    // Drop existing to ensure fresh start with 100 products
    await Product.deleteMany({});

    const seller = await User.findOne({ email: 'seller@pratyush.com' });
    if (!seller) {
      console.error('❌ Cannot seed products: seller@pratyush.com not found');
      return;
    }

    // Find category references
    const categories = {};
    const categoryList = [
      'Food', 'Grocery', 'Stationery', 'Electronics', 'Bakery',
      'Fruits & Vegetables', 'Dairy', 'Beverages', 'Snacks',
      'Personal Care', 'Home Essentials'
    ];

    for (const catName of categoryList) {
      const cat = await Category.findOne({ name: catName });
      categories[catName] = cat ? cat._id : null;
    }

    const defaultProducts = [
      // --- Grocery (10 products) ---
      {
        name: 'Aashirvaad Shudh Chakki Atta',
        description: 'Made from premium quality wheat grains. Traditional stone-ground chakki process preserves natural dietary fibers and nutrients.',
        price: 290,
        discountPrice: 260,
        category: categories['Grocery'],
        seller: seller._id,
        stock: 50,
        unit: '5 kg',
        image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500'
      },
      {
        name: 'Fortune Soya Health Oil',
        description: 'Refined Soyabean oil rich in Omega 3 and vitamins A & D, ideal for daily home cooking.',
        price: 180,
        discountPrice: 155,
        category: categories['Grocery'],
        seller: seller._id,
        stock: 80,
        unit: '1 L',
        image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500'
      },
      {
        name: 'Tata Salt Lite',
        description: '15% low sodium iodized salt designed to help manage active blood pressure levels.',
        price: 28,
        discountPrice: 26,
        category: categories['Grocery'],
        seller: seller._id,
        stock: 150,
        unit: '1 kg',
        image: 'https://images.unsplash.com/photo-1549474843-ed53a68f6cae?w=500'
      },
      {
        name: 'India Gate Basmati Rice Premium',
        description: 'Aged long-grain basmati rice with exotic aroma and sweet taste, perfect for festive biryanis.',
        price: 120,
        discountPrice: 105,
        category: categories['Grocery'],
        seller: seller._id,
        stock: 60,
        unit: '1 kg',
        image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500'
      },
      {
        name: 'Tata Sampann Toor Dal',
        description: 'Unpolished split pigeon peas, rich in protein, dietary fiber and organic essential nutrients.',
        price: 175,
        discountPrice: 160,
        category: categories['Grocery'],
        seller: seller._id,
        stock: 90,
        unit: '1 kg',
        image: 'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?w=500'
      },
      {
        name: 'Everest Garam Masala Powder',
        description: 'Select blend of aromatic spices roasted and ground to add warmth and richness to curries.',
        price: 85,
        discountPrice: 78,
        category: categories['Grocery'],
        seller: seller._id,
        stock: 120,
        unit: '100 g',
        image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=500'
      },
      {
        name: 'Fortune Kachi Ghani Mustard Oil',
        description: 'Pure cold-pressed mustard oil with a strong aroma and high pungent point, perfect for pickles.',
        price: 195,
        discountPrice: 172,
        category: categories['Grocery'],
        seller: seller._id,
        stock: 75,
        unit: '1 L',
        image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500'
      },
      {
        name: 'Madhur Pure Sugar',
        description: 'Sulfur-free, clean, white sugar crystals for sweetening teas, coffees, and delicious desserts.',
        price: 60,
        discountPrice: 54,
        category: categories['Grocery'],
        seller: seller._id,
        stock: 110,
        unit: '1 kg',
        image: 'https://images.unsplash.com/photo-1581798459219-318e76aecc7b?w=500'
      },
      {
        name: 'Catch Turmeric Powder',
        description: 'Pure and clean ground turmeric with natural curcumin content for immunity and vibrant curry color.',
        price: 45,
        discountPrice: 38,
        category: categories['Grocery'],
        seller: seller._id,
        stock: 130,
        unit: '200 g',
        image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=500'
      },
      {
        name: 'Daawat Devaaya Basmati Rice',
        description: 'Fluffy daily-consumption basmati rice, clean and processed carefully at standard milling facilities.',
        price: 450,
        discountPrice: 399,
        category: categories['Grocery'],
        seller: seller._id,
        stock: 40,
        unit: '5 kg',
        image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500'
      },

      // --- Fruits & Vegetables (10 products) ---
      {
        name: 'Organic Cavendish Bananas',
        description: 'Naturally sweet and rich in potassium and vitamins. Freshly picked from select local organic orchards.',
        price: 60,
        discountPrice: 48,
        category: categories['Fruits & Vegetables'],
        seller: seller._id,
        stock: 120,
        unit: '1 dozen',
        image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=500'
      },
      {
        name: 'Fresh Farm Potatoes',
        description: 'Earth-fresh regular potatoes, versatile for roasting, boiling, or making homemade crispy chips.',
        price: 40,
        discountPrice: 28,
        category: categories['Fruits & Vegetables'],
        seller: seller._id,
        stock: 250,
        unit: '1 kg',
        image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=500'
      },
      {
        name: 'Fresh Pink Onions',
        description: 'Crisp, spicy, and slightly sweet onions, perfect for basic curry bases and fresh summer salads.',
        price: 55,
        discountPrice: 42,
        category: categories['Fruits & Vegetables'],
        seller: seller._id,
        stock: 200,
        unit: '1 kg',
        image: 'https://images.unsplash.com/photo-1508747703725-719ae257c26a?w=500'
      },
      {
        name: 'Hybrid Tomatoes',
        description: 'Firm, juicy, deep-red hybrid tomatoes ideal for tangy sauces, soups, and daily vegetable preps.',
        price: 50,
        discountPrice: 35,
        category: categories['Fruits & Vegetables'],
        seller: seller._id,
        stock: 180,
        unit: '500 g',
        image: 'https://images.unsplash.com/photo-1595855759920-86582396756a?w=500'
      },
      {
        name: 'Crisp Green Capsicum',
        description: 'Shiny, crunchy bell peppers, perfect for stir-fries, homemade pizzas, and healthy dry curries.',
        price: 45,
        discountPrice: 32,
        category: categories['Fruits & Vegetables'],
        seller: seller._id,
        stock: 140,
        unit: '250 g',
        image: 'https://images.unsplash.com/photo-1563565312-3b2d1396a847?w=500'
      },
      {
        name: 'Fresh Coriander Bunch',
        description: 'Vibrantly green coriander leaves, freshly plucked, perfect for aromatic garnishing and chutneys.',
        price: 15,
        discountPrice: 10,
        category: categories['Fruits & Vegetables'],
        seller: seller._id,
        stock: 300,
        unit: '1 bunch',
        image: 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=500'
      },
      {
        name: 'Fresh Seedless Lemons',
        description: 'Juicy lemons packed with vitamin C, perfect for fresh lemonade or squeezing over warm food.',
        price: 30,
        discountPrice: 20,
        category: categories['Fruits & Vegetables'],
        seller: seller._id,
        stock: 160,
        unit: '100 g',
        image: 'https://images.unsplash.com/photo-1590502593747-42a996133562?w=500'
      },
      {
        name: 'Green Salad Cucumber',
        description: 'Crisp and hydrating hybrid cucumbers, ideal for healthy lunch salads and cooling raitas.',
        price: 35,
        discountPrice: 24,
        category: categories['Fruits & Vegetables'],
        seller: seller._id,
        stock: 150,
        unit: '500 g',
        image: 'https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?w=500'
      },
      {
        name: 'Premium Garlic Bulbs',
        description: 'Highly pungent, sun-dried premium garlic bulbs to add deep flavor to global savory dishes.',
        price: 45,
        discountPrice: 35,
        category: categories['Fruits & Vegetables'],
        seller: seller._id,
        stock: 110,
        unit: '100 g',
        image: 'https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?w=500'
      },
      {
        name: 'Fresh Spicy Ginger',
        description: 'Fresh ginger root, ideal for morning chai, Asian stir-fries, and herbal home remedies.',
        price: 40,
        discountPrice: 32,
        category: categories['Fruits & Vegetables'],
        seller: seller._id,
        stock: 120,
        unit: '100 g',
        image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=500'
      },

      // --- Dairy (10 products) ---
      {
        name: 'Amul Taaza Toned Milk',
        description: 'Fresh pasteurized double-toned milk. Safe, pure, and ready to consume. Needs no boiling.',
        price: 30,
        discountPrice: 28,
        category: categories['Dairy'],
        seller: seller._id,
        stock: 200,
        unit: '500 ml',
        image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=500'
      },
      {
        name: 'Amul Salted Butter Block',
        description: 'Utterly butterly delicious block of premium salted butter, perfect for spreading and baking.',
        price: 60,
        discountPrice: 56,
        category: categories['Dairy'],
        seller: seller._id,
        stock: 180,
        unit: '100 g',
        image: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=500'
      },
      {
        name: 'Mother Dairy Fresh Paneer',
        description: 'Soft, hygienic, and premium quality cottage cheese, perfect for traditional Indian curries.',
        price: 90,
        discountPrice: 82,
        category: categories['Dairy'],
        seller: seller._id,
        stock: 100,
        unit: '200 g',
        image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=500'
      },
      {
        name: 'Amul Processed Cheese Slices',
        description: 'Easy-to-use processed cheese slices, melts wonderfully on hot toasts and burgers.',
        price: 150,
        discountPrice: 140,
        category: categories['Dairy'],
        seller: seller._id,
        stock: 90,
        unit: '200 g',
        image: 'https://images.unsplash.com/photo-1528279027-68f0d7fce9f1?w=500'
      },
      {
        name: 'Nestle a+ Nourish Creamy Dahi',
        description: 'Rich, thick, pasteurized set curd made from high-quality milk without added preservatives.',
        price: 45,
        discountPrice: 40,
        category: categories['Dairy'],
        seller: seller._id,
        stock: 130,
        unit: '400 g',
        image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=500'
      },
      {
        name: 'Mother Dairy Premium Cow Milk',
        description: 'Homogenized, nutritious cow milk containing natural calcium for healthy bones.',
        price: 60,
        discountPrice: 56,
        category: categories['Dairy'],
        seller: seller._id,
        stock: 140,
        unit: '1 L',
        image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=500'
      },
      {
        name: 'Amul Fresh Cream Tetrapack',
        description: 'Smooth, sterilized low-fat fresh cream to enrich pasta sauces, curries, and fruit salads.',
        price: 70,
        discountPrice: 65,
        category: categories['Dairy'],
        seller: seller._id,
        stock: 120,
        unit: '250 ml',
        image: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=500'
      },
      {
        name: 'Epigamia Strawberry Greek Yogurt',
        description: 'Zero-preservative, high-protein Greek yogurt infused with delicious sweet real strawberries.',
        price: 50,
        discountPrice: 44,
        category: categories['Dairy'],
        seller: seller._id,
        stock: 85,
        unit: '90 g',
        image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=500'
      },
      {
        name: 'Amul Masti Spiced Buttermilk',
        description: 'Refreshing, low-fat buttermilk spiced up with mint, cumin, green chili, and ginger extracts.',
        price: 15,
        discountPrice: 14,
        category: categories['Dairy'],
        seller: seller._id,
        stock: 220,
        unit: '200 ml',
        image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=500'
      },
      {
        name: 'Mother Dairy Classic Lassi',
        description: 'Sweetened milk beverage prepared in hygienic, clean conditions to give traditional taste.',
        price: 25,
        discountPrice: 22,
        category: categories['Dairy'],
        seller: seller._id,
        stock: 160,
        unit: '250 ml',
        image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=500'
      },

      // --- Snacks (10 products) ---
      {
        name: 'Lays Classic Salted Chips',
        description: 'Crispy, crunchy, paper-thin potato chips. The ultimate snack companion for movies or gatherings.',
        price: 20,
        discountPrice: 19,
        category: categories['Snacks'],
        seller: seller._id,
        stock: 300,
        unit: '50 g',
        image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=500'
      },
      {
        name: 'Kurkure Masala Munch',
        description: 'Spicy, crunchy, and tangy corn puffs made with local Indian spices for a strong kick.',
        price: 30,
        discountPrice: 28,
        category: categories['Snacks'],
        seller: seller._id,
        stock: 250,
        unit: '90 g',
        image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=500'
      },
      {
        name: "Haldiram's Aloo Bhujia",
        description: 'Crisp, spicy potato noodle snack flavored with mint, garlic, and red chilies.',
        price: 50,
        discountPrice: 46,
        category: categories['Snacks'],
        seller: seller._id,
        stock: 180,
        unit: '150 g',
        image: 'https://images.unsplash.com/photo-1627308595229-7830a5c91f9f?w=500'
      },
      {
        name: 'Oreo Chocolate Biscuit',
        description: 'Sweet, classic sandwich cookies filled with rich, creamy vanilla center filling.',
        price: 40,
        discountPrice: 37,
        category: categories['Snacks'],
        seller: seller._id,
        stock: 190,
        unit: '120 g',
        image: 'https://images.unsplash.com/photo-1558961309-dbdf71799f5a?w=500'
      },
      {
        name: 'Cadbury Dairy Milk Silk',
        description: 'Creamy, smooth, and delicious classic milk chocolate bar for premium chocolate lovers.',
        price: 90,
        discountPrice: 85,
        category: categories['Snacks'],
        seller: seller._id,
        stock: 120,
        unit: '150 g',
        image: 'https://images.unsplash.com/photo-1511381939415-e44015466834?w=500'
      },
      {
        name: 'Maggi 2-Min Masala Noodles',
        description: 'Instant, comfort food noodles made with the iconic, rich blend of 12 signature spices.',
        price: 18,
        discountPrice: 17,
        category: categories['Snacks'],
        seller: seller._id,
        stock: 400,
        unit: '70 g',
        image: 'https://images.unsplash.com/photo-1612966608967-312ba599102e?w=500'
      },
      {
        name: 'Parle-G Gold Biscuits',
        description: 'Rich, glucose-packed classic biscuits, the favorite companion for hot milk tea.',
        price: 90,
        discountPrice: 84,
        category: categories['Snacks'],
        seller: seller._id,
        stock: 150,
        unit: '1 kg',
        image: 'https://images.unsplash.com/photo-1558961309-dbdf71799f5a?w=500'
      },
      {
        name: 'Good Day Cashew Cookies',
        description: 'Delicious cookies loaded with crunchy premium cashews and rich, sweet buttery flavor.',
        price: 40,
        discountPrice: 35,
        category: categories['Snacks'],
        seller: seller._id,
        stock: 170,
        unit: '200 g',
        image: 'https://images.unsplash.com/photo-1558961309-dbdf71799f5a?w=500'
      },
      {
        name: 'Act II Golden Sizzle Popcorn',
        description: 'Easy-to-make microwave popcorn with a classic hot, salty butter flavor profile.',
        price: 60,
        discountPrice: 50,
        category: categories['Snacks'],
        seller: seller._id,
        stock: 145,
        unit: '150 g',
        image: 'https://images.unsplash.com/photo-1578849278619-e73505e9610f?w=500'
      },
      {
        name: 'Ferrero Rocher Box',
        description: 'Whole hazelnut dipped in smooth chocolate cream, wrapped in a crispy wafer shell.',
        price: 520,
        discountPrice: 475,
        category: categories['Snacks'],
        seller: seller._id,
        stock: 65,
        unit: '16 pieces',
        image: 'https://images.unsplash.com/photo-1549007994-cb92ca8a3bd0?w=500'
      },

      // --- Beverages (10 products) ---
      {
        name: 'Coca-Cola Soft Drink',
        description: 'Classic carbonated soft drink that brings refreshing taste to parties and celebrations.',
        price: 70,
        discountPrice: 62,
        category: categories['Beverages'],
        seller: seller._id,
        stock: 150,
        unit: '1.25 L',
        image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=500'
      },
      {
        name: 'Red Bull Energy Drink',
        description: 'Carbonated energy drink formulated with high caffeine and taurine contents to boost energy.',
        price: 125,
        discountPrice: 115,
        category: categories['Beverages'],
        seller: seller._id,
        stock: 200,
        unit: '250 ml',
        image: 'https://images.unsplash.com/photo-1622543956221-15b5c6d65017?w=500'
      },
      {
        name: 'Tropicana 100% Orange Juice',
        description: 'Rich orange juice with no added sugar, colors, water, or artificial flavor preservatives.',
        price: 130,
        discountPrice: 110,
        category: categories['Beverages'],
        seller: seller._id,
        stock: 100,
        unit: '1 L',
        image: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=500'
      },
      {
        name: 'Tata Tea Premium Pack',
        description: 'Rich blend of medium and large tea grains, offering beautiful color and strong chai flavor.',
        price: 420,
        discountPrice: 385,
        category: categories['Beverages'],
        seller: seller._id,
        stock: 90,
        unit: '1 kg',
        image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=500'
      },
      {
        name: 'Nescafe Classic Instant Coffee',
        description: 'Rich and dark instant coffee blend made from select Robusta and Arabica coffee beans.',
        price: 320,
        discountPrice: 285,
        category: categories['Beverages'],
        seller: seller._id,
        stock: 110,
        unit: '100 g',
        image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=500'
      },
      {
        name: 'Sprite Lemon Lime Drink',
        description: 'Clear, crisp, and clean lemon-lime flavored soda, completely caffeine-free.',
        price: 45,
        discountPrice: 40,
        category: categories['Beverages'],
        seller: seller._id,
        stock: 130,
        unit: '750 ml',
        image: 'https://images.unsplash.com/photo-1625772290748-390939a97e17?w=500'
      },
      {
        name: 'Bisleri Mineral Water Bottle',
        description: 'Safe, clean packaged drinking mineral water purified through multi-stage filtration.',
        price: 20,
        discountPrice: 19,
        category: categories['Beverages'],
        seller: seller._id,
        stock: 500,
        unit: '1 L',
        image: 'https://images.unsplash.com/photo-1608885898957-a599fb18de36?w=500'
      },
      {
        name: 'Paper Boat Aamras Mango Juice',
        description: 'Traditional thick, sweet mango pulp drink made using rich Alphonso mangoes.',
        price: 40,
        discountPrice: 36,
        category: categories['Beverages'],
        seller: seller._id,
        stock: 140,
        unit: '250 ml',
        image: 'https://images.unsplash.com/photo-1534353436294-0dbd4bdac845?w=500'
      },
      {
        name: 'Monster Energy Ultra White',
        description: 'Sugar-free, lighter-tasting carbonated energy drink with the full energy boost.',
        price: 135,
        discountPrice: 125,
        category: categories['Beverages'],
        seller: seller._id,
        stock: 180,
        unit: '350 ml',
        image: 'https://images.unsplash.com/photo-1622543956221-15b5c6d65017?w=500'
      },
      {
        name: 'Real Fruit Power Mixed Fruit',
        description: 'Rich blend of sweet mango, orange, guava, apple, and banana nectar pulp.',
        price: 110,
        discountPrice: 95,
        category: categories['Beverages'],
        seller: seller._id,
        stock: 120,
        unit: '1 L',
        image: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=500'
      },

      // --- Personal Care (10 products) ---
      {
        name: 'Dettol Handwash Refill',
        description: 'Liquid handwash providing complete protection against common germ infections.',
        price: 220,
        discountPrice: 199,
        category: categories['Personal Care'],
        seller: seller._id,
        stock: 150,
        unit: '1.5 L',
        image: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=500'
      },
      {
        name: 'Dove Cream Bathing Soap',
        description: 'Bathing soap formulated with 1/4 moisturizing cream to hydrate and clean dry skin.',
        price: 65,
        discountPrice: 58,
        category: categories['Personal Care'],
        seller: seller._id,
        stock: 210,
        unit: '75 g',
        image: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=500'
      },
      {
        name: 'Colgate Strong Teeth Toothpaste',
        description: 'Anti-cavity fluoride toothpaste with amino power to strengthen teeth from inside.',
        price: 110,
        discountPrice: 98,
        category: categories['Personal Care'],
        seller: seller._id,
        stock: 160,
        unit: '150 g',
        image: 'https://images.unsplash.com/photo-1559599101-f09722fb4948?w=500'
      },
      {
        name: 'Head & Shoulders Shampoo',
        description: 'Anti-dandruff hair shampoo that removes flakes, repairs dry scalp, and adds shine.',
        price: 490,
        discountPrice: 440,
        category: categories['Personal Care'],
        seller: seller._id,
        stock: 90,
        unit: '650 ml',
        image: 'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?w=500'
      },
      {
        name: 'Nivea Soft Light Cream',
        description: 'Light, non-greasy moisturizing cream enriched with vitamin E and jojoba oil extracts.',
        price: 150,
        discountPrice: 130,
        category: categories['Personal Care'],
        seller: seller._id,
        stock: 120,
        unit: '100 ml',
        image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500'
      },
      {
        name: 'Lifebuoy Total 10 Soap',
        description: 'Hygienic bathing soap containing advanced silver formula shield protection.',
        price: 45,
        discountPrice: 38,
        category: categories['Personal Care'],
        seller: seller._id,
        stock: 240,
        unit: '125 g',
        image: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=500'
      },
      {
        name: 'Gillette Sensitive Shaving Foam',
        description: 'Rich, thick, protective shaving foam designed to soothe sensitive facial skin.',
        price: 249,
        discountPrice: 220,
        category: categories['Personal Care'],
        seller: seller._id,
        stock: 80,
        unit: '418 g',
        image: 'https://images.unsplash.com/photo-1556229010-aa3f7ff66b24?w=500'
      },
      {
        name: 'Pears Pure and Gentle Soap',
        description: 'Transparent bathing bar containing 98% pure glycerin to keep skin fresh and soft.',
        price: 72,
        discountPrice: 65,
        category: categories['Personal Care'],
        seller: seller._id,
        stock: 135,
        unit: '125 g',
        image: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=500'
      },
      {
        name: 'Parachute Coconut Hair Oil',
        description: '100% pure coconut oil, extracted naturally from selected high-quality coconuts.',
        price: 90,
        discountPrice: 82,
        category: categories['Personal Care'],
        seller: seller._id,
        stock: 170,
        unit: '170 ml',
        image: 'https://images.unsplash.com/photo-1627483262112-039e9a0a0f16?w=500'
      },
      {
        name: 'Loreal Total Repair 5 Shampoo',
        description: 'Repairs 5 common hair problems: fall, dryness, roughness, dullness, and split ends.',
        price: 265,
        discountPrice: 235,
        category: categories['Personal Care'],
        seller: seller._id,
        stock: 110,
        unit: '340 ml',
        image: 'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?w=500'
      },

      // --- Home Essentials (10 products) ---
      {
        name: 'Vim Dishwash Liquid Gel',
        description: 'Highly concentrated dishwashing liquid gel infused with the degreasing power of real lemons.',
        price: 115,
        discountPrice: 99,
        category: categories['Home Essentials'],
        seller: seller._id,
        stock: 180,
        unit: '500 ml',
        image: 'https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?w=500'
      },
      {
        name: 'Lizol Floor Cleaner Citrus',
        description: 'Disinfectant surface and floor cleaner kills 99.9% of disease-causing bacteria.',
        price: 110,
        discountPrice: 95,
        category: categories['Home Essentials'],
        seller: seller._id,
        stock: 140,
        unit: '500 ml',
        image: 'https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?w=500'
      },
      {
        name: 'Comfort Fabric Conditioner',
        description: 'Adds fresh fragrance, shines, and gives absolute softness to laundry clothes after washing.',
        price: 230,
        discountPrice: 199,
        category: categories['Home Essentials'],
        seller: seller._id,
        stock: 120,
        unit: '860 ml',
        image: 'https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?w=500'
      },
      {
        name: 'Surf Excel Easy Detergent',
        description: 'High-foaming laundry detergent powder that washes out tough dirt stains quickly.',
        price: 140,
        discountPrice: 125,
        category: categories['Home Essentials'],
        seller: seller._id,
        stock: 130,
        unit: '1 kg',
        image: 'https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?w=500'
      },
      {
        name: 'Colin Glass Cleaner Spray',
        description: 'Expert glass cleaner liquid spray providing streak-free shine on mirrors and tables.',
        price: 105,
        discountPrice: 95,
        category: categories['Home Essentials'],
        seller: seller._id,
        stock: 115,
        unit: '500 ml',
        image: 'https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?w=500'
      },
      {
        name: 'Harpic Toilet Cleaner',
        description: 'Specialized thick toilet cleaning liquid formula kills germs and removes lime-scale.',
        price: 100,
        discountPrice: 88,
        category: categories['Home Essentials'],
        seller: seller._id,
        stock: 165,
        unit: '500 ml',
        image: 'https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?w=500'
      },
      {
        name: 'Godrej Aer Bathroom Pocket',
        description: 'Scented slim gel pocket that keeps small bathrooms smelling fresh for 30 days.',
        price: 55,
        discountPrice: 48,
        category: categories['Home Essentials'],
        seller: seller._id,
        stock: 220,
        unit: '10 g',
        image: 'https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?w=500'
      },
      {
        name: 'Oddy Uniwraps Wrapping Paper',
        description: 'Non-stick food-grade parchment paper sheet roll, perfect for packing home lunch boxes.',
        price: 199,
        discountPrice: 175,
        category: categories['Home Essentials'],
        seller: seller._id,
        stock: 90,
        unit: '20 m',
        image: 'https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?w=500'
      },
      {
        name: 'Selpak Kitchen Towel Rolls',
        description: 'Highly absorbent double-ply kitchen paper towels for wiping oily pans and stoves.',
        price: 120,
        discountPrice: 99,
        category: categories['Home Essentials'],
        seller: seller._id,
        stock: 110,
        unit: '2 rolls',
        image: 'https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?w=500'
      },
      {
        name: 'Hit Flying Insect Killer Spray',
        description: 'Highly effective instant flying insect and mosquito killer aerosol spray can.',
        price: 235,
        discountPrice: 210,
        category: categories['Home Essentials'],
        seller: seller._id,
        stock: 85,
        unit: '400 ml',
        image: 'https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?w=500'
      },

      // --- Stationery (10 products) ---
      {
        name: 'Classmate Notebook Line',
        description: 'High-quality softcover notebooks with white, smooth, eco-friendly writing paper.',
        price: 50,
        discountPrice: 45,
        category: categories['Stationery'],
        seller: seller._id,
        stock: 150,
        unit: '172 pages',
        image: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=500'
      },
      {
        name: 'Reynolds Ball Pens Pack',
        description: 'Famous smudge-free, laser-tip blue ballpoint pens for ultra-smooth writing flow.',
        price: 50,
        discountPrice: 44,
        category: categories['Stationery'],
        seller: seller._id,
        stock: 200,
        unit: 'Pack of 5',
        image: 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=500'
      },
      {
        name: 'Fevicol MR Squeezy Glue',
        description: 'Non-toxic, safe general-purpose adhesive glue for school crafts and cardboards.',
        price: 45,
        discountPrice: 40,
        category: categories['Stationery'],
        seller: seller._id,
        stock: 130,
        unit: '200 g',
        image: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=500'
      },
      {
        name: 'Doms Zoom Triangle Pencils',
        description: 'Pack of dark triangle graphite pencils including erasers and sharpener tools.',
        price: 60,
        discountPrice: 52,
        category: categories['Stationery'],
        seller: seller._id,
        stock: 160,
        unit: 'Pack of 10',
        image: 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=500'
      },
      {
        name: 'Camel Student Water Colors',
        description: 'Bright, non-toxic watercolor tablet paints designed for kids and student artists.',
        price: 80,
        discountPrice: 70,
        category: categories['Stationery'],
        seller: seller._id,
        stock: 110,
        unit: '12 shades',
        image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=500'
      },
      {
        name: 'Casio Desktop Calculator',
        description: 'Easy-to-use desktop basic calculator with tax calculation features and dual power.',
        price: 450,
        discountPrice: 399,
        category: categories['Stationery'],
        seller: seller._id,
        stock: 70,
        unit: '1 unit',
        image: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=500'
      },
      {
        name: 'Nataraj Classic Plastic Ruler',
        description: 'Sturdy transparent plastic ruler scale showing metric and inch calibration units.',
        price: 15,
        discountPrice: 12,
        category: categories['Stationery'],
        seller: seller._id,
        stock: 300,
        unit: '1 unit',
        image: 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=500'
      },
      {
        name: 'Kangaro Stapler No 10',
        description: 'Durable steel stapler with high-quality built-in metal staple pins remover tool.',
        price: 50,
        discountPrice: 45,
        category: categories['Stationery'],
        seller: seller._id,
        stock: 140,
        unit: '1 unit',
        image: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=500'
      },
      {
        name: 'JK Easy Copier Paper Ream',
        description: 'Premium quality printer copypaper ream for high-speed laser prints and xerox.',
        price: 360,
        discountPrice: 320,
        category: categories['Stationery'],
        seller: seller._id,
        stock: 80,
        unit: '500 sheets',
        image: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=500'
      },
      {
        name: 'Parker Vector Matte Black Pen',
        description: 'Classic matte black fountain pen with premium stainless steel iridium metal nib.',
        price: 550,
        discountPrice: 495,
        category: categories['Stationery'],
        seller: seller._id,
        stock: 55,
        unit: '1 unit',
        image: 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=500'
      },

      // --- Electronics (10 products) ---
      {
        name: 'Mi 10W USB Charger Adapter',
        description: 'Compact mobile charging adapter built with advanced multi-layer device protection.',
        price: 399,
        discountPrice: 349,
        category: categories['Electronics'],
        seller: seller._id,
        stock: 120,
        unit: '1 unit',
        image: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=500'
      },
      {
        name: 'Boat Bassheads 100 Earphones',
        description: 'In-ear wired earphones featuring high-fidelity sound, deep bass, and clear mic.',
        price: 599,
        discountPrice: 399,
        category: categories['Electronics'],
        seller: seller._id,
        stock: 150,
        unit: '1 unit',
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500'
      },
      {
        name: 'Duracell AA Alkaline Batteries',
        description: 'Long-lasting alkaline AA batteries suitable for remote controls, toys, and wall clocks.',
        price: 180,
        discountPrice: 160,
        category: categories['Electronics'],
        seller: seller._id,
        stock: 250,
        unit: 'Pack of 4',
        image: 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=500'
      },
      {
        name: 'Syska 9W Cool Day LED Bulbs',
        description: 'Energy-saving LED bulbs offering cool bright white light for residential spaces.',
        price: 180,
        discountPrice: 149,
        category: categories['Electronics'],
        seller: seller._id,
        stock: 130,
        unit: 'Pack of 2',
        image: 'https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?w=500'
      },
      {
        name: 'TP-Link WR840N Wi-Fi Router',
        description: 'Fast 300Mbps wireless router providing stable network range for small apartments.',
        price: 1299,
        discountPrice: 999,
        category: categories['Electronics'],
        seller: seller._id,
        stock: 60,
        unit: '1 unit',
        image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500'
      },
      {
        name: 'Portronics Toad II Mouse',
        description: 'Ergonomic 2.4GHz wireless optical mouse with adjustable DPI speed sensitivity.',
        price: 499,
        discountPrice: 349,
        category: categories['Electronics'],
        seller: seller._id,
        stock: 90,
        unit: '1 unit',
        image: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=500'
      },
      {
        name: 'Sandisk Cruzer 32GB USB Drive',
        description: 'Slim, pocket-sized USB flash drive for easy storage and backup of vital files.',
        price: 450,
        discountPrice: 320,
        category: categories['Electronics'],
        seller: seller._id,
        stock: 170,
        unit: '1 unit',
        image: 'https://images.unsplash.com/photo-1622760824437-88d436b6ff56?w=500'
      },
      {
        name: 'OnePlus Type C Fast Cable',
        description: 'Highly durable silicon-coated Type-C red cable supporting high power charging.',
        price: 499,
        discountPrice: 399,
        category: categories['Electronics'],
        seller: seller._id,
        stock: 140,
        unit: '1 m',
        image: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=500'
      },
      {
        name: 'Zebronics Wonderbar Speakers',
        description: 'USB-powered compact stereo soundbar for enhancing laptop or desktop audio outputs.',
        price: 999,
        discountPrice: 699,
        category: categories['Electronics'],
        seller: seller._id,
        stock: 85,
        unit: '1 unit',
        image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500'
      },
      {
        name: 'Philips Beard Trimmer BT1232',
        description: 'USB-chargeable cordless trimmer with skin-friendly self-sharpening blades.',
        price: 1199,
        discountPrice: 949,
        category: categories['Electronics'],
        seller: seller._id,
        stock: 75,
        unit: '1 unit',
        image: 'https://images.unsplash.com/photo-1621607512214-68297480165e?w=500'
      },

      // --- Bakery (10 products) ---
      {
        name: 'Britannia Bake Premium Rusk',
        description: 'Twice-baked crispy dry toast biscuit infused with standard, refreshing cardamom flavor.',
        price: 60,
        discountPrice: 52,
        category: categories['Bakery'],
        seller: seller._id,
        stock: 160,
        unit: '300 g',
        image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500'
      },
      {
        name: 'English Oven Brown Bread',
        description: 'High fiber, low sugar whole wheat brown bread loaf, sliced fresh daily.',
        price: 45,
        discountPrice: 42,
        category: categories['Bakery'],
        seller: seller._id,
        stock: 120,
        unit: '400 g',
        image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500'
      },
      {
        name: 'Elite Premium Rich Plum Cake',
        description: 'Delicious oven-baked cake loaded with dry fruits, sweet cherries, raisins, and spices.',
        price: 250,
        discountPrice: 220,
        category: categories['Bakery'],
        seller: seller._id,
        stock: 80,
        unit: '350 g',
        image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500'
      },
      {
        name: 'Britannia Classic Fruit Cake',
        description: 'Soft and delicious bar cake stuffed with sweet mixed candied fruit pieces.',
        price: 35,
        discountPrice: 32,
        category: categories['Bakery'],
        seller: seller._id,
        stock: 140,
        unit: '110 g',
        image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500'
      },
      {
        name: 'Wibs Sliced White Bread',
        description: 'Super soft, classic sliced sandwich white bread, baked fresh every morning.',
        price: 32,
        discountPrice: 30,
        category: categories['Bakery'],
        seller: seller._id,
        stock: 150,
        unit: '400 g',
        image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500'
      },
      {
        name: 'Harvest Gold Garlic Bread',
        description: 'Oven-ready sliced garlic bread loaf topped with premium butter herbs seasoning.',
        price: 60,
        discountPrice: 50,
        category: categories['Bakery'],
        seller: seller._id,
        stock: 90,
        unit: '250 g',
        image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500'
      },
      {
        name: 'Kwality Walls Tutti Frutti',
        description: 'Creamy sweet cup dessert loaded with mixed color dry glazed fruit chunks.',
        price: 30,
        discountPrice: 28,
        category: categories['Bakery'],
        seller: seller._id,
        stock: 110,
        unit: '100 ml',
        image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500'
      },
      {
        name: 'Fresh Butter Croissants',
        description: 'Flaky, crescent-shaped French pastry bread layered with rich pure butter.',
        price: 120,
        discountPrice: 99,
        category: categories['Bakery'],
        seller: seller._id,
        stock: 60,
        unit: 'Pack of 2',
        image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500'
      },
      {
        name: 'Britannia Little Hearts',
        description: 'Unique heart-shaped biscuits glazed with sweet sugar crystals for popping fun.',
        price: 20,
        discountPrice: 19,
        category: categories['Bakery'],
        seller: seller._id,
        stock: 200,
        unit: '75 g',
        image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500'
      },
      {
        name: 'Cadbury Chocobakes Cookies',
        description: 'Crispy cookies filled with delicious, rich liquid Cadbury chocolate inside.',
        price: 80,
        discountPrice: 70,
        category: categories['Bakery'],
        seller: seller._id,
        stock: 130,
        unit: '150 g',
        image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500'
      },

      // --- Food (10 products) ---
      {
        name: 'Veg Hakka Noodles',
        description: 'Delicious fresh stir-fried noodles mixed with crunchy seasonal garden vegetables.',
        price: 150,
        discountPrice: 130,
        category: categories['Food'],
        seller: seller._id,
        stock: 45,
        unit: '1 serving',
        image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=500'
      },
      {
        name: 'Paneer Butter Masala',
        description: 'Rich cottage cheese cubes simmered in creamy tomato onion butter gravy sauce.',
        price: 220,
        discountPrice: 199,
        category: categories['Food'],
        seller: seller._id,
        stock: 40,
        unit: '1 serving',
        image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=500'
      },
      {
        name: 'Veg Fried Rice Bowl',
        description: 'Basmati rice tossed with finely chopped carrot, beans, onion, and spices.',
        price: 140,
        discountPrice: 120,
        category: categories['Food'],
        seller: seller._id,
        stock: 50,
        unit: '1 serving',
        image: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=500'
      },
      {
        name: 'Dal Makhani Combo',
        description: 'Traditional slow-cooked black lentils cooked with butter and cream, served with rice.',
        price: 180,
        discountPrice: 160,
        category: categories['Food'],
        seller: seller._id,
        stock: 35,
        unit: '1 combo',
        image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=500'
      },
      {
        name: 'Fresh Veg Grilled Sandwich',
        description: 'Toasted bread filled with cucumber, tomato, potato slices, and mint chutney.',
        price: 90,
        discountPrice: 75,
        category: categories['Food'],
        seller: seller._id,
        stock: 60,
        unit: '1 unit',
        image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=500'
      },
      {
        name: 'Veg Margherita Pizza',
        description: 'Standard single-cheese thin crust pizza topped with fresh tomato sauce and herbs.',
        price: 299,
        discountPrice: 249,
        category: categories['Food'],
        seller: seller._id,
        stock: 30,
        unit: '8 inch',
        image: 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=500'
      },
      {
        name: 'Crispy Veg Burgers Pack',
        description: 'Fried vegetable patty sandwich seasoned with mayonnaise, lettuce, and onions.',
        price: 110,
        discountPrice: 89,
        category: categories['Food'],
        seller: seller._id,
        stock: 50,
        unit: '1 unit',
        image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500'
      },
      {
        name: 'Chole Bhature Plate',
        description: 'Spicy chickpeas curry paired with two fluffy fried Indian sourdough breads.',
        price: 130,
        discountPrice: 110,
        category: categories['Food'],
        seller: seller._id,
        stock: 45,
        unit: '1 plate',
        image: 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=500'
      },
      {
        name: 'Masala Dosa Combo',
        description: 'Fermented rice crepe with potato filling, served with sambar and coconut chutney.',
        price: 120,
        discountPrice: 100,
        category: categories['Food'],
        seller: seller._id,
        stock: 40,
        unit: '1 serving',
        image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=500'
      },
      {
        name: 'Hot Veg Hakka Momo',
        description: 'Steamed flour dumplings packed with finely minced cabbage, carrot, and garlic.',
        price: 100,
        discountPrice: 85,
        category: categories['Food'],
        seller: seller._id,
        stock: 55,
        unit: '8 pieces',
        image: 'https://images.unsplash.com/photo-1625220194771-7ebedd0b4a27?w=500'
      }
    ];

    // Filter out items that lack a valid category (just in case)
    const validProducts = defaultProducts.filter(p => p.category !== null && p.category !== undefined);

    if (validProducts.length > 0) {
      await Product.insertMany(validProducts);
      console.log(`🌱 Database: Seeded ${validProducts.length} store products successfully!`);
    } else {
      console.warn('⚠️ No products had valid categories. Skipping insert.');
    }
  } catch (error) {
    console.error('❌ Error seeding products:', error.message);
  }
};

module.exports = seedProducts;
