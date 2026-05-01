/**
 * Customer Management Routes (Admin)
 */

const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Order = require('../models/Order');
const { protect, authorize } = require('../middleware/auth');

// All routes require admin
router.use(protect, authorize('admin'));

// ─── GET /api/customers ───────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { status, businessType, search, page = 1, limit = 20 } = req.query;

    const query = { role: 'customer' };
    if (status) query.status = status;
    if (businessType) query.businessType = businessType;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { businessName: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [customers, total] = await Promise.all([
      User.find(query)
        .select('-password')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      User.countDocuments(query)
    ]);

    res.json({
      success: true,
      customers,
      pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)), limit: Number(limit) }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ─── GET /api/customers/:id ───────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const customer = await User.findOne({ _id: req.params.id, role: 'customer' }).select('-password');
    if (!customer) return res.status(404).json({ error: 'Customer not found' });

    // Get recent orders
    const orders = await Order.find({ customer: req.params.id })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    res.json({ success: true, customer, recentOrders: orders });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ─── PATCH /api/customers/:id/status ─────────────────────────────────────────
router.patch('/:id/status', async (req, res) => {
  try {
    const { status, rejectionReason, notes } = req.body;

    const validStatuses = ['approved', 'rejected', 'suspended', 'pending'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const updates = { status };
    if (status === 'approved') {
      updates.approvedAt = new Date();
      updates.approvedBy = req.user._id;
    }
    if (rejectionReason) updates.rejectionReason = rejectionReason;
    if (notes) updates.notes = notes;

    const customer = await User.findByIdAndUpdate(req.params.id, updates, { new: true }).select('-password');
    if (!customer) return res.status(404).json({ error: 'Customer not found' });

    res.json({ success: true, message: `Customer ${status} successfully`, customer });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ─── DELETE /api/customers/:id ────────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ success: true, message: 'Customer deactivated' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
