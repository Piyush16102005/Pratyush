const Product = require('../models/Product');
const Category = require('../models/Category');
const { processImageUpload } = require('../middleware/upload');

// @desc    Get all products (customer catalogue)
// @route   GET /products
exports.getAllProducts = async (req, res, next) => {
  try {
    const { category, search, sort, minPrice, maxPrice, page = 1 } = req.query;
    const limit = 12; // 12 items per page
    const skip = (parseInt(page) - 1) * limit;

    const query = { active: true };

    // Search query
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Category filter
    if (category) {
      const cat = await Category.findOne({ name: category });
      if (cat) {
        query.category = cat._id;
      } else {
        query.category = null; // No match
      }
    }

    // Price range filters
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Sorting
    let sortOptions = { createdAt: -1 }; // default newest
    if (sort) {
      if (sort === 'price-asc') sortOptions = { price: 1 };
      else if (sort === 'price-desc') sortOptions = { price: -1 };
      else if (sort === 'rating') sortOptions = { averageRating: -1 };
    }

    const totalProducts = await Product.countDocuments(query);
    const products = await Product.find(query)
      .populate('category', 'name')
      .sort(sortOptions)
      .skip(skip)
      .limit(limit);

    const categories = await Category.find({ active: true });
    const totalPages = Math.ceil(totalProducts / limit);

    const isApi = req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1);
    if (isApi) {
      return res.status(200).json({
        success: true,
        products,
        categories,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalProducts
        }
      });
    }

    res.render('customer/products', {
      pageTitle: 'Shop Products',
      products,
      categories,
      selectedCategory: category || '',
      searchQuery: search || '',
      sortQuery: sort || '',
      minPrice: minPrice || '',
      maxPrice: maxPrice || '',
      currentPage: parseInt(page),
      totalPages
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get product details by ID
// @route   GET /products/:id
exports.getProductDetails = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('category', 'name')
      .populate('seller', 'name email');

    if (!product || !product.active) {
      if (req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1)) {
        return res.status(404).json({ success: false, error: 'Product not found' });
      }
      return res.status(404).render('error', {
        pageTitle: 'Not Found',
        statusCode: 404,
        message: 'The requested product is not available.'
      });
    }

    // Fetch related reviews (using standard lazy model resolving or requiring it dynamically)
    let reviews = [];
    try {
      const Review = require('../models/Review');
      reviews = await Review.find({ product: product._id }).populate('user', 'name');
    } catch (e) {
      // Review model not loaded yet, fallback to empty array
    }

    const isApi = req.xhr || (req.headers.accept && req.headers.accept.indexOf('json') > -1);
    if (isApi) {
      return res.status(200).json({ success: true, product, reviews });
    }

    res.render('customer/product-details', {
      pageTitle: product.name,
      product,
      reviews
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all seller products
// @route   GET /api/seller/products
exports.getSellerProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ seller: req.user._id })
      .populate('category', 'name');
    
    res.status(200).json({ success: true, products });
  } catch (error) {
    next(error);
  }
};

// @desc    Create product
// @route   POST /api/seller/products
exports.createProduct = async (req, res, next) => {
  try {
    const { name, description, price, discountPrice, categoryId, stock, unit } = req.body;

    if (!req.file) {
      return res.status(400).json({ success: false, error: 'Please upload a product image' });
    }

    // Process and upload image
    const imageUrl = await processImageUpload(req.file);

    const product = new Product({
      name,
      description,
      price: Number(price),
      discountPrice: discountPrice ? Number(discountPrice) : 0,
      category: categoryId,
      seller: req.user._id,
      stock: Number(stock),
      unit: unit || '1 unit',
      image: imageUrl
    });

    await product.save();
    
    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      product
    });
  } catch (error) {
    // Delete file if saved locally on failure
    if (req.file && req.file.path && require('fs').existsSync(req.file.path)) {
      require('fs').unlinkSync(req.file.path);
    }
    next(error);
  }
};

// @desc    Update product
// @route   PUT /api/seller/products/:id
exports.updateProduct = async (req, res, next) => {
  try {
    const { name, description, price, discountPrice, categoryId, stock, unit } = req.body;
    let product = await Product.findOne({ _id: req.params.id, seller: req.user._id });

    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found or unauthorized' });
    }

    if (name) product.name = name;
    if (description) product.description = description;
    if (price) product.price = Number(price);
    if (discountPrice !== undefined) product.discountPrice = discountPrice ? Number(discountPrice) : 0;
    if (categoryId) product.category = categoryId;
    if (stock !== undefined) product.stock = Number(stock);
    if (unit) product.unit = unit;

    // Handle new image upload
    if (req.file) {
      const oldImage = product.image;
      const imageUrl = await processImageUpload(req.file);
      product.image = imageUrl;

      // Clean up old local image if applicable
      if (oldImage && oldImage.startsWith('/uploads/')) {
        const path = require('path');
        const fs = require('fs');
        const oldPath = path.join(__dirname, '../public', oldImage);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
    }

    await product.save();

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      product
    });
  } catch (error) {
    if (req.file && req.file.path && require('fs').existsSync(req.file.path)) {
      require('fs').unlinkSync(req.file.path);
    }
    next(error);
  }
};

// @desc    Delete product
// @route   DELETE /api/seller/products/:id
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, seller: req.user._id });
    if (!product) {
      return res.status(404).json({ success: false, error: 'Product not found or unauthorized' });
    }

    const imagePath = product.image;
    await product.deleteOne();

    // Clean up local file if applicable
    if (imagePath && imagePath.startsWith('/uploads/')) {
      const path = require('path');
      const fs = require('fs');
      const fullPath = path.join(__dirname, '../public', imagePath);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    }

    res.status(200).json({ success: true, message: 'Product deleted successfully' });
  } catch (error) {
    next(error);
  }
};
