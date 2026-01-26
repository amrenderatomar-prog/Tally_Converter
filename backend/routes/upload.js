import express from 'express';
import upload from '../middleware/upload.js';
import fs from 'fs';
import { extractInvoiceDataFromImage } from '../utils/aiExtractor.js';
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
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }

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

        // Step 2: Save to MongoDB database (non-blocking - runs in background)
        let databaseId = null;
        const dbSavePromise = createInvoice(invoiceData)
            .then(record => {
                databaseId = record?._id;
                console.log('✅ Invoice saved to MongoDB (async):', databaseId);
            })
            .catch(dbError => {
                console.warn('⚠️  Database save failed (async):', dbError.message);
            });

        // Step 3: Clean up uploaded file
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            console.log('🗑️  Cleaned up temporary file');
        }

        // Step 4: Return success response immediately (don't wait for DB save)
        res.status(200).json({
            success: true,
            message: 'Invoice processed successfully using Vision AI',
            data: invoiceData,
            metadata: {
                filename: req.file.originalname,
                processedAt: new Date().toISOString(),
                extractionMethod: 'Gemini Vision API',
                databaseId: null  // Will be saved async
            }
        });

    } catch (error) {
        console.error('❌ Upload route error:', error.message);

        // Clean up file on error
        if (filePath && fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        return res.status(500).json({
            success: false,
            error: error.message || 'Failed to process invoice',
            details: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
});

/**
 * POST /api/upload/batch
 * Upload multiple invoice images and process them with concurrency control
 */
router.post('/upload/batch', upload.array('invoices', 10), async (req, res) => {
    const uploadedFiles = req.files || [];

    try {
        // Check if files were uploaded
        if (!uploadedFiles || uploadedFiles.length === 0) {
            return res.status(400).json({
                success: false,
                error: 'No files uploaded. Please select at least one invoice image.'
            });
        }

        console.log(`📦 Batch upload: ${uploadedFiles.length} files received`);

        const results = [];
        const concurrency = 3; // Process 3 invoices at a time
        const processing = new Set();

        // Process files with concurrency control
        for (const file of uploadedFiles) {
            // Wait if we've reached concurrency limit
            while (processing.size >= concurrency) {
                await Promise.race(processing);
            }

            const processPromise = (async () => {
                let filePath = file.path;
                try {
                    console.log(`🔄 Processing: ${file.originalname}`);

                    // Extract data using Gemini Vision API
                    const invoiceData = await extractInvoiceDataFromImage(filePath);

                    // Check for errors
                    if (!invoiceData || invoiceData.invoice_type === 'Error' || invoiceData.error) {
                        // Clean up file
                        if (fs.existsSync(filePath)) {
                            fs.unlinkSync(filePath);
                        }

                        return {
                            success: false,
                            filename: file.originalname,
                            error: invoiceData?.error || 'Extraction failed',
                            errorType: 'EXTRACTION_ERROR'
                        };
                    }

                    // Add metadata
                    invoiceData.metadata = {
                        filename: file.originalname,
                        fileSize: file.size,
                        mimeType: file.mimetype,
                        extractionMethod: 'Gemini Vision API'
                    };

                    // Save to database
                    let savedRecord = null;
                    try {
                        savedRecord = await createInvoice(invoiceData);
                    } catch (dbError) {
                        console.warn(`⚠️  Database save failed for ${file.originalname}:`, dbError.message);
                    }

                    // Clean up file
                    if (fs.existsSync(filePath)) {
                        fs.unlinkSync(filePath);
                    }

                    console.log(`✅ Completed: ${file.originalname}`);

                    return {
                        success: true,
                        filename: file.originalname,
                        data: invoiceData,
                        databaseId: savedRecord?._id || null
                    };
                } catch (error) {
                    console.error(`❌ Error processing ${file.originalname}:`, error.message);

                    // Clean up file on error
                    if (filePath && fs.existsSync(filePath)) {
                        fs.unlinkSync(filePath);
                    }

                    return {
                        success: false,
                        filename: file.originalname,
                        error: error.message,
                        errorType: 'PROCESSING_ERROR'
                    };
                }
            })();

            processing.add(processPromise);

            // When done, remove from processing set and add to results
            processPromise.finally(() => {
                processing.delete(processPromise);
            });

            processPromise.then(result => results.push(result));
        }

        // Wait for all processing to complete
        await Promise.all(Array.from(processing));

        // Calculate statistics
        const successful = results.filter(r => r.success).length;
        const failed = results.filter(r => !r.success).length;

        console.log(`📊 Batch processing complete: ${successful} successful, ${failed} failed`);

        return res.status(200).json({
            success: true,
            message: `Batch processing complete: ${successful}/${uploadedFiles.length} invoices processed successfully`,
            summary: {
                total: uploadedFiles.length,
                successful,
                failed
            },
            results,
            processedAt: new Date().toISOString()
        });

    } catch (error) {
        console.error('❌ Batch upload error:', error.message);

        // Clean up all uploaded files on error
        uploadedFiles.forEach(file => {
            if (file.path && fs.existsSync(file.path)) {
                try {
                    fs.unlinkSync(file.path);
                } catch (e) {
                    console.error(`Failed to cleanup ${file.path}:`, e.message);
                }
            }
        });

        return res.status(500).json({
            success: false,
            error: error.message || 'Batch processing failed',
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
