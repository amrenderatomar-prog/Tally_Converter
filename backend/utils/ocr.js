import Tesseract from 'tesseract.js';
import fs from 'fs';
import sharp from 'sharp';
import path from 'path';

/**
 * Preprocess image for better OCR results
 * @param {string} imagePath - Original image path
 * @returns {Promise<string>} Path to preprocessed image
 */
async function preprocessImage(imagePath) {
    try {
        const processedPath = imagePath.replace(/(\.[^.]+)$/, '_processed$1');
        
        await sharp(imagePath)
            .resize(3000, 3000, { // Upscale for better OCR
                fit: 'inside',
                withoutEnlargement: false
            })
            .grayscale() // Convert to grayscale
            .normalize() // Normalize contrast
            .sharpen() // Sharpen the image
            .threshold(128) // Binarization for better text detection
            .toFile(processedPath);
        
        console.log('🎨 Image preprocessed for OCR');
        return processedPath;
    } catch (error) {
        console.warn('⚠️  Image preprocessing failed, using original:', error.message);
        return imagePath;
    }
}

export async function extractTextFromImage(imagePath) {
    let processedImagePath = null;
    
    try {
        console.log('Starting OCR processing...');

        // Verify file exists
        if (!fs.existsSync(imagePath)) {
            throw new Error('Image file not found');
        }

        // Preprocess image for better OCR
        processedImagePath = await preprocessImage(imagePath);

        // Perform OCR with enhanced configuration
        const result = await Tesseract.recognize(
            processedImagePath,
            'eng', // Language: English
            {
                logger: (m) => {
                    // Log progress
                    if (m.status === 'recognizing text') {
                        console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`);
                    }
                },
                tessedit_pageseg_mode: Tesseract.PSM.AUTO, // Auto page segmentation
                preserve_interword_spaces: '1',
                tessedit_char_whitelist: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,:/-() ',
            }
        );

        const extractedText = result.data.text.trim();

        console.log('✅ OCR completed successfully');
        console.log(`📊 Extracted ${extractedText.length} characters`);
        console.log(`📊 Confidence: ${Math.round(result.data.confidence)}%`);

        if (!extractedText || extractedText.length < 10) {
            console.warn('⚠️  Very little text extracted, trying fallback...');
            // Try without preprocessing
            const fallbackResult = await Tesseract.recognize(imagePath, 'eng');
            const fallbackText = fallbackResult.data.text.trim();
            
            if (fallbackText.length > extractedText.length) {
                console.log('✅ Fallback extraction yielded better results');
                return fallbackText;
            }
        }

        // Clean up processed image
        if (processedImagePath !== imagePath && fs.existsSync(processedImagePath)) {
            fs.unlinkSync(processedImagePath);
        }

        if (!extractedText || extractedText.length < 10) {
            throw new Error('No text could be extracted from the image. Please ensure the image is clear and contains readable text.');
        }

        return extractedText;
    } catch (error) {
        console.error('❌ OCR Error:', error.message);
        
        // Clean up processed image on error
        if (processedImagePath && processedImagePath !== imagePath && fs.existsSync(processedImagePath)) {
            try {
                fs.unlinkSync(processedImagePath);
            } catch (e) {
                // Ignore cleanup errors
            }
        }
        
        throw new Error(`OCR processing failed: ${error.message}`);
    }
}

/**
 * Clean up uploaded file
 * @param {string} filePath - Path to file to delete
 */
export function cleanupFile(filePath) {
    try {
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            console.log('🗑️  Cleaned up temporary file');
        }
    } catch (error) {
        console.error('Warning: Could not delete temporary file:', error.message);
    }
}

export default { extractTextFromImage, cleanupFile };
