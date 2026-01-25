import { getGeminiModel, SYSTEM_PROMPT } from '../config/gemini.js';
import fs from 'fs';


export async function extractInvoiceDataFromImage(imagePath) {
    try {
        console.log('🤖 Starting AI Vision extraction...');

        if (!fs.existsSync(imagePath)) {
            throw new Error('Image file not found');
        }

        const model = getGeminiModel();

        // Read image file
        const imageBuffer = fs.readFileSync(imagePath);
        const base64Image = imageBuffer.toString('base64');
        
        // Determine mime type from file extension
        const mimeType = imagePath.toLowerCase().endsWith('.png') ? 'image/png' : 'image/jpeg';

        console.log('📸 Image loaded, size:', Math.round(imageBuffer.length / 1024), 'KB');

        // Construct the vision prompt
        const visionPrompt = `${SYSTEM_PROMPT}

Analyze this invoice/bill image and extract ALL information visible in the image.
Look carefully at:
- Company/Service provider name and logo
- Consumer/Customer details (name, ID, account number, meter number)
- Invoice/Bill number and dates
- Meter readings (if electricity/water/gas bill)
- All line items and charges
- Tax breakdown
- Total amounts
- Payment details

Extract EVERY field you can see in the image, even if partially visible.
Return ONLY the JSON data, no explanations.`;

        // Generate content with image
        const result = await model.generateContent([
            visionPrompt,
            {
                inlineData: {
                    data: base64Image,
                    mimeType: mimeType
                }
            }
        ]);

        const response = await result.response;
        let text = response.text();

        console.log('📄 Raw AI Response (first 300 chars):', text.substring(0, 300));

        // Clean the response
        text = text.trim();
        
        if (text.startsWith('```')) {
            text = text.replace(/^```(?:json)?\n?/i, '');
            text = text.replace(/\n?```$/, '');
            text = text.trim();
        }

        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            text = jsonMatch[0];
        }

        console.log('🧹 Cleaned Response (first 200 chars):', text.substring(0, 200));

        // Parse JSON
        let invoiceData;
        try {
            invoiceData = JSON.parse(text);
        } catch (parseError) {
            console.error('❌ JSON Parse Error:', parseError.message);
            console.error('📋 Full response length:', text.length);
            console.error('📋 First 500 chars:', text.substring(0, 500));
            console.error('📋 Last 500 chars:', text.substring(Math.max(0, text.length - 500)));
            throw new Error(`AI returned invalid JSON: ${parseError.message}`);
        }

        // Validate the structure
        if (!invoiceData || typeof invoiceData !== 'object') {
            throw new Error('Invalid invoice data structure');
        }

        // Basic validation
        const essentialKeys = ['invoice_type', 'invoice_details', 'amounts'];
        const missingEssential = essentialKeys.filter(key => !(key in invoiceData));

        if (missingEssential.length > 0) {
            console.warn('⚠️  Missing essential keys:', missingEssential);
            missingEssential.forEach(key => {
                if (key === 'invoice_type') {
                    invoiceData[key] = 'Unknown';
                } else {
                    invoiceData[key] = {};
                }
            });
        }

        console.log('✅ AI Vision extraction completed successfully');
        console.log('📊 Invoice Type:', invoiceData.invoice_type || 'Unknown');
        console.log('📊 Tally Voucher Type:', invoiceData.tally_voucher_type || 'Not specified');
        console.log('📊 Party:', invoiceData.party_ledger?.name || 'Unknown');
        console.log('📊 Total Amount:', invoiceData.amounts?.amount_payable || invoiceData.amounts?.grand_total || invoiceData.amounts?.total_amount || 'Unknown');
        
        return invoiceData;

    } catch (error) {
        console.error('❌ AI Vision Extraction Error:', error.message);

        // Check if it's a quota error
        if (error.message?.includes('quota') || error.message?.includes('429')) {
            return {
                error: 'API quota exceeded. Please wait a few minutes and try again.',
                errorType: 'QUOTA_EXCEEDED',
                invoice_type: 'Error',
                details: error.message
            };
        }

        // Generic error
        return {
            error: error.message || 'Vision extraction failed',
            errorType: 'EXTRACTION_ERROR',
            invoice_type: 'Error',
            details: error.message
        };
    }
}

/**
 * Extract structured invoice data using Gemini AI (OCR fallback method)
 * @param {string} ocrText - Text extracted from OCR
 * @returns {Promise<Object>} Structured invoice data
 */
export async function extractInvoiceData(ocrText) {
    try {
        console.log('🤖 Starting AI extraction...');

        if (!ocrText || ocrText.trim().length === 0) {
            throw new Error('OCR text is empty');
        }

        const model = getGeminiModel();

        // Construct the user prompt
        const userPrompt = `Extract invoice details from this OCR text and convert to Tally format:\n\n${ocrText}`;

        // Combine system and user prompts
        const fullPrompt = `${SYSTEM_PROMPT}\n\n${userPrompt}`;

        // Generate content
        const result = await model.generateContent(fullPrompt);
        const response = await result.response;
        let text = response.text();

        console.log('📄 Raw AI Response:', text);

        // Clean the response - remove markdown code blocks if present
        text = text.trim();
        
        // Remove markdown code blocks
        if (text.startsWith('```')) {
            text = text.replace(/^```(?:json)?\n?/i, '');
            text = text.replace(/\n?```$/, '');
            text = text.trim();
        }

        // Find JSON object if there's extra text
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            text = jsonMatch[0];
        }

        console.log('🧹 Cleaned Response (first 200 chars):', text.substring(0, 200));

        // Parse JSON
        let invoiceData;
        try {
            invoiceData = JSON.parse(text);
        } catch (parseError) {
            console.error('❌ JSON Parse Error:', parseError.message);
            console.error('📋 Full response length:', text.length);
            console.error('📋 First 500 chars:', text.substring(0, 500));
            console.error('📋 Last 500 chars:', text.substring(Math.max(0, text.length - 500)));
            throw new Error(`AI returned invalid JSON: ${parseError.message}`);
        }

        // Validate the structure
        if (!invoiceData || typeof invoiceData !== 'object') {
            throw new Error('Invalid invoice data structure');
        }

        // Basic validation - only check for essential fields
        const essentialKeys = ['invoice_type', 'invoice_details', 'amounts'];
        const missingEssential = essentialKeys.filter(key => !(key in invoiceData));

        if (missingEssential.length > 0) {
            console.warn('⚠️  Missing essential keys:', missingEssential);
            // Add missing essential keys
            missingEssential.forEach(key => {
                if (key === 'invoice_type') {
                    invoiceData[key] = 'Unknown';
                } else {
                    invoiceData[key] = {};
                }
            });
        }

        console.log('✅ AI extraction completed successfully');
        console.log('📊 Invoice Type:', invoiceData.invoice_type || 'Unknown');
        console.log('📊 Tally Voucher Type:', invoiceData.tally_voucher_type || 'Not specified');
        console.log('📊 Party:', invoiceData.party_ledger?.name || 'Unknown');
        console.log('📊 Total Amount:', invoiceData.amounts?.amount_payable || invoiceData.amounts?.grand_total || invoiceData.amounts?.total_amount || 'Unknown');
        
        return invoiceData;

    } catch (error) {
        console.error('❌ AI Extraction Error:', error.message);

        // Return a structured error response
        return {
            invoice_type: 'Error',
            tally_voucher_type: null,
            party_ledger: null,
            invoice_details: null,
            amounts: {
                total_amount: null,
                amount_payable: null
            },
            error: error.message,
            validation_notes: `Extraction failed: ${error.message}. Please check the image quality and try again.`
        };
    }
}

export default { extractInvoiceData, extractInvoiceDataFromImage };
