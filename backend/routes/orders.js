/**
 * Order Routes
 * POST   /api/orders              - Place new order (customer)
 * GET    /api/orders              - Get orders (admin: all, customer: own)
 * GET    /api/orders/:id          - Get single order
 * PATCH  /api/orders/:id/status   - Update order status (admin)
 * DELETE /api/orders/:id          - Cancel order (customer, if pending)
 */

const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const { protect, authorize, requireApproved } = require('../middleware/auth');

// ─── POST /api/orders ─────────────────────────────────────────────────────────
router.post('/', protect, requireApproved, async (req, res) => {
  try {
    const { items, deliveryAddress, customerNotes, paymentMethod, isUrgent } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'Order must contain at least one item' });
    }

    // Validate and calculate prices
    let subtotal = 0;
    let gstTotal = 0;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product || !product.isActive) {
        return res.status(400).json({ error: `Product not found: ${item.productId}` });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({
          error: `Insufficient stock for ${product.name}. Available: ${product.stock}`
        });
      }
      if (item.quantity < product.minOrderQty) {
        return res.status(400).json({
          error: `Minimum order quantity for ${product.name} is ${product.minOrderQty}`
        });
      }

      const itemTotal = product.price * item.quantity;
      const itemGst = (itemTotal * product.gstRate) / 100;
      subtotal += itemTotal;
      gstTotal += itemGst;

      orderItems.push({
        product: product._id,
        productSnapshot: {
          name: product.name,
          composition: product.composition,
          manufacturer: product.manufacturer,
          packSize: product.packSize,
          hsnCode: product.hsnCode
        },
        quantity: item.quantity,
        unitPrice: product.price,
        gstRate: product.gstRate,
        totalPrice: itemTotal
      });
    }

    const totalAmount = subtotal + gstTotal;

    // Create order
    const order = await Order.create({
      customer: req.user._id,
      items: orderItems,
      subtotal,
      gstTotal,
      totalAmount,
      deliveryAddress: deliveryAddress || req.user.address,
      customerNotes,
      paymentMethod,
      isUrgent: isUrgent || false,
      statusHistory: [{
        status: 'pending',
        timestamp: new Date(),
        note: 'Order placed by customer'
      }]
    });

    // Update product stock (reserve)
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(
        item.product,
        { $inc: { stock: -item.quantity, totalOrdered: item.quantity } }
      );
    }

    // Update customer stats
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { totalOrders: 1 },
      lastOrderDate: new Date()
    });

    const populatedOrder = await Order.findById(order._id)
      .populate('customer', 'name email businessName phone')
      .populate('items.product', 'name composition');

    res.status(201).json({
      success: true,
      message: 'Order placed successfully! It is now pending admin approval.',
      order: populatedOrder
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ─── GET /api/orders ──────────────────────────────────────────────────────────
router.get('/', protect, async (req, res) => {
  try {
    const {
      status, page = 1, limit = 20, sortBy = 'createdAt',
      sortOrder = 'desc', search, isUrgent
    } = req.query;

    const query = {};

    // Customers only see their own orders
    if (req.user.role === 'customer') {
      query.customer = req.user._id;
    }

    if (status) query.status = status;
    if (isUrgent === 'true') query.isUrgent = true;

    // Search by order number
    if (search) {
      query.$or = [
        { orderNumber: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const sortObj = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

    const [orders, total] = await Promise.all([
      Order.find(query)
        .populate('customer', 'name email businessName businessType phone')
        .sort(sortObj)
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Order.countDocuments(query)
    ]);

    res.json({
      success: true,
      orders,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
        limit: Number(limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ─── GET /api/orders/:id ──────────────────────────────────────────────────────
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'name email businessName businessType phone address gstin licenseNumber')
      .populate('items.product', 'name composition manufacturer images')
      .populate('approvedBy', 'name email')
      .populate('statusHistory.updatedBy', 'name');

    if (!order) return res.status(404).json({ error: 'Order not found' });

    // Customers can only view their own orders
    if (req.user.role === 'customer' && order.customer._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ─── PATCH /api/orders/:id/status ────────────────────────────────────────────
router.patch('/:id/status', protect, authorize('admin'), async (req, res) => {
  try {
    const { status, note, trackingNumber, courierPartner, estimatedDelivery, rejectionReason, adminNotes } = req.body;

    const validStatuses = ['approved', 'processing', 'shipped', 'delivered', 'cancelled', 'rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    const updates = { status };

    if (status === 'approved') {
      updates.approvedBy = req.user._id;
      updates.approvedAt = new Date();
    }

    if (status === 'delivered') {
      updates.deliveredAt = new Date();
      updates.paymentStatus = 'pending'; // Flag for payment

      // Update customer total spent
      await User.findByIdAndUpdate(order.customer, {
        $inc: { totalSpent: order.totalAmount }
      });
    }

    if (status === 'rejected' || status === 'cancelled') {
      updates.rejectionReason = rejectionReason;

      // Restore stock
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: item.quantity, totalOrdered: -item.quantity }
        });
      }
    }

    if (trackingNumber) updates.trackingNumber = trackingNumber;
    if (courierPartner) updates.courierPartner = courierPartner;
    if (estimatedDelivery) updates.estimatedDelivery = new Date(estimatedDelivery);
    if (adminNotes) updates.adminNotes = adminNotes;

    // Add to status history
    updates.$push = {
      statusHistory: {
        status,
        timestamp: new Date(),
        updatedBy: req.user._id,
        note: note || `Status changed to ${status}`
      }
    };

    const updatedOrder = await Order.findByIdAndUpdate(req.params.id, updates, { new: true })
      .populate('customer', 'name email businessName')
      .populate('approvedBy', 'name');

    res.json({ success: true, message: `Order ${status} successfully`, order: updatedOrder });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ─── DELETE /api/orders/:id (Cancel) ─────────────────────────────────────────
router.delete('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    // Customers can only cancel their own orders
    if (req.user.role === 'customer' && order.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (!['pending', 'approved'].includes(order.status)) {
      return res.status(400).json({ error: 'Order cannot be cancelled at this stage' });
    }

    order.status = 'cancelled';
    order.statusHistory.push({
      status: 'cancelled',
      timestamp: new Date(),
      updatedBy: req.user._id,
      note: req.body.reason || 'Cancelled by customer'
    });
    await order.save();

    // Restore stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity, totalOrdered: -item.quantity }
      });
    }

    res.json({ success: true, message: 'Order cancelled successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
