/**
 * Database Seeder - Sample Data for Prina Healthcare
 * Run: node utils/seeder.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');

const connectDB = require('../config/database');

const medicines = [
  {
    name: 'Amoxicillin 500mg', composition: 'Amoxicillin Trihydrate', manufacturer: 'Cipla Ltd',
    category: 'Antibiotics', form: 'Capsule', strength: '500mg', packSize: '10 capsules/strip',
    mrp: 85, price: 68, gstRate: 12, stock: 500, lowStockThreshold: 50, unit: 'strips',
    minOrderQty: 10, hsnCode: '30041011', prescriptionRequired: true, isActive: true, isFeatured: true,
    description: 'Broad-spectrum antibiotic for bacterial infections',
    storageInstructions: 'Store below 25°C in dry place', tags: ['antibiotic', 'amoxicillin', 'cipla']
  },
  {
    name: 'Metformin 500mg', composition: 'Metformin Hydrochloride', manufacturer: 'Sun Pharma',
    category: 'Antidiabetics', form: 'Tablet', strength: '500mg', packSize: '10 tablets/strip',
    mrp: 32, price: 24, gstRate: 5, stock: 1200, lowStockThreshold: 100, unit: 'strips',
    minOrderQty: 20, hsnCode: '30049099', prescriptionRequired: true, isActive: true, isFeatured: true,
    description: 'First-line medication for type 2 diabetes', tags: ['diabetes', 'metformin', 'sun pharma']
  },
  {
    name: 'Atorvastatin 10mg', composition: 'Atorvastatin Calcium', manufacturer: 'Dr. Reddys',
    category: 'Cardiovascular', form: 'Tablet', strength: '10mg', packSize: '10 tablets/strip',
    mrp: 55, price: 42, gstRate: 12, stock: 800, lowStockThreshold: 80, unit: 'strips',
    minOrderQty: 10, hsnCode: '30049099', prescriptionRequired: true, isActive: true, isFeatured: true,
    description: 'Statin for cholesterol management', tags: ['cholesterol', 'statin', 'cardiac']
  },
  {
    name: 'Pantoprazole 40mg', composition: 'Pantoprazole Sodium', manufacturer: 'Zydus Cadila',
    category: 'Gastrointestinal', form: 'Tablet', strength: '40mg', packSize: '10 tablets/strip',
    mrp: 48, price: 36, gstRate: 12, stock: 600, lowStockThreshold: 60, unit: 'strips',
    minOrderQty: 10, hsnCode: '30049099', prescriptionRequired: false, isActive: true,
    description: 'Proton pump inhibitor for acid reflux', tags: ['antacid', 'gerd', 'acid reflux']
  },
  {
    name: 'Cetirizine 10mg', composition: 'Cetirizine Hydrochloride', manufacturer: 'Mankind Pharma',
    category: 'Antihistamines', form: 'Tablet', strength: '10mg', packSize: '10 tablets/strip',
    mrp: 22, price: 16, gstRate: 12, stock: 1500, lowStockThreshold: 100, unit: 'strips',
    minOrderQty: 20, hsnCode: '30049099', prescriptionRequired: false, isActive: true,
    description: 'Second-generation antihistamine for allergies', tags: ['allergy', 'antihistamine', 'rhinitis']
  },
  {
    name: 'Azithromycin 500mg', composition: 'Azithromycin Dihydrate', manufacturer: 'Cipla Ltd',
    category: 'Antibiotics', form: 'Tablet', strength: '500mg', packSize: '3 tablets/strip',
    mrp: 120, price: 95, gstRate: 12, stock: 300, lowStockThreshold: 30, unit: 'strips',
    minOrderQty: 5, hsnCode: '30041019', prescriptionRequired: true, isActive: true,
    description: 'Macrolide antibiotic for respiratory infections', tags: ['antibiotic', 'azithromycin', 'respiratory']
  },
  {
    name: 'Paracetamol 650mg', composition: 'Paracetamol (Acetaminophen)', manufacturer: 'GSK Pharma',
    category: 'Analgesics', form: 'Tablet', strength: '650mg', packSize: '15 tablets/strip',
    mrp: 18, price: 13, gstRate: 5, stock: 3000, lowStockThreshold: 200, unit: 'strips',
    minOrderQty: 50, hsnCode: '30049019', prescriptionRequired: false, isActive: true, isFeatured: true,
    description: 'Antipyretic and analgesic for fever and pain', tags: ['fever', 'pain', 'paracetamol', 'analgesic']
  },
  {
    name: 'Amlodipine 5mg', composition: 'Amlodipine Besylate', manufacturer: 'Torrent Pharma',
    category: 'Antihypertensives', form: 'Tablet', strength: '5mg', packSize: '10 tablets/strip',
    mrp: 42, price: 32, gstRate: 12, stock: 700, lowStockThreshold: 70, unit: 'strips',
    minOrderQty: 10, hsnCode: '30049099', prescriptionRequired: true, isActive: true,
    description: 'Calcium channel blocker for hypertension', tags: ['hypertension', 'blood pressure', 'cardiac']
  },
  {
    name: 'Vitamin D3 60000 IU', composition: 'Cholecalciferol', manufacturer: 'Abbott India',
    category: 'Vitamins & Supplements', form: 'Capsule', strength: '60000 IU', packSize: '4 capsules/pack',
    mrp: 145, price: 115, gstRate: 12, stock: 400, lowStockThreshold: 40, unit: 'packs',
    minOrderQty: 5, hsnCode: '30049099', prescriptionRequired: false, isActive: true, isFeatured: true,
    description: 'Vitamin D3 supplement for bone health', tags: ['vitamin d', 'supplement', 'bone health']
  },
  {
    name: 'Omeprazole 20mg', composition: 'Omeprazole', manufacturer: 'Alkem Laboratories',
    category: 'Gastrointestinal', form: 'Capsule', strength: '20mg', packSize: '10 capsules/strip',
    mrp: 38, price: 28, gstRate: 12, stock: 900, lowStockThreshold: 90, unit: 'strips',
    minOrderQty: 10, hsnCode: '30049099', prescriptionRequired: false, isActive: true,
    description: 'PPI for gastric ulcers and GERD', tags: ['antacid', 'ulcer', 'gerd']
  },
  {
    name: 'Salbutamol Inhaler 100mcg', composition: 'Salbutamol Sulfate', manufacturer: 'GSK Pharma',
    category: 'Respiratory', form: 'Inhaler', strength: '100mcg/puff', packSize: '200 puffs/inhaler',
    mrp: 280, price: 225, gstRate: 12, stock: 150, lowStockThreshold: 15, unit: 'inhalers',
    minOrderQty: 5, hsnCode: '30049099', prescriptionRequired: true, isActive: true,
    description: 'Bronchodilator for asthma and COPD', tags: ['asthma', 'inhaler', 'bronchodilator', 'respiratory']
  },
  {
    name: 'Insulin Glargine 100 IU', composition: 'Insulin Glargine', manufacturer: 'Sanofi India',
    category: 'Antidiabetics', form: 'Injection', strength: '100 IU/ml', packSize: '3ml cartridge',
    mrp: 850, price: 720, gstRate: 5, stock: 45, lowStockThreshold: 20, unit: 'cartridges',
    minOrderQty: 5, hsnCode: '30043910', prescriptionRequired: true, isActive: true,
    description: 'Long-acting basal insulin for type 1 and 2 diabetes', tags: ['insulin', 'diabetes', 'injection']
  },
  {
    name: 'Doxycycline 100mg', composition: 'Doxycycline Hyclate', manufacturer: 'Lupin Ltd',
    category: 'Antibiotics', form: 'Capsule', strength: '100mg', packSize: '10 capsules/strip',
    mrp: 65, price: 50, gstRate: 12, stock: 25, lowStockThreshold: 50, unit: 'strips',
    minOrderQty: 5, hsnCode: '30041019', prescriptionRequired: true, isActive: true,
    description: 'Tetracycline antibiotic for various infections', tags: ['antibiotic', 'doxycycline']
  },
  {
    name: 'Clonazepam 0.5mg', composition: 'Clonazepam', manufacturer: 'Sun Pharma',
    category: 'Neurology', form: 'Tablet', strength: '0.5mg', packSize: '10 tablets/strip',
    mrp: 28, price: 20, gstRate: 12, stock: 200, lowStockThreshold: 30, unit: 'strips',
    minOrderQty: 5, hsnCode: '30049099', prescriptionRequired: true, isActive: true,
    description: 'Benzodiazepine for seizures and anxiety', tags: ['neurology', 'seizure', 'anxiety']
  },
  {
    name: 'Betamethasone Cream 0.05%', composition: 'Betamethasone Valerate', manufacturer: 'Glaxo SmithKline',
    category: 'Dermatology', form: 'Cream', strength: '0.05%', packSize: '20g tube',
    mrp: 68, price: 52, gstRate: 12, stock: 350, lowStockThreshold: 35, unit: 'tubes',
    minOrderQty: 10, hsnCode: '30049099', prescriptionRequired: true, isActive: true,
    description: 'Topical corticosteroid for skin conditions', tags: ['dermatology', 'cream', 'skin']
  }
];

const seed = async () => {
  await connectDB();
  console.log('🌱 Starting seed...');

  // Clear existing data
  await Promise.all([
    User.deleteMany({}),
    Product.deleteMany({}),
    Order.deleteMany({})
  ]);
  console.log('🗑️  Cleared existing data');

  // Create admin
  const admin = await User.create({
    name: 'Prina Admin',
    email: 'admin@prinahealthcare.com',
    password: 'Admin@123',
    role: 'admin',
    status: 'approved',
    phone: '+91 98765 43210',
    businessName: 'Prina Healthcare',
    isActive: true
  });
  console.log('👤 Admin created: admin@prinahealthcare.com / Admin@123');

  // Create customers
  const customers = await User.insertMany([
    {
      name: 'Dr. Rajesh Sharma',
      email: 'rajesh@cityhospital.com',
      password: await bcrypt.hash('Customer@123', 12),
      role: 'customer', status: 'approved',
      businessName: 'City General Hospital',
      businessType: 'hospital',
      phone: '+91 98001 11111',
      gstin: '27AAXCH1234Q1ZA',
      licenseNumber: 'MH-DL-2019-001234',
      address: { street: '42 MG Road', city: 'Mumbai', state: 'Maharashtra', pincode: '400001' },
      approvedAt: new Date(), approvedBy: admin._id, isActive: true
    },
    {
      name: 'Dr. Priya Nair',
      email: 'priya@medicareclinic.com',
      password: await bcrypt.hash('Customer@123', 12),
      role: 'customer', status: 'approved',
      businessName: 'Medicare Clinic',
      businessType: 'clinic',
      phone: '+91 98002 22222',
      gstin: '32AAXCM5678Q1ZB',
      licenseNumber: 'KL-DL-2020-005678',
      address: { street: '15 Park Avenue', city: 'Kochi', state: 'Kerala', pincode: '682001' },
      approvedAt: new Date(), approvedBy: admin._id, isActive: true
    },
    {
      name: 'Suresh Patel',
      email: 'suresh@patelmeds.com',
      password: await bcrypt.hash('Customer@123', 12),
      role: 'customer', status: 'approved',
      businessName: 'Patel Medical Store',
      businessType: 'medical_store',
      phone: '+91 98003 33333',
      gstin: '24AAXCP9012Q1ZC',
      licenseNumber: 'GJ-DL-2018-009012',
      address: { street: '8 Station Road', city: 'Ahmedabad', state: 'Gujarat', pincode: '380001' },
      approvedAt: new Date(), approvedBy: admin._id, isActive: true
    },
    {
      name: 'Anita Reddy',
      email: 'anita@apollomed.com',
      password: await bcrypt.hash('Customer@123', 12),
      role: 'customer', status: 'pending',
      businessName: 'Apollo Medical Center',
      businessType: 'hospital',
      phone: '+91 98004 44444',
      address: { street: '22 Jubilee Hills', city: 'Hyderabad', state: 'Telangana', pincode: '500033' },
      isActive: true
    }
  ]);
  console.log('👥 Customers created');

  // Create products
  const createdProducts = await Product.insertMany(medicines.map(m => ({
    ...m,
    expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000 * 2),
    batchNumber: `BT${Math.floor(Math.random() * 90000 + 10000)}`
  })));
  console.log(`💊 ${createdProducts.length} medicines created`);

  // Create sample orders
  const statusList = ['pending', 'approved', 'processing', 'shipped', 'delivered'];
  for (let i = 0; i < 8; i++) {
    const customer = customers[i % 3]; // only approved customers
    const status = statusList[i % statusList.length];
    const p1 = createdProducts[i % createdProducts.length];
    const p2 = createdProducts[(i + 2) % createdProducts.length];

    const qty1 = (i + 1) * 10;
    const qty2 = (i + 2) * 5;
    const subtotal = p1.price * qty1 + p2.price * qty2;
    const gstTotal = (p1.price * qty1 * p1.gstRate / 100) + (p2.price * qty2 * p2.gstRate / 100);

    await Order.create({
      customer: customer._id,
      items: [
        {
          product: p1._id,
          productSnapshot: { name: p1.name, composition: p1.composition, manufacturer: p1.manufacturer, packSize: p1.packSize, hsnCode: p1.hsnCode },
          quantity: qty1, unitPrice: p1.price, gstRate: p1.gstRate, totalPrice: p1.price * qty1
        },
        {
          product: p2._id,
          productSnapshot: { name: p2.name, composition: p2.composition, manufacturer: p2.manufacturer, packSize: p2.packSize, hsnCode: p2.hsnCode },
          quantity: qty2, unitPrice: p2.price, gstRate: p2.gstRate, totalPrice: p2.price * qty2
        }
      ],
      subtotal, gstTotal, totalAmount: subtotal + gstTotal,
      status,
      isUrgent: i === 0,
      customerNotes: i === 0 ? 'URGENT - ICU requirement' : '',
      deliveryAddress: customer.address,
      paymentMethod: 'credit',
      statusHistory: [{ status: 'pending', timestamp: new Date(), note: 'Order placed' }],
      ...(status !== 'pending' ? { approvedBy: admin._id, approvedAt: new Date() } : {}),
      ...(status === 'delivered' ? { deliveredAt: new Date() } : {})
    });
  }
  console.log('📦 Sample orders created');

  console.log(`
╔══════════════════════════════════════════════════╗
║           Seed completed successfully!           ║
╠══════════════════════════════════════════════════╣
║  Admin:    admin@prinahealthcare.com             ║
║  Password: Admin@123                            ║
╠══════════════════════════════════════════════════╣
║  Customer: rajesh@cityhospital.com              ║
║  Customer: priya@medicareclinic.com             ║
║  Customer: suresh@patelmeds.com                 ║
║  Password: Customer@123 (all customers)         ║
╚══════════════════════════════════════════════════╝
  `);
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
