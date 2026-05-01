/**
 * Product (Medicine) Model
 */

const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Medicine name is required'],
      trim: true,
      maxlength: [200, 'Name cannot exceed 200 characters']
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true
    },
    composition: {
      type: String,
      required: [true, 'Composition/Generic name is required'],
      trim: true
    },
    manufacturer: {
      type: String,
      required: [true, 'Manufacturer is required'],
      trim: true
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'Antibiotics',
        'Analgesics',
        'Antidiabetics',
        'Antihypertensives',
        'Antihistamines',
        'Antacids',
        'Vitamins & Supplements',
        'Cardiovascular',
        'Dermatology',
        'Respiratory',
        'Gastrointestinal',
        'Hormones',
        'Oncology',
        'Neurology',
        'Ophthalmology',
        'Orthopedics',
        'Pediatrics',
        'Psychiatry',
        'Surgical',
        'Other'
      ]
    },
    form: {
      type: String,
      enum: ['Tablet', 'Capsule', 'Syrup', 'Injection', 'Cream', 'Ointment', 'Drops', 'Inhaler', 'Powder', 'Solution', 'Gel', 'Patch', 'Other'],
      default: 'Tablet'
    },
    strength: String, // e.g., "500mg", "10ml"
    packSize: {
      type: String, // e.g., "10 tablets/strip", "100ml bottle"
      required: [true, 'Pack size is required']
    },
    // Pricing
    mrp: {
      type: Number,
      required: [true, 'MRP is required'],
      min: [0, 'MRP cannot be negative']
    },
    price: {
      type: Number,
      required: [true, 'Selling price is required'],
      min: [0, 'Price cannot be negative']
    },
    gstRate: {
      type: Number,
      enum: [0, 5, 12, 18],
      default: 12 // GST percentage
    },
    // Inventory
    stock: {
      type: Number,
      required: [true, 'Stock quantity is required'],
      min: [0, 'Stock cannot be negative'],
      default: 0
    },
    lowStockThreshold: {
      type: Number,
      default: 50
    },
    unit: {
      type: String,
      default: 'strips' // strips, bottles, vials, etc.
    },
    minOrderQty: {
      type: Number,
      default: 1,
      min: [1, 'Minimum order quantity must be at least 1']
    },
    maxOrderQty: {
      type: Number,
      default: 10000
    },
    // Expiry & Batch
    batchNumber: String,
    expiryDate: Date,
    manufactureDate: Date,
    // Metadata
    description: String,
    sideEffects: String,
    storageInstructions: {
      type: String,
      default: 'Store in a cool, dry place away from direct sunlight'
    },
    prescriptionRequired: {
      type: Boolean,
      default: false
    },
    images: [String],
    tags: [String],
    hsnCode: String, // HSN code for GST
    // Status
    isActive: {
      type: Boolean,
      default: true
    },
    isFeatured: {
      type: Boolean,
      default: false
    },
    // Analytics
    totalOrdered: { type: Number, default: 0 },
    viewCount: { type: Number, default: 0 }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
productSchema.index({ name: 'text', composition: 'text', manufacturer: 'text', tags: 'text' });
productSchema.index({ category: 1 });
productSchema.index({ isActive: 1 });
productSchema.index({ stock: 1 });
productSchema.index({ price: 1 });

// ─── Virtuals ─────────────────────────────────────────────────────────────────
productSchema.virtual('isLowStock').get(function () {
  return this.stock <= this.lowStockThreshold && this.stock > 0;
});

productSchema.virtual('isOutOfStock').get(function () {
  return this.stock === 0;
});

productSchema.virtual('priceWithGst').get(function () {
  return this.price * (1 + this.gstRate / 100);
});

productSchema.virtual('discountPercent').get(function () {
  if (this.mrp === 0) return 0;
  return Math.round(((this.mrp - this.price) / this.mrp) * 100);
});

// ─── Pre-save: Generate slug ──────────────────────────────────────────────────
productSchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') +
      '-' + Date.now();
  }
  next();
});

module.exports = mongoose.model('Product', productSchema);
