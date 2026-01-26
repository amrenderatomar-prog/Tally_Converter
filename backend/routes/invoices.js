import express from 'express';
import {
  getAllInvoices,
  getInvoiceById,
  updateInvoice,
  deleteInvoice,
  permanentlyDeleteInvoice,
  getInvoiceStats,
} from '../controllers/invoiceController.js';
import { isMongoDBConnected } from '../config/mongodb.js';

const router = express.Router();

/**
 * GET /api/invoices
 * Get all invoices with pagination and filtering
 * Query params:
 *   - page: Page number (default: 1)
 *   - limit: Items per page (default: 10)
 *   - sortBy: Field to sort by (default: createdAt)
 *   - sortOrder: asc or desc (default: desc)
 *   - invoiceType: Filter by invoice type
 *   - startDate: Filter by start date
 *   - endDate: Filter by end date
 *   - search: Full-text search
 */
router.get('/', async (req, res) => {
  try {
    // Check if database is connected
    if (!isMongoDBConnected()) {
      return res.status(200).json({
        success: false,
        error: 'Database is not configured. Invoice history is not available.',
        data: {
          invoices: [],
          pagination: {
            currentPage: 1,
            totalPages: 0,
            totalItems: 0,
            itemsPerPage: 10,
            hasNextPage: false,
            hasPrevPage: false
          }
        }
      });
    }

    const options = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 10,
      sortBy: req.query.sortBy || 'createdAt',
      sortOrder: req.query.sortOrder || 'desc',
      invoiceType: req.query.invoiceType,
      startDate: req.query.startDate,
      endDate: req.query.endDate,
      search: req.query.search,
    };

    const result = await getAllInvoices(options);

    res.status(200).json({
      success: true,
      data: result.invoices,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error('❌ Get invoices error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch invoices',
      message: error.message,
    });
  }
});

/**
 * GET /api/invoices/stats
 * Get invoice statistics
 */
router.get('/stats', async (req, res) => {
  try {
    const stats = await getInvoiceStats();

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error('❌ Get stats error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch statistics',
      message: error.message,
    });
  }
});

/**
 * GET /api/invoices/:id
 * Get invoice by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId format
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid invoice ID format',
      });
    }

    const invoice = await getInvoiceById(id);

    res.status(200).json({
      success: true,
      data: invoice,
    });
  } catch (error) {
    console.error('❌ Get invoice error:', error.message);

    if (error.message === 'Invoice not found') {
      return res.status(404).json({
        success: false,
        error: 'Invoice not found',
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to fetch invoice',
      message: error.message,
    });
  }
});

/**
 * PUT /api/invoices/:id
 * Update invoice by ID
 */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Validate MongoDB ObjectId format
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid invoice ID format',
      });
    }

    // Prevent updating certain protected fields
    const protectedFields = ['_id', 'createdAt'];
    protectedFields.forEach((field) => delete updateData[field]);

    const updatedInvoice = await updateInvoice(id, updateData);

    res.status(200).json({
      success: true,
      message: 'Invoice updated successfully',
      data: updatedInvoice,
    });
  } catch (error) {
    console.error('❌ Update invoice error:', error.message);

    if (error.message === 'Invoice not found') {
      return res.status(404).json({
        success: false,
        error: 'Invoice not found',
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to update invoice',
      message: error.message,
    });
  }
});

/**
 * DELETE /api/invoices/:id
 * Soft delete invoice by ID
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId format
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid invoice ID format',
      });
    }

    const deletedInvoice = await deleteInvoice(id);

    res.status(200).json({
      success: true,
      message: 'Invoice deleted successfully',
      data: deletedInvoice,
    });
  } catch (error) {
    console.error('❌ Delete invoice error:', error.message);

    if (error.message === 'Invoice not found') {
      return res.status(404).json({
        success: false,
        error: 'Invoice not found',
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to delete invoice',
      message: error.message,
    });
  }
});

/**
 * DELETE /api/invoices/:id/permanent
 * Permanently delete invoice by ID (hard delete)
 */
router.delete('/:id/permanent', async (req, res) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId format
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid invoice ID format',
      });
    }

    const deletedInvoice = await permanentlyDeleteInvoice(id);

    res.status(200).json({
      success: true,
      message: 'Invoice permanently deleted',
      data: deletedInvoice,
    });
  } catch (error) {
    console.error('❌ Permanent delete error:', error.message);

    if (error.message === 'Invoice not found') {
      return res.status(404).json({
        success: false,
        error: 'Invoice not found',
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to permanently delete invoice',
      message: error.message,
    });
  }
});

export default router;
