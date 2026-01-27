import { getGeminiModel, SYSTEM_PROMPT } from '../config/gemini.js';
import fs from 'fs';


export async function extractInvoiceDataFromImage(imagePath, retryCount = 0, maxRetries = 3) {
    try {
        console.log('🤖 Starting AI Vision extraction...');
        if (retryCount > 0) {
            console.log(`🔄 Retry attempt ${retryCount}/${maxRetries}`);
        }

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

        // Optimized concise prompt for faster response
        const visionPrompt = `${SYSTEM_PROMPT}

Extract ALL data from this invoice/bill image. Return ONLY JSON, no explanations.`;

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

        // Check for truncated JSON (incomplete closing braces)
        const openBraces = (text.match(/\{/g) || []).length;
        const closeBraces = (text.match(/\}/g) || []).length;
        const openBrackets = (text.match(/\[/g) || []).length;
        const closeBrackets = (text.match(/\]/g) || []).length;
        
        if (openBraces !== closeBraces || openBrackets !== closeBrackets) {
            console.warn(`⚠️  JSON appears truncated - Open braces: ${openBraces}, Close braces: ${closeBraces}, Open brackets: ${openBrackets}, Close brackets: ${closeBrackets}`);
            
            // Attempt to close the JSON properly
            let fixedText = text;
            while (openBrackets > closeBrackets) {
                fixedText += ']';
            }
            while (openBraces > closeBraces) {
                fixedText += '}';
            }
            text = fixedText;
            console.log('🔧 Attempted to fix truncated JSON');
        }

        // Parse JSON
        let invoiceData;
        try {
            invoiceData = JSON.parse(text);
        } catch (parseError) {
            console.error('❌ JSON Parse Error:', parseError.message);
            console.error('📋 Full response length:', text.length);
            console.error('📋 First 500 chars:', text.substring(0, 500));
            console.error('📋 Last 500 chars:', text.substring(Math.max(0, text.length - 500)));
            
            // Try to extract whatever valid JSON we can get
            try {
                console.log('🔍 Attempting to salvage partial data...');
                // Create a minimal response indicating the error
                invoiceData = { 
                    invoice_type: 'Error - Incomplete Response',
                    error: 'AI response was truncated or malformed. Please try uploading again.',
                    errorType: 'TRUNCATED_RESPONSE',
                    raw_response_length: text.length
                };
            } catch {
                throw new Error(`AI returned invalid JSON: ${parseError.message}`);
            }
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

        // Check if it's a retry-able error (503, 429, quota exceeded, overloaded)
        const isRetryable = error.message?.includes('503') || 
                          error.message?.includes('overloaded') ||
                          error.message?.includes('quota') || 
                          error.message?.includes('429') ||
                          error.message?.includes('Service Unavailable');

        if (isRetryable && retryCount < maxRetries) {
            // Exponential backoff: 2s, 4s, 8s
            const delay = Math.pow(2, retryCount + 1) * 1000;
            console.log(`⏳ API overloaded/quota exceeded. Retrying in ${delay/1000} seconds...`);
            
            await new Promise(resolve => setTimeout(resolve, delay));
            return extractInvoiceDataFromImage(imagePath, retryCount + 1, maxRetries);
        }

        // Check if it's a quota error after all retries
        if (error.message?.includes('quota') || error.message?.includes('429')) {
            return {
                error: 'API quota exceeded after retries. Please wait a few minutes and try again.',
                errorType: 'API_QUOTA_EXCEEDED',
                invoice_type: 'Error',
                details: error.message
            };
        }

        // Check if still overloaded after retries
        if (error.message?.includes('503') || error.message?.includes('overloaded')) {
            return {
                error: 'Gemini API is currently overloaded. Please try again in a few moments.',
                errorType: 'API_OVERLOADED',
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
