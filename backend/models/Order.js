/**
 * Order Model
 */

const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  // Snapshot at time of order (in case product changes)
  productSnapshot: {
    name: String,
    composition: String,
    manufacturer: String,
    packSize: String,
    hsnCode: String
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, 'Quantity must be at least 1']
  },
  unitPrice: {
    type: Number,
    required: true
  },
  gstRate: {
    type: Number,
    default: 12
  },
  totalPrice: {
    type: Number,
    required: true
  }
}, { _id: true });

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      unique: true
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    items: [orderItemSchema],
    // Pricing breakdown
    subtotal: {
      type: Number,
      required: true
    },
    gstTotal: {
      type: Number,
      default: 0
    },
    discount: {
      type: Number,
      default: 0
    },
    shippingCharge: {
      type: Number,
      default: 0
    },
    totalAmount: {
      type: Number,
      required: true
    },
    // Status tracking
    status: {
      type: String,
      enum: ['pending', 'approved', 'processing', 'shipped', 'delivered', 'cancelled', 'rejected'],
      default: 'pending'
    },
    statusHistory: [
      {
        status: String,
        timestamp: { type: Date, default: Date.now },
        updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        note: String
      }
    ],
    // Delivery info
    deliveryAddress: {
      street: String,
      city: String,
      state: String,
      pincode: String,
      country: { type: String, default: 'India' }
    },
    // Payment
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'partial', 'overdue'],
      default: 'pending'
    },
    paymentMethod: {
      type: String,
      enum: ['credit', 'bank_transfer', 'cheque', 'upi', 'cash'],
      default: 'credit'
    },
    paymentDueDate: Date,
    // Admin management
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    approvedAt: Date,
    rejectionReason: String,
    // Logistics
    trackingNumber: String,
    courierPartner: String,
    estimatedDelivery: Date,
    deliveredAt: Date,
    // Notes
    customerNotes: String, // Notes from customer (urgency, special instructions)
    adminNotes: String,    // Internal admin notes
    isUrgent: { type: Boolean, default: false },
    // Invoice
    invoiceGenerated: { type: Boolean, default: false },
    invoicePath: String,
    invoiceGeneratedAt: Date
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
orderSchema.index({ customer: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ createdAt: -1 });
orderSchema.index({ paymentStatus: 1 });

// ─── Pre-save: Generate order number ─────────────────────────────────────────
orderSchema.pre('save', async function (next) {
  if (!this.orderNumber) {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    this.orderNumber = `PH${year}${month}${random}`;
  }
  next();
});

// ─── Virtuals ─────────────────────────────────────────────────────────────────
orderSchema.virtual('itemCount').get(function () {
  return this.items.reduce((acc, item) => acc + item.quantity, 0);
});

orderSchema.virtual('canBeCancelled').get(function () {
  return ['pending', 'approved'].includes(this.status);
});

module.exports = mongoose.model('Order', orderSchema);
