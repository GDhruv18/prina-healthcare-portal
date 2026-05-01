/**
 * Product Routes
 * GET    /api/products          - List products (public/customer)
 * GET    /api/products/:id      - Single product
 * POST   /api/products          - Create product (admin only)
 * PUT    /api/products/:id      - Update product (admin only)
 * DELETE /api/products/:id      - Delete product (admin only)
 * PATCH  /api/products/:id/stock - Update stock (admin only)
 */

const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { protect, authorize, requireApproved } = require('../middleware/auth');

// ─── GET /api/products ────────────────────────────────────────────────────────
router.get('/', protect, requireApproved, async (req, res) => {
  try {
    const {
      search, category, manufacturer, minPrice, maxPrice,
      inStock, sortBy = 'name', sortOrder = 'asc',
      page = 1, limit = 20, featured
    } = req.query;

    const query = { isActive: true };

    // Text search
    if (search) {
      query.$text = { $search: search };
    }

    // Filters
    if (category) query.category = category;
    if (manufacturer) query.manufacturer = { $regex: manufacturer, $options: 'i' };
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    if (inStock === 'true') query.stock = { $gt: 0 };
    if (featured === 'true') query.isFeatured = true;

    const sortObj = {};
    sortObj[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const skip = (Number(page) - 1) * Number(limit);

    const [products, total] = await Promise.all([
      Product.find(query)
        .sort(sortObj)
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Product.countDocuments(query)
    ]);

    // Get unique categories and manufacturers for filters
    const categories = await Product.distinct('category', { isActive: true });
    const manufacturers = await Product.distinct('manufacturer', { isActive: true });

    res.json({
      success: true,
      products,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
        limit: Number(limit)
      },
      filters: { categories, manufacturers }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ─── GET /api/products/low-stock ─────────────────────────────────────────────
router.get('/low-stock', protect, authorize('admin'), async (req, res) => {
  try {
    const products = await Product.find({
      isActive: true,
      $expr: { $lte: ['$stock', '$lowStockThreshold'] }
    }).sort({ stock: 1 }).lean();

    res.json({ success: true, products, count: products.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ─── GET /api/products/:id ────────────────────────────────────────────────────
router.get('/:id', protect, requireApproved, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product || !product.isActive) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Increment view count
    await Product.findByIdAndUpdate(req.params.id, { $inc: { viewCount: 1 } });

    res.json({ success: true, product });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ─── POST /api/products ───────────────────────────────────────────────────────
router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, message: 'Product created successfully', product });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }
    res.status(500).json({ error: error.message });
  }
});

// ─── PUT /api/products/:id ────────────────────────────────────────────────────
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!product) return res.status(404).json({ error: 'Product not found' });

    res.json({ success: true, message: 'Product updated', product });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ─── PATCH /api/products/:id/stock ───────────────────────────────────────────
router.patch('/:id/stock', protect, authorize('admin'), async (req, res) => {
  try {
    const { stock, action = 'set' } = req.body;

    let update;
    if (action === 'add') {
      update = { $inc: { stock: Number(stock) } };
    } else if (action === 'subtract') {
      update = { $inc: { stock: -Number(stock) } };
    } else {
      update = { stock: Number(stock) };
    }

    const product = await Product.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!product) return res.status(404).json({ error: 'Product not found' });

    res.json({ success: true, message: 'Stock updated', product });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ─── DELETE /api/products/:id ─────────────────────────────────────────────────
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    // Soft delete
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!product) return res.status(404).json({ error: 'Product not found' });

    res.json({ success: true, message: 'Product deactivated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
