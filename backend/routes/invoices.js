/**
 * Invoice Generation Routes
 * GET /api/invoices/:orderId - Generate and return PDF invoice
 */

const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const { protect, requireApproved } = require('../middleware/auth');

router.get('/:orderId', protect, requireApproved, async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId)
      .populate('customer', 'name email businessName businessType phone address gstin licenseNumber')
      .populate('items.product', 'name composition manufacturer hsnCode');

    if (!order) return res.status(404).json({ error: 'Order not found' });

    // Check access
    if (req.user.role === 'customer' && order.customer._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Only generate for approved+ orders
    if (['pending', 'rejected', 'cancelled'].includes(order.status)) {
      return res.status(400).json({ error: 'Invoice not available for this order status' });
    }

    const PDFDocument = require('pdfkit');
    const doc = new PDFDocument({ margin: 50, size: 'A4' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="Invoice-${order.orderNumber}.pdf"`);
    doc.pipe(res);

    // ── Header ──────────────────────────────────────────────────────────────
    doc.rect(0, 0, doc.page.width, 100).fill('#0f4c81');
    doc.fillColor('white')
      .fontSize(22)
      .font('Helvetica-Bold')
      .text('PRINA HEALTHCARE', 50, 30);
    doc.fillColor('#a8d4f0')
      .fontSize(9)
      .font('Helvetica')
      .text('B2B Pharmaceutical Distribution Agency', 50, 56);
    doc.fillColor('white')
      .fontSize(9)
      .text('Email: orders@prinahealthcare.com | Phone: +91 98765 43210', 50, 70);
    doc.fillColor('white')
      .fontSize(9)
      .text('GSTIN: 27AAXCP1234Q1ZB', 50, 84);

    // TAX INVOICE label
    doc.fillColor('white')
      .fontSize(14)
      .font('Helvetica-Bold')
      .text('TAX INVOICE', 400, 38, { align: 'right', width: 150 });

    doc.fillColor('#a8d4f0')
      .fontSize(9)
      .font('Helvetica')
      .text(`Invoice #: ${order.orderNumber}`, 400, 58, { align: 'right', width: 150 })
      .text(`Date: ${new Date(order.createdAt).toLocaleDateString('en-IN')}`, 400, 72, { align: 'right', width: 150 });

    doc.fillColor('#333333').fontSize(10).font('Helvetica');

    // ── Bill To ─────────────────────────────────────────────────────────────
    const y = 120;
    doc.fontSize(10).font('Helvetica-Bold').fillColor('#0f4c81').text('BILL TO:', 50, y);
    doc.fontSize(10).font('Helvetica').fillColor('#333')
      .text(order.customer.businessName || order.customer.name, 50, y + 16)
      .text(`Type: ${order.customer.businessType?.replace('_', ' ').toUpperCase() || 'N/A'}`, 50, y + 30)
      .text(`Contact: ${order.customer.name}`, 50, y + 44)
      .text(`Phone: ${order.customer.phone || 'N/A'}`, 50, y + 58)
      .text(`GSTIN: ${order.customer.gstin || 'N/A'}`, 50, y + 72)
      .text(`License: ${order.customer.licenseNumber || 'N/A'}`, 50, y + 86);

    // ── Order Details ────────────────────────────────────────────────────────
    doc.fontSize(10).font('Helvetica-Bold').fillColor('#0f4c81').text('ORDER DETAILS:', 350, y);
    doc.fontSize(10).font('Helvetica').fillColor('#333')
      .text(`Order No: ${order.orderNumber}`, 350, y + 16)
      .text(`Status: ${order.status.toUpperCase()}`, 350, y + 30)
      .text(`Payment: ${order.paymentMethod?.replace('_', ' ').toUpperCase()}`, 350, y + 44);

    if (order.deliveryAddress) {
      const addr = order.deliveryAddress;
      doc.text(`Ship To: ${[addr.street, addr.city, addr.state, addr.pincode].filter(Boolean).join(', ')}`, 350, y + 58, { width: 200 });
    }

    // ── Items Table ──────────────────────────────────────────────────────────
    const tableY = 250;
    const headers = ['#', 'Product / Composition', 'HSN', 'Qty', 'Unit Price', 'GST%', 'Amount'];
    const colX = [50, 75, 310, 355, 385, 435, 470];
    const colWidths = [20, 230, 40, 25, 45, 30, 75];

    // Table header
    doc.rect(50, tableY, 510, 22).fill('#0f4c81');
    headers.forEach((h, i) => {
      doc.fillColor('white').fontSize(8).font('Helvetica-Bold')
        .text(h, colX[i], tableY + 7, { width: colWidths[i], align: i === 1 ? 'left' : 'center' });
    });

    // Table rows
    let rowY = tableY + 22;
    order.items.forEach((item, idx) => {
      const bg = idx % 2 === 0 ? '#f8fbff' : '#ffffff';
      doc.rect(50, rowY, 510, 30).fill(bg);

      const snap = item.productSnapshot;
      doc.fillColor('#222').fontSize(8).font('Helvetica')
        .text(String(idx + 1), colX[0], rowY + 5, { width: colWidths[0], align: 'center' })
        .text(snap?.name || 'N/A', colX[1], rowY + 4, { width: colWidths[1] - 5 })
        .text(snap?.composition || '', colX[1], rowY + 15, { width: colWidths[1] - 5, fontSize: 7 });

      doc.fontSize(8)
        .text(snap?.hsnCode || '-', colX[2], rowY + 11, { width: colWidths[2], align: 'center' })
        .text(String(item.quantity), colX[3], rowY + 11, { width: colWidths[3], align: 'center' })
        .text(`₹${item.unitPrice.toFixed(2)}`, colX[4], rowY + 11, { width: colWidths[4], align: 'center' })
        .text(`${item.gstRate}%`, colX[5], rowY + 11, { width: colWidths[5], align: 'center' })
        .text(`₹${item.totalPrice.toFixed(2)}`, colX[6], rowY + 11, { width: colWidths[6], align: 'right' });

      rowY += 30;
    });

    // ── Summary ──────────────────────────────────────────────────────────────
    rowY += 10;
    const summaryX = 380;

    const summaryRows = [
      ['Subtotal:', `₹${order.subtotal.toFixed(2)}`],
      ['GST Total:', `₹${order.gstTotal.toFixed(2)}`],
      ['Shipping:', `₹${(order.shippingCharge || 0).toFixed(2)}`],
      ['Discount:', `-₹${(order.discount || 0).toFixed(2)}`]
    ];

    summaryRows.forEach(([label, val]) => {
      doc.fontSize(9).font('Helvetica').fillColor('#444')
        .text(label, summaryX, rowY, { width: 90 })
        .text(val, summaryX + 90, rowY, { width: 80, align: 'right' });
      rowY += 16;
    });

    // Total row
    doc.rect(summaryX - 5, rowY, 175, 24).fill('#0f4c81');
    doc.fillColor('white').fontSize(11).font('Helvetica-Bold')
      .text('TOTAL:', summaryX, rowY + 6, { width: 90 })
      .text(`₹${order.totalAmount.toFixed(2)}`, summaryX + 90, rowY + 6, { width: 80, align: 'right' });

    // ── Notes ────────────────────────────────────────────────────────────────
    if (order.customerNotes) {
      rowY += 40;
      doc.fontSize(9).font('Helvetica-Bold').fillColor('#0f4c81').text('Notes:', 50, rowY);
      doc.fontSize(9).font('Helvetica').fillColor('#555').text(order.customerNotes, 50, rowY + 14, { width: 300 });
    }

    // ── Footer ───────────────────────────────────────────────────────────────
    doc.rect(0, doc.page.height - 60, doc.page.width, 60).fill('#f0f7ff');
    doc.fillColor('#0f4c81').fontSize(8).font('Helvetica')
      .text('Thank you for choosing Prina Healthcare. This is a computer-generated invoice.', 50, doc.page.height - 45, { align: 'center', width: 500 })
      .text('For queries: orders@prinahealthcare.com | +91 98765 43210', 50, doc.page.height - 30, { align: 'center', width: 500 });

    doc.end();

    // Mark invoice as generated
    await Order.findByIdAndUpdate(req.params.orderId, {
      invoiceGenerated: true,
      invoiceGeneratedAt: new Date()
    });

  } catch (error) {
    console.error('Invoice error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
