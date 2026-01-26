/**
 * Convert invoice JSON data to CSV format
 * @param {Object} invoiceData - Structured invoice data
 * @returns {string} CSV formatted string
 */
export const convertToCSV = (invoiceData) => {
    if (!invoiceData) return '';

    const lines = [];

    // Header
    lines.push('Invoice to Tally Converter - Exported Data');
    lines.push('');

    // Seller Information
    lines.push('SELLER INFORMATION');
    lines.push('Field,Value');
    if (invoiceData.seller) {
        lines.push(`Name,${invoiceData.seller.name || ''}`);
        lines.push(`GSTIN,${invoiceData.seller.gstin || ''}`);
        lines.push(`Address,"${invoiceData.seller.address || ''}"`);
    }
    lines.push('');

    // Buyer Information
    lines.push('BUYER INFORMATION');
    lines.push('Field,Value');
    if (invoiceData.buyer) {
        lines.push(`Name,${invoiceData.buyer.name || ''}`);
        lines.push(`GSTIN,${invoiceData.buyer.gstin || ''}`);
        lines.push(`Address,"${invoiceData.buyer.address || ''}"`);
    }
    lines.push('');

    // Invoice Details
    lines.push('INVOICE DETAILS');
    lines.push('Field,Value');
    if (invoiceData.invoice) {
        lines.push(`Invoice Number,${invoiceData.invoice.number || ''}`);
        lines.push(`Invoice Date,${invoiceData.invoice.date || ''}`);
        lines.push(`Due Date,${invoiceData.invoice.due_date || ''}`);
        lines.push(`Payment Terms,${invoiceData.invoice.payment_terms || ''}`);
    }
    lines.push('');

    // Line Items
    lines.push('LINE ITEMS');
    lines.push('Item Name,Quantity,Rate,Tax %,Discount,Total');
    if (invoiceData.items && invoiceData.items.length > 0) {
        invoiceData.items.forEach(item => {
            lines.push(
                `"${item.item_name || ''}",${item.quantity || ''},${item.rate || ''},${item.tax_percent || ''},${item.discount || ''},${item.total || ''}`
            );
        });
    }
    lines.push('');

    // Tax Information
    lines.push('TAX INFORMATION');
    lines.push('Tax Type,Amount');
    if (invoiceData.tax) {
        lines.push(`CGST,${invoiceData.tax.cgst || '0'}`);
        lines.push(`SGST,${invoiceData.tax.sgst || '0'}`);
        lines.push(`IGST,${invoiceData.tax.igst || '0'}`);
    }
    lines.push('');

    // Amounts
    lines.push('AMOUNT SUMMARY');
    lines.push('Field,Amount');
    if (invoiceData.amounts) {
        lines.push(`Subtotal,${invoiceData.amounts.subtotal || '0'}`);
        lines.push(`Total Tax,${invoiceData.amounts.total_tax || '0'}`);
        lines.push(`Grand Total,${invoiceData.amounts.grand_total || '0'}`);
    }
    lines.push('');

    // Payment Information
    lines.push('PAYMENT INFORMATION');
    lines.push('Field,Value');
    if (invoiceData.payment) {
        lines.push(`Payment Mode,${invoiceData.payment.mode || ''}`);
        lines.push(`Bank,${invoiceData.payment.bank || ''}`);
        lines.push(`Account Number,${invoiceData.payment.account_no || ''}`);
    }
    lines.push('');

    // Validation
    lines.push('VALIDATION');
    lines.push('Field,Value');
    if (invoiceData.validation) {
        lines.push(`GST Valid,${invoiceData.validation.gst_valid ? 'Yes' : 'No'}`);
        lines.push(`Total Match,${invoiceData.validation.total_match ? 'Yes' : 'No'}`);
        lines.push(`Notes,"${invoiceData.validation.notes || ''}"`);
    }

    return lines.join('\n');
};

/**
 * Download data as file
 * @param {string} content - File content
 * @param {string} filename - File name
 * @param {string} mimeType - MIME type
 */
export const downloadFile = (content, filename, mimeType) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};

export default { convertToCSV, downloadFile };
