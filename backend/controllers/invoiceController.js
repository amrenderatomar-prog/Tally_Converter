import Invoice from '../models/Invoice.js';
import { isMongoDBConnected } from '../config/mongodb.js';

export async function createInvoice(invoiceData) {
  try {
    // Check database connection
    if (!isMongoDBConnected()) {
      console.log('Database not connected - skipping storage');
      return null;
    }

    // Validate required data
    if (!invoiceData || typeof invoiceData !== 'object') {
      throw new Error('Invalid invoice data: data must be an object');
    }

    // Extract and structure data for MongoDB
    const invoiceDoc = {
      // Basic identification
      invoiceNumber: invoiceData.invoice_details?.invoice_number || 
                     invoiceData.invoice_details?.bill_number || 
                     invoiceData.invoice_details?.voucher_number || 
                     invoiceData.invoice?.number || null,
      invoiceDate: parseInvoiceDate(
        invoiceData.invoice_details?.invoice_date || invoiceData.invoice?.date
      ),

      // Invoice type
      invoiceType: invoiceData.invoice_type || 'Unknown',
      tallyVoucherType: invoiceData.tally_voucher_type || null,

      // Party ledger
      partyLedger: invoiceData.party_ledger
        ? {
            name: invoiceData.party_ledger.name || null,
            gst: invoiceData.party_ledger.gst || invoiceData.party_ledger.gstin || null,
            address: invoiceData.party_ledger.address || null,
            phone: invoiceData.party_ledger.phone || invoiceData.party_ledger.contact || null,
            email: invoiceData.party_ledger.email || null,
            additionalInfo: extractAdditionalInfo(invoiceData.party_ledger, [
              'name',
              'gst',
              'gstin',
              'address',
              'phone',
              'contact',
              'email',
            ]),
          }
        : null,

      // Seller information
      seller: invoiceData.seller
        ? {
            name: invoiceData.seller.name || null,
            gst: invoiceData.seller.gst || invoiceData.seller.gstin || null,
            address: invoiceData.seller.address || null,
            additionalInfo: extractAdditionalInfo(invoiceData.seller, ['name', 'gst', 'gstin', 'address']),
          }
        : null,

      // Buyer information
      buyer: invoiceData.buyer
        ? {
            name: invoiceData.buyer.name || null,
            gst: invoiceData.buyer.gst || invoiceData.buyer.gstin || null,
            address: invoiceData.buyer.address || null,
            additionalInfo: extractAdditionalInfo(invoiceData.buyer, ['name', 'gst', 'gstin', 'address']),
          }
        : null,

      // Amounts
      amounts: {
        subtotal: parseAmount(invoiceData.amounts?.subtotal || invoiceData.amounts?.sub_total),
        taxAmount: parseAmount(invoiceData.amounts?.total_tax || invoiceData.amounts?.tax_amount),
        discount: parseAmount(invoiceData.amounts?.discount),
        grandTotal: parseAmount(
          invoiceData.amounts?.grand_total ||
            invoiceData.amounts?.total_amount ||
            invoiceData.amounts?.amount_payable
        ),
        amountPayable: parseAmount(invoiceData.amounts?.amount_payable),
        paidAmount: parseAmount(invoiceData.amounts?.paid_amount),
        dueAmount: parseAmount(invoiceData.amounts?.due_amount || invoiceData.amounts?.balance_due),
        additionalAmounts: extractAdditionalInfo(invoiceData.amounts, [
          'subtotal',
          'sub_total',
          'total_tax',
          'tax_amount',
          'discount',
          'grand_total',
          'total_amount',
          'amount_payable',
          'paid_amount',
          'due_amount',
          'balance_due',
        ]),
      },

      // Line items (handle line_items, items, charges, usage_charges)
      lineItems: parseLineItems(
        invoiceData.line_items || 
        invoiceData.items || 
        invoiceData.charges || 
        invoiceData.usage_charges || 
        []
      ),

      // Tax breakdown
      taxBreakdown: parseTaxBreakdown(invoiceData.tax_breakdown || invoiceData.taxes || []),

      // Store complete raw data (AI output)
      rawData: invoiceData,

      // OCR text if available
      ocrText: invoiceData.ocr_text || null,

      // Tally formatted data
      tallyFormattedData: invoiceData.tally_data || invoiceData.tally_format || null,

      // File metadata
      fileMetadata: {
        originalFilename: invoiceData.metadata?.filename || null,
        processedAt: new Date(),
        extractionMethod: invoiceData.metadata?.extractionMethod || 'Gemini Vision API',
        fileSize: invoiceData.metadata?.fileSize || null,
        mimeType: invoiceData.metadata?.mimeType || null,
      },

      // Validation
      validationStatus: invoiceData.validation_notes ? 'manual_review' : 'pending',
      validationNotes: invoiceData.validation_notes || null,

      // Processing status
      processingStatus: invoiceData.error ? 'failed' : 'completed',

      // Errors
      errors: invoiceData.error
        ? [
            {
              errorType: 'extraction_error',
              errorMessage: invoiceData.error,
              timestamp: new Date(),
            },
          ]
        : [],

      // Tags
      tags: generateTags(invoiceData),
    };

    // Create invoice in database
    const invoice = new Invoice(invoiceDoc);
    const savedInvoice = await invoice.save();

    console.log('✅ Invoice saved to MongoDB:', savedInvoice._id);
    return savedInvoice;
  } catch (error) {
    console.error('❌ Error saving invoice:', error.message);
    throw new Error(`Database save failed: ${error.message}`);
  }
}

/**
 * Get invoice by ID
 * @param {string} id - Invoice ID
 * @returns {Promise<Object>} Invoice document
 */
export async function getInvoiceById(id) {
  try {
    if (!isMongoDBConnected()) {
      throw new Error('Database not connected');
    }

    const invoice = await Invoice.findById(id).where('isDeleted').equals(false);

    if (!invoice) {
      throw new Error('Invoice not found');
    }

    return invoice;
  } catch (error) {
    console.error('❌ Error fetching invoice:', error.message);
    throw error;
  }
}

/**
 * Get all invoices with pagination and filtering
 * @param {Object} options - Query options
 * @returns {Promise<Object>} Paginated invoices
 */
export async function getAllInvoices(options = {}) {
  try {
    if (!isMongoDBConnected()) {
      throw new Error('Database not connected');
    }

    const {
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      invoiceType,
      startDate,
      endDate,
      search,
    } = options;

    // Build query filter
    const filter = { isDeleted: false };

    if (invoiceType) {
      filter.invoiceType = invoiceType;
    }

    if (startDate || endDate) {
      filter.invoiceDate = {};
      if (startDate) filter.invoiceDate.$gte = new Date(startDate);
      if (endDate) filter.invoiceDate.$lte = new Date(endDate);
    }

    if (search) {
      filter.$text = { $search: search };
    }

    // Calculate pagination
    const skip = (page - 1) * limit;
    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

    // Execute query with pagination
    const [invoices, total] = await Promise.all([
      Invoice.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      Invoice.countDocuments(filter),
    ]);

    return {
      invoices,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        limit,
      },
    };
  } catch (error) {
    console.error('❌ Error fetching invoices:', error.message);
    throw error;
  }
}

/**
 * Update invoice by ID
 * @param {string} id - Invoice ID
 * @param {Object} updateData - Data to update
 * @returns {Promise<Object>} Updated invoice
 */
export async function updateInvoice(id, updateData) {
  try {
    if (!isMongoDBConnected()) {
      throw new Error('Database not connected');
    }

    const invoice = await Invoice.findByIdAndUpdate(id, updateData, {
      new: true, // Return updated document
      runValidators: true, // Run schema validations
    }).where('isDeleted').equals(false);

    if (!invoice) {
      throw new Error('Invoice not found');
    }

    console.log('✅ Invoice updated:', invoice._id);
    return invoice;
  } catch (error) {
    console.error('❌ Error updating invoice:', error.message);
    throw error;
  }
}

/**
 * Soft delete invoice by ID
 * @param {string} id - Invoice ID
 * @returns {Promise<Object>} Deleted invoice
 */
export async function deleteInvoice(id) {
  try {
    if (!isMongoDBConnected()) {
      throw new Error('Database not connected');
    }

    const invoice = await Invoice.findById(id).where('isDeleted').equals(false);

    if (!invoice) {
      throw new Error('Invoice not found');
    }

    await invoice.softDelete();

    console.log('✅ Invoice soft deleted:', invoice._id);
    return invoice;
  } catch (error) {
    console.error('❌ Error deleting invoice:', error.message);
    throw error;
  }
}

/**
 * Permanently delete invoice by ID (hard delete)
 * @param {string} id - Invoice ID
 * @returns {Promise<Object>} Deleted invoice
 */
export async function permanentlyDeleteInvoice(id) {
  try {
    if (!isMongoDBConnected()) {
      throw new Error('Database not connected');
    }

    const invoice = await Invoice.findByIdAndDelete(id);

    if (!invoice) {
      throw new Error('Invoice not found');
    }

    console.log('✅ Invoice permanently deleted:', id);
    return invoice;
  } catch (error) {
    console.error('❌ Error permanently deleting invoice:', error.message);
    throw error;
  }
}

/**
 * Get invoice statistics
 * @returns {Promise<Object>} Statistics
 */
export async function getInvoiceStats() {
  try {
    if (!isMongoDBConnected()) {
      throw new Error('Database not connected');
    }

    const [totalCount, typeBreakdown, recentCount] = await Promise.all([
      Invoice.countDocuments({ isDeleted: false }),
      Invoice.aggregate([
        { $match: { isDeleted: false } },
        { $group: { _id: '$invoiceType', count: { $sum: 1 } } },
      ]),
      Invoice.countDocuments({
        isDeleted: false,
        createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      }),
    ]);

    return {
      totalInvoices: totalCount,
      recentInvoices: recentCount,
      byType: typeBreakdown,
    };
  } catch (error) {
    console.error('❌ Error fetching stats:', error.message);
    throw error;
  }
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Parse invoice date from various formats
 * @param {string|Date} dateString - Date string or Date object
 * @returns {Date|null} Parsed date
 */
function parseInvoiceDate(dateString) {
  if (!dateString) return null;
  if (dateString instanceof Date) return dateString;

  try {
    // Handle DD-MM-YYYY format (Indian invoices)
    if (typeof dateString === 'string' && dateString.includes('-')) {
      const parts = dateString.split('-');
      if (parts.length === 3 && parts[0].length <= 2) {
        // DD-MM-YYYY format
        const day = parseInt(parts[0]);
        const month = parseInt(parts[1]) - 1; // Month is 0-indexed
        const year = parseInt(parts[2]);
        const date = new Date(year, month, day);
        if (!isNaN(date.getTime())) return date;
      }
    }
    
    // Try standard Date parsing
    const date = new Date(dateString);
    return isNaN(date.getTime()) ? null : date;
  } catch (error) {
    return null;
  }
}

/**
 * Parse amount string to number
 * @param {string|number} amount - Amount value
 * @returns {number|null} Parsed amount
 */
function parseAmount(amount) {
  if (amount === null || amount === undefined) return null;
  if (typeof amount === 'number') return amount;

  // Remove currency symbols and commas
  const cleanAmount = String(amount).replace(/[₹$,\s]/g, '');
  const parsed = parseFloat(cleanAmount);

  return isNaN(parsed) ? null : parsed;
}

/**
 * Parse line items array
 * @param {Array} items - Line items
 * @returns {Array} Parsed line items
 */
function parseLineItems(items) {
  if (!Array.isArray(items)) return [];

  return items.map((item) => ({
    description: item.description || item.item || item.particulars || null,
    quantity: parseAmount(item.quantity || item.qty),
    rate: parseAmount(item.rate || item.price || item.unit_price),
    amount: parseAmount(item.amount || item.total),
    unit: item.unit || item.uom || null,
    hsnCode: item.hsn_code || item.hsn || null,
    taxRate: parseAmount(item.tax_rate || item.gst_rate),
    taxAmount: parseAmount(item.tax_amount || item.gst_amount),
    additionalFields: extractAdditionalInfo(item, [
      'description',
      'item',
      'particulars',
      'quantity',
      'qty',
      'rate',
      'price',
      'unit_price',
      'amount',
      'total',
      'unit',
      'uom',
      'hsn_code',
      'hsn',
      'tax_rate',
      'gst_rate',
      'tax_amount',
      'gst_amount',
    ]),
  }));
}

/**
 * Parse tax breakdown array
 * @param {Array} taxes - Tax breakdown
 * @returns {Array} Parsed taxes
 */
function parseTaxBreakdown(taxes) {
  if (!Array.isArray(taxes)) return [];

  return taxes.map((tax) => ({
    taxType: tax.tax_type || tax.type || null,
    taxRate: parseAmount(tax.tax_rate || tax.rate),
    taxableAmount: parseAmount(tax.taxable_amount || tax.amount),
    taxAmount: parseAmount(tax.tax_amount || tax.tax),
  }));
}

/**
 * Extract additional fields not in predefined list
 * @param {Object} obj - Source object
 * @param {Array} knownFields - List of known fields to exclude
 * @returns {Object} Additional fields
 */
function extractAdditionalInfo(obj, knownFields = []) {
  if (!obj || typeof obj !== 'object') return null;

  const additional = {};
  Object.keys(obj).forEach((key) => {
    if (!knownFields.includes(key) && obj[key] !== null && obj[key] !== undefined) {
      additional[key] = obj[key];
    }
  });

  return Object.keys(additional).length > 0 ? additional : null;
}

/**
 * Generate tags for invoice categorization
 * @param {Object} invoiceData - Invoice data
 * @returns {Array} Tags
 */
function generateTags(invoiceData) {
  const tags = [];

  if (invoiceData.invoice_type) {
    tags.push(invoiceData.invoice_type.toLowerCase().replace(/\s+/g, '-'));
  }

  if (invoiceData.tally_voucher_type) {
    tags.push(invoiceData.tally_voucher_type.toLowerCase().replace(/\s+/g, '-'));
  }

  return tags;
}
