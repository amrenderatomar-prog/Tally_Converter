/**
 * Convert invoice JSON data to CSV format for Tally import
 * Supports: Sales Invoices, Purchase Invoices, Utility Bills, Telecom Bills
 * @param {Object} invoiceData - Structured invoice data from backend
 * @returns {string} CSV formatted string
 */
export const convertToCSV = (invoiceData) => {
    if (!invoiceData) return '';

    const lines = [];
    const escapeCSV = (str) => `"${String(str || '').replace(/"/g, '""')}"`;

    // Professional Header with separators
    lines.push('═══════════════════════════════════════════════════════════════════════════');
    lines.push('                        TALLY INVOICE DATA - CSV EXPORT                    ');
    lines.push('═══════════════════════════════════════════════════════════════════════════');
    lines.push(`Invoice Type:,${invoiceData.invoice_type || 'Unknown'}`);
    lines.push(`Voucher Type:,${invoiceData.tally_voucher_type || 'Purchase'}`);
    lines.push(`Generated:,${new Date().toLocaleString('en-IN')}`);
    lines.push('───────────────────────────────────────────────────────────────────────────');
    lines.push('');

    // Party/Consumer Information
    lines.push('┌─ PARTY LEDGER / CONSUMER DETAILS ─────────────────────────────────────┐');
    
    const party = invoiceData.party_ledger || invoiceData.consumer_details || {};
    lines.push(`│ Party Name:,${escapeCSV(party.name || party.consumer_name || '-')}`);
    lines.push(`│ GSTIN:,${party.gst || party.gstin || '-'}`);
    lines.push(`│ Address:,${escapeCSV(party.address || '-')}`);
    lines.push(`│ Phone:,${party.phone || party.contact || '-'}`);
    lines.push(`│ Email:,${party.email || '-'}`);
    
    // Consumer-specific details (for utility bills)
    if (invoiceData.consumer_details) {
        lines.push(`│ Consumer ID:,${invoiceData.consumer_details.consumer_id || '-'}`);
        lines.push(`│ Account Number:,${invoiceData.consumer_details.account_number || '-'}`);
        lines.push(`│ Meter Number:,${invoiceData.consumer_details.meter_number || '-'}`);
        lines.push(`│ Connection Type:,${invoiceData.consumer_details.connection_type || '-'}`);
    }
    lines.push('└────────────────────────────────────────────────────────────────────────┘');
    lines.push('');

    // Invoice/Bill Details
    lines.push('┌─ INVOICE / BILL DETAILS ───────────────────────────────────────────────┐');
    
    const invoice = invoiceData.invoice_details || {};
    lines.push(`│ Voucher/Invoice No:,${invoice.voucher_number || invoice.invoice_number || invoice.bill_number || '-'}`);
    lines.push(`│ Invoice Date:,${invoice.invoice_date || invoice.bill_date || '-'}`);
    lines.push(`│ Due Date:,${invoice.due_date || '-'}`);
    if (invoice.billing_period_from || invoice.billing_period_to) {
        lines.push(`│ Billing Period:,${invoice.billing_period_from || ''} to ${invoice.billing_period_to || ''}`);
    }
    if (invoice.bill_month) {
        lines.push(`│ Bill Month:,${invoice.bill_month}`);
    }
    lines.push('└────────────────────────────────────────────────────────────────────────┘');
    lines.push('');

    // Meter Readings (for utility bills)
    if (invoiceData.meter_readings) {
        lines.push('┌─ METER READINGS ───────────────────────────────────────────────────────┐');
        const meter = invoiceData.meter_readings;
        lines.push(`│ Previous Reading:,${meter.previous_reading || '-'}`);
        lines.push(`│ Current Reading:,${meter.current_reading || '-'}`);
        lines.push(`│ Units Consumed:,${meter.units_consumed || '-'} ${meter.unit || ''}`);
        lines.push(`│ Reading Date:,${meter.reading_date || '-'}`);
        lines.push('└────────────────────────────────────────────────────────────────────────┘');
        lines.push('');
    }

    // Line Items / Charges
    const items = invoiceData.line_items || invoiceData.charges || invoiceData.usage_charges || [];
    if (items.length > 0) {
        lines.push('┌─ PARTICULARS / CHARGES ────────────────────────────────────────────────┐');
        lines.push('│ Sr.No,Description,Quantity,Unit,Rate,Tax %,Amount');
        lines.push('├────────────────────────────────────────────────────────────────────────┤');
        
        items.forEach((item, index) => {
            const desc = item.description || item.item || item.item_name || item.particulars || item.charge_name || '-';
            const qty = item.quantity || item.units || '-';
            const unit = item.unit || '';
            const rate = item.rate || item.price || '-';
            const tax = item.tax_rate || item.gst_rate || '-';
            const amount = item.amount || item.total || '-';
            
            lines.push(`│ ${index + 1},${escapeCSV(desc)},${qty},${unit},${rate},${tax},${amount}`);
        });
        lines.push('└────────────────────────────────────────────────────────────────────────┘');
        lines.push('');
    }

    // Tax Breakdown
    const taxes = invoiceData.tax_breakdown || invoiceData.tax_summary || invoiceData.tax_details || {};
    lines.push('TAX BREAKDOWN');
    lines.push('Tax Type,Rate %,Taxable Amount,Tax Amount');
    
    if (Array.isArray(taxes)) {
        // Tax breakdown as array
        taxes.forEach(tax => {
            lines.push(`${tax.tax_type || tax.type || 'Tax'},${tax.tax_rate || tax.rate || ''},${tax.taxable_amount || ''},${tax.tax_amount || tax.amount || ''}`);
        });
    } else if (taxes.cgst || taxes.sgst || taxes.igst) {
        // Tax breakdown as object
        if (taxes.cgst) lines.push(`CGST,,,${taxes.cgst}`);
        if (taxes.sgst) lines.push(`SGST,,,${taxes.sgst}`);
        if (taxes.igst) lines.push(`IGST,,,${taxes.igst}`);
    } else if (taxes.total_tax) {
        lines.push(`Total Tax,,,${taxes.total_tax}`);
    }
    lines.push('');

    // Amount Summary
    lines.push('AMOUNT SUMMARY');
    lines.push('Field,Amount');
    
    const amounts = invoiceData.amounts || {};
    if (amounts.subtotal || amounts.sub_total) {
        lines.push(`Subtotal,${amounts.subtotal || amounts.sub_total || '0'}`);
    }
    if (amounts.current_charges) {
        lines.push(`Current Charges,${amounts.current_charges}`);
    }
    if (amounts.arrears) {
        lines.push(`Arrears,${amounts.arrears}`);
    }
    if (amounts.discount && parseFloat(amounts.discount) > 0) {
        lines.push(`Discount,${amounts.discount}`);
    }
    if (amounts.total_tax || amounts.tax_amount) {
        lines.push(`Total Tax,${amounts.total_tax || amounts.tax_amount || '0'}`);
    }
    if (amounts.adjustments) {
        lines.push(`Adjustments,${amounts.adjustments}`);
    }
    if (amounts.round_off) {
        lines.push(`Round Off,${amounts.round_off}`);
    }
    
    lines.push(`Grand Total,${amounts.grand_total || amounts.total_amount || amounts.amount_payable || '0'}`);
    
    if (amounts.paid_amount) {
        lines.push(`Paid Amount,${amounts.paid_amount}`);
    }
    if (amounts.due_amount || amounts.balance_due) {
        lines.push(`Due Amount,${amounts.due_amount || amounts.balance_due}`);
    }
    lines.push('');

    // Payment Details
    if (invoiceData.payment_details) {
        lines.push('PAYMENT INFORMATION');
        lines.push('Field,Value');
        const payment = invoiceData.payment_details;
        lines.push(`Payment Mode,${payment.payment_mode || payment.mode || ''}`);
        lines.push(`Last Payment Amount,${payment.last_payment_amount || ''}`);
        lines.push(`Last Payment Date,${payment.last_payment_date || ''}`);
        lines.push(`Bank,${payment.bank || ''}`);
        lines.push(`Account Number,${payment.account_number || ''}`);
        lines.push(`IFSC Code,${payment.ifsc || ''}`);
        lines.push(`UPI ID,${payment.upi_id || ''}`);
        lines.push('');
    }

    // Bank Details
    if (invoiceData.bank_details) {
        lines.push('BANK DETAILS');
        lines.push('Field,Value');
        const bank = invoiceData.bank_details;
        lines.push(`Bank Name,${bank.bank_name || bank.name || ''}`);
        lines.push(`Account Number,${bank.account_number || ''}`);
        lines.push(`IFSC Code,${bank.ifsc_code || bank.ifsc || ''}`);
        lines.push(`Branch,${bank.branch || ''}`);
        lines.push('');
    }

    // Metadata
    lines.push('FILE INFORMATION');
    lines.push('Field,Value');
    lines.push(`Export Date,${new Date().toLocaleString('en-IN')}`);
    if (invoiceData.metadata) {
        lines.push(`Source File,${invoiceData.metadata.filename || ''}`);
        lines.push(`Extraction Method,${invoiceData.metadata.extractionMethod || 'Gemini Vision API'}`);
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
