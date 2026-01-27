import mongoose from 'mongoose';

/**
 * Invoice Model
 * Stores complete invoice data with flexible schema for AI-generated JSON
 * Optimized for dynamic invoice types (sales, purchase, utility bills, etc.)
 */

const invoiceSchema = new mongoose.Schema(
  {
    // Basic invoice identification
    invoiceNumber: {
      type: String,
      trim: true,
      index: true, // Index for quick lookups
    },

    invoiceDate: {
      type: Date,
      index: true,
    },

    // Invoice type metadata
    invoiceType: {
      type: String,
      required: true,
      enum: [
        'Sales Invoice',
        'Sales Invoice - B2B',
        'Sales Invoice - B2C',
        'Purchase Invoice',
        'Retail Invoice',
        'Retail Receipt',
        'Tax Invoice',
        'Proforma Invoice',
        'Electricity Bill',
        'Water Bill',
        'Utility Bill - Water',
        'Utility Bill - LPG',
        'Gas Bill',
        'Telecom Bill',
        'Telecom Bill - Mobile',
        'Phone Bill',
        'Internet Bill',
        'Credit Note',
        'Debit Note',
        'Receipt',
        'Payment Receipt',
        'Cash Receipt',
        'Payment',
        'Delivery Challan',
        'Estimate',
        'Quotation',
        'Unknown',
        'Other',
      ],
      default: 'Unknown',
      index: true,
    },

    // Tally-specific metadata
    tallyVoucherType: {
      type: String,
      enum: [
        'Sales',
        'Purchase',
        'Payment',
        'Receipt',
        'Journal',
        'Contra',
        'Credit Note',
        'Debit Note',
        null,
      ],
    },

    // Party/Ledger information
    partyLedger: {
      name: { type: String, trim: true, index: true },
      gst: { type: String, trim: true },
      address: { type: String, trim: true },
      phone: { type: String, trim: true },
      email: { type: String, trim: true },
      // Additional party fields stored dynamically
      additionalInfo: mongoose.Schema.Types.Mixed,
    },

    // Seller information (for purchase invoices)
    seller: {
      name: { type: String, trim: true },
      gst: { type: String, trim: true },
      address: { type: String, trim: true },
      // Additional seller fields
      additionalInfo: mongoose.Schema.Types.Mixed,
    },

    // Buyer information (for sales invoices)
    buyer: {
      name: { type: String, trim: true },
      gst: { type: String, trim: true },
      address: { type: String, trim: true },
      // Additional buyer fields
      additionalInfo: mongoose.Schema.Types.Mixed,
    },

    // Amount summary
    amounts: {
      subtotal: { type: Number },
      taxAmount: { type: Number },
      discount: { type: Number },
      grandTotal: { type: Number, index: true },
      amountPayable: { type: Number },
      paidAmount: { type: Number },
      dueAmount: { type: Number },
      // Additional amount fields stored dynamically
      additionalAmounts: mongoose.Schema.Types.Mixed,
    },

    // Line items (flexible structure for any invoice type)
    lineItems: [
      {
        description: { type: String },
        quantity: { type: Number },
        rate: { type: Number },
        amount: { type: Number },
        unit: { type: String },
        hsnCode: { type: String },
        taxRate: { type: Number },
        taxAmount: { type: Number },
        // Additional item fields stored dynamically
        additionalFields: mongoose.Schema.Types.Mixed,
      },
    ],

    // Tax breakdown
    taxBreakdown: [
      {
        taxType: { type: String }, // GST, CGST, SGST, IGST, VAT, etc.
        taxRate: { type: Number },
        taxableAmount: { type: Number },
        taxAmount: { type: Number },
      },
    ],

    // Complete raw data from AI (fully flexible)
    rawData: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },

    // OCR raw text (if available)
    ocrText: {
      type: String,
    },

    // Tally formatted data (structured for Tally import)
    tallyFormattedData: {
      type: mongoose.Schema.Types.Mixed,
    },

    // File metadata
    fileMetadata: {
      originalFilename: { type: String },
      processedAt: { type: Date, default: Date.now },
      extractionMethod: {
        type: String,
        enum: ['Gemini Vision API', 'OCR + Gemini', 'Manual', 'Automated Test Suite'],
        default: 'Gemini Vision API',
      },
      fileSize: { type: Number }, // in bytes
      mimeType: { type: String },
    },

    // Validation and status
    validationStatus: {
      type: String,
      enum: ['pending', 'validated', 'failed', 'manual_review'],
      default: 'pending',
      index: true,
    },

    validationNotes: {
      type: String,
    },

    // Processing status
    processingStatus: {
      type: String,
      enum: ['processing', 'completed', 'failed'],
      default: 'completed',
      index: true,
    },

    // Error tracking
    errors: [
      {
        errorType: { type: String },
        errorMessage: { type: String },
        timestamp: { type: Date, default: Date.now },
      },
    ],

    // User-defined tags for categorization
    tags: [
      {
        type: String,
        trim: true,
      },
    ],

    // Soft delete flag
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },

    deletedAt: {
      type: Date,
    },
  },
  {
    timestamps: true, // Automatically add createdAt and updatedAt fields
    strict: false, // Allow additional fields not defined in schema (for dynamic AI data)
  }
);

// Compound indexes for common query patterns
invoiceSchema.index({ invoiceNumber: 1, invoiceDate: -1 });
invoiceSchema.index({ 'partyLedger.name': 1, invoiceDate: -1 });
invoiceSchema.index({ invoiceType: 1, createdAt: -1 });
invoiceSchema.index({ createdAt: -1 }); // For sorting by recent
invoiceSchema.index({ isDeleted: 1, createdAt: -1 }); // For filtering active records

// Text index for full-text search
invoiceSchema.index({
  invoiceNumber: 'text',
  'partyLedger.name': 'text',
  'seller.name': 'text',
  'buyer.name': 'text',
  ocrText: 'text',
});

// Virtual for display ID
invoiceSchema.virtual('displayId').get(function () {
  return this._id.toString().slice(-8).toUpperCase();
});

// Pre-save middleware to update deletedAt timestamp
invoiceSchema.pre('save', function (next) {
  if (this.isModified('isDeleted') && this.isDeleted) {
    this.deletedAt = new Date();
  }
  next();
});

// Instance method to soft delete
invoiceSchema.methods.softDelete = async function () {
  this.isDeleted = true;
  this.deletedAt = new Date();
  return await this.save();
};

// Instance method to restore soft deleted document
invoiceSchema.methods.restore = async function () {
  this.isDeleted = false;
  this.deletedAt = null;
  return await this.save();
};

// Static method to find active invoices (not deleted)
invoiceSchema.statics.findActive = function (filter = {}) {
  return this.find({ ...filter, isDeleted: false });
};

// Static method to find by invoice number
invoiceSchema.statics.findByInvoiceNumber = function (invoiceNumber) {
  return this.findOne({ invoiceNumber, isDeleted: false });
};

// Ensure virtuals are included when converting to JSON
invoiceSchema.set('toJSON', { virtuals: true });
invoiceSchema.set('toObject', { virtuals: true });

const Invoice = mongoose.model('Invoice', invoiceSchema);

export default Invoice;
