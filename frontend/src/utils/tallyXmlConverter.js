/**
 * Convert invoice JSON data to Tally XML format
 * Generates XML compatible with Tally ERP 9 and Tally Prime
 * Supports: Purchase Vouchers, Sales Vouchers, and Bill-to-Bill references
 * @param {Object} invoiceData - Structured invoice data from backend
 * @returns {string} Tally-compatible XML string
 */

const escapeXml = (str) => {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
};

/**
 * Format date to Tally format (YYYYMMDD)
 */
const formatTallyDate = (dateString) => {
    if (!dateString) return new Date().toISOString().split('T')[0].replace(/-/g, '');
    
    try {
        // Handle different date formats
        const date = new Date(dateString);
        if (isNaN(date.getTime())) {
            // Try DD/MM/YYYY or DD-MM-YYYY format
            const parts = dateString.split(/[\/\-\.]/);
            if (parts.length === 3) {
                const [day, month, year] = parts;
                return `${year}${month.padStart(2, '0')}${day.padStart(2, '0')}`;
            }
            return new Date().toISOString().split('T')[0].replace(/-/g, '');
        }
        
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}${month}${day}`;
    } catch (e) {
        return new Date().toISOString().split('T')[0].replace(/-/g, '');
    }
};

/**
 * Determine voucher type based on invoice data
 */
const getVoucherType = (invoiceData) => {
    const tallyType = invoiceData.tally_voucher_type;
    const invoiceType = invoiceData.invoice_type?.toLowerCase();
    
    if (tallyType) return tallyType;
    
    // Map invoice types to Tally voucher types
    if (invoiceType?.includes('sale')) return 'Sales';
    if (invoiceType?.includes('purchase')) return 'Purchase';
    if (invoiceType?.includes('utility') || invoiceType?.includes('electricity')) return 'Purchase';
    if (invoiceType?.includes('telecom') || invoiceType?.includes('phone')) return 'Purchase';
    
    return 'Purchase'; // Default
};

/**
 * Generate Tally XML for invoice
 */
export const convertToTallyXML = (invoiceData) => {
    if (!invoiceData) return '';

    const voucherType = getVoucherType(invoiceData);
    const invoice = invoiceData.invoice_details || {};
    const party = invoiceData.party_ledger || invoiceData.consumer_details || {};
    const amounts = invoiceData.amounts || {};
    const items = invoiceData.line_items || invoiceData.charges || invoiceData.usage_charges || [];
    const taxes = invoiceData.tax_breakdown || invoiceData.tax_summary || invoiceData.tax_details || {};
    
    // Extract values
    const voucherNumber = invoice.voucher_number || invoice.invoice_number || invoice.bill_number || 'AUTO';
    const voucherDate = formatTallyDate(invoice.invoice_date || invoice.bill_date);
    const partyName = escapeXml(party.name || party.consumer_name || 'Sundry Creditor');
    const narration = escapeXml(`${invoiceData.invoice_type || 'Invoice'} - ${voucherNumber}`);
    
    // Calculate amounts
    const grandTotal = parseFloat(amounts.grand_total || amounts.total_amount || amounts.amount_payable || 0);
    const taxAmount = parseFloat(amounts.total_tax || amounts.tax_amount || 0);
    const subtotal = parseFloat(amounts.subtotal || amounts.sub_total || (grandTotal - taxAmount));
    
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += '<ENVELOPE>\n';
    xml += '  <HEADER>\n';
    xml += '    <TALLYREQUEST>Import Data</TALLYREQUEST>\n';
    xml += '  </HEADER>\n';
    xml += '  <BODY>\n';
    xml += '    <IMPORTDATA>\n';
    xml += '      <REQUESTDESC>\n';
    xml += '        <REPORTNAME>Vouchers</REPORTNAME>\n';
    xml += '        <STATICVARIABLES>\n';
    xml += '          <SVCURRENTCOMPANY>Your Company Name</SVCURRENTCOMPANY>\n';
    xml += '        </STATICVARIABLES>\n';
    xml += '      </REQUESTDESC>\n';
    xml += '      <REQUESTDATA>\n';
    xml += '        <TALLYMESSAGE xmlns:UDF="TallyUDF">\n';
    xml += '          <VOUCHER REMOTEID="" VCHKEY="" VCHTYPE="' + escapeXml(voucherType) + '" ACTION="Create" OBJVIEW="Invoice Voucher View">\n';
    xml += '            <DATE>' + voucherDate + '</DATE>\n';
    xml += '            <VOUCHERTYPENAME>' + escapeXml(voucherType) + '</VOUCHERTYPENAME>\n';
    xml += '            <VOUCHERNUMBER>' + escapeXml(voucherNumber) + '</VOUCHERNUMBER>\n';
    xml += '            <PARTYLEDGERNAME>' + partyName + '</PARTYLEDGERNAME>\n';
    
    // Reference (for bill-by-bill)
    if (invoice.invoice_number || invoice.bill_number) {
        xml += '            <REFERENCE>' + escapeXml(invoice.invoice_number || invoice.bill_number) + '</REFERENCE>\n';
    }
    
    xml += '            <NARRATION>' + narration + '</NARRATION>\n';
    
    // Party GST details
    if (party.gst || party.gstin) {
        xml += '            <PARTYGSTIN>' + escapeXml(party.gst || party.gstin) + '</PARTYGSTIN>\n';
    }
    
    xml += '            <EFFECTIVEDATE>' + voucherDate + '</EFFECTIVEDATE>\n';
    xml += '            <ISINVOICE>Yes</ISINVOICE>\n';
    
    // Add line items as ledger entries
    items.forEach((item, index) => {
        const itemAmount = parseFloat(item.amount || item.total || 0);
        const itemDesc = item.description || item.item || item.item_name || item.charge_name || `Item ${index + 1}`;
        
        xml += '            <ALLLEDGERENTRIES.LIST>\n';
        xml += '              <LEDGERNAME>' + escapeXml(itemDesc) + '</LEDGERNAME>\n';
        xml += '              <ISDEEMEDPOSITIVE>' + (voucherType === 'Sales' ? 'No' : 'Yes') + '</ISDEEMEDPOSITIVE>\n';
        xml += '              <AMOUNT>' + (voucherType === 'Sales' ? itemAmount : -itemAmount) + '</AMOUNT>\n';
        
        // Add item details
        if (item.quantity) {
            xml += '              <INVENTORYALLOCATIONS.LIST>\n';
            xml += '                <STOCKITEMNAME>' + escapeXml(itemDesc) + '</STOCKITEMNAME>\n';
            xml += '                <ACTUALQTY>' + item.quantity + ' ' + (item.unit || 'Nos') + '</ACTUALQTY>\n';
            xml += '                <RATE>' + (item.rate || item.price || 0) + '</RATE>\n';
            xml += '                <AMOUNT>' + (voucherType === 'Sales' ? itemAmount : -itemAmount) + '</AMOUNT>\n';
            xml += '              </INVENTORYALLOCATIONS.LIST>\n';
        }
        
        xml += '            </ALLLEDGERENTRIES.LIST>\n';
    });
    
    // Add tax entries (CGST, SGST, IGST)
    if (typeof taxes === 'object' && !Array.isArray(taxes)) {
        // CGST
        if (taxes.cgst || taxes.cgst_amount) {
            const cgstAmount = parseFloat(taxes.cgst || taxes.cgst_amount || 0);
            if (cgstAmount > 0) {
                xml += '            <ALLLEDGERENTRIES.LIST>\n';
                xml += '              <LEDGERNAME>CGST @ ' + (taxes.cgst_rate || '0') + '%</LEDGERNAME>\n';
                xml += '              <ISDEEMEDPOSITIVE>' + (voucherType === 'Sales' ? 'No' : 'Yes') + '</ISDEEMEDPOSITIVE>\n';
                xml += '              <AMOUNT>' + (voucherType === 'Sales' ? cgstAmount : -cgstAmount) + '</AMOUNT>\n';
                xml += '            </ALLLEDGERENTRIES.LIST>\n';
            }
        }
        
        // SGST
        if (taxes.sgst || taxes.sgst_amount) {
            const sgstAmount = parseFloat(taxes.sgst || taxes.sgst_amount || 0);
            if (sgstAmount > 0) {
                xml += '            <ALLLEDGERENTRIES.LIST>\n';
                xml += '              <LEDGERNAME>SGST @ ' + (taxes.sgst_rate || '0') + '%</LEDGERNAME>\n';
                xml += '              <ISDEEMEDPOSITIVE>' + (voucherType === 'Sales' ? 'No' : 'Yes') + '</ISDEEMEDPOSITIVE>\n';
                xml += '              <AMOUNT>' + (voucherType === 'Sales' ? sgstAmount : -sgstAmount) + '</AMOUNT>\n';
                xml += '            </ALLLEDGERENTRIES.LIST>\n';
            }
        }
        
        // IGST
        if (taxes.igst || taxes.igst_amount) {
            const igstAmount = parseFloat(taxes.igst || taxes.igst_amount || 0);
            if (igstAmount > 0) {
                xml += '            <ALLLEDGERENTRIES.LIST>\n';
                xml += '              <LEDGERNAME>IGST @ ' + (taxes.igst_rate || '0') + '%</LEDGERNAME>\n';
                xml += '              <ISDEEMEDPOSITIVE>' + (voucherType === 'Sales' ? 'No' : 'Yes') + '</ISDEEMEDPOSITIVE>\n';
                xml += '              <AMOUNT>' + (voucherType === 'Sales' ? igstAmount : -igstAmount) + '</AMOUNT>\n';
                xml += '            </ALLLEDGERENTRIES.LIST>\n';
            }
        }
    } else if (Array.isArray(taxes)) {
        // Handle tax array
        taxes.forEach(function(tax) {
            const taxAmt = parseFloat(tax.tax_amount || tax.amount || 0);
            if (taxAmt > 0) {
                const taxType = tax.tax_type || tax.type || 'Tax';
                const taxRate = tax.tax_rate || tax.rate || '0';
                xml += '            <ALLLEDGERENTRIES.LIST>\n';
                xml += '              <LEDGERNAME>' + escapeXml(taxType) + ' @ ' + taxRate + '%</LEDGERNAME>\n';
                xml += '              <ISDEEMEDPOSITIVE>' + (voucherType === 'Sales' ? 'No' : 'Yes') + '</ISDEEMEDPOSITIVE>\n';
                xml += '              <AMOUNT>' + (voucherType === 'Sales' ? taxAmt : -taxAmt) + '</AMOUNT>\n';
                xml += '            </ALLLEDGERENTRIES.LIST>\n';
            }
        });
    }
    
    // Party ledger entry (final total)
    xml += '            <ALLLEDGERENTRIES.LIST>\n';
    xml += '              <LEDGERNAME>' + partyName + '</LEDGERNAME>\n';
    xml += '              <ISDEEMEDPOSITIVE>' + (voucherType === 'Sales' ? 'Yes' : 'No') + '</ISDEEMEDPOSITIVE>\n';
    xml += '              <AMOUNT>' + (voucherType === 'Sales' ? -grandTotal : grandTotal) + '</AMOUNT>\n';
    
    // Bill-by-bill allocation
    xml += '              <BILLALLOCATIONS.LIST>\n';
    xml += '                <NAME>' + escapeXml(voucherNumber) + '</NAME>\n';
    xml += '                <BILLTYPE>New Ref</BILLTYPE>\n';
    xml += '                <AMOUNT>' + (voucherType === 'Sales' ? -grandTotal : grandTotal) + '</AMOUNT>\n';
    xml += '              </BILLALLOCATIONS.LIST>\n';
    
    xml += '            </ALLLEDGERENTRIES.LIST>\n';
    
    xml += '          </VOUCHER>\n';
    xml += '        </TALLYMESSAGE>\n';
    xml += '      </REQUESTDATA>\n';
    xml += '    </IMPORTDATA>\n';
    xml += '  </BODY>\n';
    xml += '</ENVELOPE>';

    return xml;
};
