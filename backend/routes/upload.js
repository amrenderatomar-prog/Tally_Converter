import express from 'express';
import upload from '../middleware/upload.js';
import { extractTextFromImage, cleanupFile } from '../utils/ocr.js';
import { extractInvoiceData, extractInvoiceDataFromImage } from '../utils/aiExtractor.js';
import { createInvoice } from '../controllers/invoiceController.js';

const router = express.Router();

/**
 * POST /api/upload
 * Upload invoice image, extract data using Gemini Vision API
 */
router.post('/upload', upload.single('invoice'), async (req, res) => {
    let filePath = null;

    try {
        // Check if file was uploaded
        if (!req.file) {
            return res.status(400).json({
                success: false,
                error: 'No file uploaded. Please select an invoice image.'
            });
        }

        filePath = req.file.path;
        console.log('📁 File uploaded:', req.file.filename);

        // Step 1: Extract data using Gemini Vision API (bypassing OCR)
        console.log('🔮 Using Gemini Vision API for direct image analysis...');
        const invoiceData = await extractInvoiceDataFromImage(filePath);

        // Check if extraction failed (quota exceeded or other API errors)
        if (!invoiceData || invoiceData.invoice_type === 'Error' || invoiceData.error) {
            // Clean up file
            cleanupFile(filePath);
            
            // Return error response without trying to save to database
            return res.status(503).json({
                success: false,
                error: invoiceData?.error || 'AI extraction failed. Please try again later.',
                errorType: 'API_QUOTA_EXCEEDED',
                message: 'Google Gemini API quota exceeded. Please try again in a few minutes or upgrade your API plan.',
                retryAfter: 60 // seconds
            });
        }

        // Add file metadata to invoice data
        invoiceData.metadata = {
            filename: req.file.originalname,
            fileSize: req.file.size,
            mimeType: req.file.mimetype,
            extractionMethod: 'Gemini Vision API'
        };

        // Step 2: Save to MongoDB database
        let savedRecord = null;
        try {
            savedRecord = await createInvoice(invoiceData);
        } catch (dbError) {
            console.warn('⚠️  Database save failed, continuing without persistence:', dbError.message);
        }

        // Step 3: Clean up uploaded file
        cleanupFile(filePath);

        // Step 4: Return success response
        return res.status(200).json({
            success: true,
            message: 'Invoice processed successfully using Vision AI',
            data: invoiceData,
            metadata: {
                filename: req.file.originalname,
                processedAt: new Date().toISOString(),
                extractionMethod: 'Gemini Vision API',
                databaseId: savedRecord?._id || null
            }
        });

    } catch (error) {
        console.error('❌ Upload route error:', error.message);

        // Clean up file on error
        if (filePath) {
            cleanupFile(filePath);
        }

        return res.status(500).json({
            success: false,
            error: error.message || 'Failed to process invoice',
            details: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
});

/**
 * GET /api/health
 * Health check endpoint
 */
router.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Invoice Tally API is running',
        timestamp: new Date().toISOString()
    });
});

export default router;
