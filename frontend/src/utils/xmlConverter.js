/**
 * Convert invoice JSON data to XML format
 * Supports: Sales Invoices, Purchase Invoices, Utility Bills, Telecom Bills
 * @param {Object} invoiceData - Structured invoice data from backend
 * @returns {string} XML formatted string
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

export const convertToXML = (invoiceData) => {
    if (!invoiceData) return '';

    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += '<Invoice>\n';
    xml += '  <Metadata>\n';
    xml += `    <InvoiceType>${escapeXml(invoiceData.invoice_type || 'Unknown')}</InvoiceType>\n`;
    xml += `    <VoucherType>${escapeXml(invoiceData.tally_voucher_type || 'Purchase')}</VoucherType>\n`;
    xml += `    <GeneratedDate>${escapeXml(new Date().toISOString())}</GeneratedDate>\n`;
    xml += '  </Metadata>\n\n';

    // Party Ledger / Consumer Details
    const party = invoiceData.party_ledger || invoiceData.consumer_details || {};
    xml += '  <PartyLedger>\n';
    xml += `    <Name>${escapeXml(party.name || party.consumer_name || '')}</Name>\n`;
    xml += `    <GSTIN>${escapeXml(party.gst || party.gstin || '')}</GSTIN>\n`;
    xml += `    <Address>${escapeXml(party.address || '')}</Address>\n`;
    xml += `    <Phone>${escapeXml(party.phone || party.contact || '')}</Phone>\n`;
    xml += `    <Email>${escapeXml(party.email || '')}</Email>\n`;
    
    if (invoiceData.consumer_details) {
        xml += `    <ConsumerID>${escapeXml(invoiceData.consumer_details.consumer_id || '')}</ConsumerID>\n`;
        xml += `    <AccountNumber>${escapeXml(invoiceData.consumer_details.account_number || '')}</AccountNumber>\n`;
        xml += `    <MeterNumber>${escapeXml(invoiceData.consumer_details.meter_number || '')}</MeterNumber>\n`;
        xml += `    <ConnectionType>${escapeXml(invoiceData.consumer_details.connection_type || '')}</ConnectionType>\n`;
    }
    xml += '  </PartyLedger>\n\n';

    // Invoice/Bill Details
    const invoice = invoiceData.invoice_details || {};
    xml += '  <InvoiceDetails>\n';
    xml += `    <VoucherNumber>${escapeXml(invoice.voucher_number || invoice.invoice_number || invoice.bill_number || '')}</VoucherNumber>\n`;
    xml += `    <InvoiceDate>${escapeXml(invoice.invoice_date || invoice.bill_date || '')}</InvoiceDate>\n`;
    xml += `    <DueDate>${escapeXml(invoice.due_date || '')}</DueDate>\n`;
    
    if (invoice.billing_period_from || invoice.billing_period_to) {
        xml += '    <BillingPeriod>\n';
        xml += `      <From>${escapeXml(invoice.billing_period_from || '')}</From>\n`;
        xml += `      <To>${escapeXml(invoice.billing_period_to || '')}</To>\n`;
        xml += '    </BillingPeriod>\n';
    }
    
    if (invoice.bill_month) {
        xml += `    <BillMonth>${escapeXml(invoice.bill_month)}</BillMonth>\n`;
    }
    xml += '  </InvoiceDetails>\n\n';

    // Meter Readings (for utility bills)
    if (invoiceData.meter_readings) {
        const meter = invoiceData.meter_readings;
        xml += '  <MeterReadings>\n';
        xml += `    <PreviousReading>${escapeXml(meter.previous_reading || '')}</PreviousReading>\n`;
        xml += `    <CurrentReading>${escapeXml(meter.current_reading || '')}</CurrentReading>\n`;
        xml += `    <UnitsConsumed>${escapeXml(meter.units_consumed || '')}</UnitsConsumed>\n`;
        xml += `    <Unit>${escapeXml(meter.unit || '')}</Unit>\n`;
        xml += `    <ReadingDate>${escapeXml(meter.reading_date || '')}</ReadingDate>\n`;
        xml += '  </MeterReadings>\n\n';
    }

    // Line Items / Charges
    const items = invoiceData.line_items || invoiceData.charges || invoiceData.usage_charges || [];
    if (items.length > 0) {
        xml += '  <LineItems>\n';
        items.forEach((item, index) => {
            xml += `    <Item number="${index + 1}">\n`;
            xml += `      <Description>${escapeXml(item.description || item.item || item.item_name || item.particulars || item.charge_name || '')}</Description>\n`;
            xml += `      <Quantity>${escapeXml(item.quantity || item.units || '')}</Quantity>\n`;
            xml += `      <Unit>${escapeXml(item.unit || '')}</Unit>\n`;
            xml += `      <Rate>${escapeXml(item.rate || item.price || '')}</Rate>\n`;
            xml += `      <TaxRate>${escapeXml(item.tax_rate || item.gst_rate || '')}</TaxRate>\n`;
            xml += `      <Amount>${escapeXml(item.amount || item.total || '')}</Amount>\n`;
            xml += '    </Item>\n';
        });
        xml += '  </LineItems>\n\n';
    }

    // Tax Breakdown
    const taxes = invoiceData.tax_breakdown || invoiceData.tax_summary || invoiceData.tax_details || {};
    xml += '  <TaxBreakdown>\n';
    
    if (Array.isArray(taxes)) {
        taxes.forEach((tax) => {
            xml += '    <Tax>\n';
            xml += `      <Type>${escapeXml(tax.tax_type || tax.type || 'Tax')}</Type>\n`;
            xml += `      <Rate>${escapeXml(tax.tax_rate || tax.rate || '')}</Rate>\n`;
            xml += `      <TaxableAmount>${escapeXml(tax.taxable_amount || '')}</TaxableAmount>\n`;
            xml += `      <TaxAmount>${escapeXml(tax.tax_amount || tax.amount || '')}</TaxAmount>\n`;
            xml += '    </Tax>\n';
        });
    } else if (typeof taxes === 'object') {
        // Handle different tax structures
        const taxEntries = [
            { type: 'CGST', rate: taxes.cgst_rate, taxable: taxes.cgst_taxable_amount, amount: taxes.cgst || taxes.cgst_amount },
            { type: 'SGST', rate: taxes.sgst_rate, taxable: taxes.sgst_taxable_amount, amount: taxes.sgst || taxes.sgst_amount },
            { type: 'IGST', rate: taxes.igst_rate, taxable: taxes.igst_taxable_amount, amount: taxes.igst || taxes.igst_amount },
            { type: 'CESS', rate: taxes.cess_rate, taxable: taxes.cess_taxable_amount, amount: taxes.cess || taxes.cess_amount },
        ];

        taxEntries.forEach(({ type, rate, taxable, amount }) => {
            if (amount) {
                xml += '    <Tax>\n';
                xml += `      <Type>${type}</Type>\n`;
                xml += `      <Rate>${escapeXml(rate || '')}</Rate>\n`;
                xml += `      <TaxableAmount>${escapeXml(taxable || '')}</TaxableAmount>\n`;
                xml += `      <TaxAmount>${escapeXml(amount)}</TaxAmount>\n`;
                xml += '    </Tax>\n';
            }
        });
    }
    xml += '  </TaxBreakdown>\n\n';

    // Amounts Summary
    const amounts = invoiceData.amounts || {};
    xml += '  <AmountsSummary>\n';
    xml += `    <Subtotal>${escapeXml(amounts.subtotal || amounts.sub_total || '')}</Subtotal>\n`;
    xml += `    <TotalTax>${escapeXml(amounts.total_tax || amounts.tax_amount || '')}</TotalTax>\n`;
    xml += `    <Discount>${escapeXml(amounts.discount || '')}</Discount>\n`;
    xml += `    <GrandTotal>${escapeXml(amounts.grand_total || amounts.total_amount || amounts.amount_payable || '')}</GrandTotal>\n`;
    xml += `    <AmountPayable>${escapeXml(amounts.amount_payable || '')}</AmountPayable>\n`;
    xml += `    <PaidAmount>${escapeXml(amounts.paid_amount || '')}</PaidAmount>\n`;
    xml += `    <DueAmount>${escapeXml(amounts.due_amount || amounts.balance_due || '')}</DueAmount>\n`;
    xml += '  </AmountsSummary>\n\n';

    // Payment Details
    if (invoiceData.payment_details) {
        const payment = invoiceData.payment_details;
        xml += '  <PaymentDetails>\n';
        xml += `    <Method>${escapeXml(payment.method || payment.payment_method || '')}</Method>\n`;
        xml += `    <Status>${escapeXml(payment.status || payment.payment_status || '')}</Status>\n`;
        xml += `    <TransactionID>${escapeXml(payment.transaction_id || '')}</TransactionID>\n`;
        xml += `    <BankDetails>${escapeXml(payment.bank_details || '')}</BankDetails>\n`;
        xml += '  </PaymentDetails>\n\n';
    }

    // Bank Details (for seller)
    if (invoiceData.bank_details) {
        const bank = invoiceData.bank_details;
        xml += '  <BankDetails>\n';
        xml += `    <BankName>${escapeXml(bank.bank_name || '')}</BankName>\n`;
        xml += `    <AccountNumber>${escapeXml(bank.account_number || '')}</AccountNumber>\n`;
        xml += `    <IFSC>${escapeXml(bank.ifsc || bank.ifsc_code || '')}</IFSC>\n`;
        xml += `    <Branch>${escapeXml(bank.branch || '')}</Branch>\n`;
        xml += '  </BankDetails>\n\n';
    }

    // Additional Notes
    if (invoiceData.notes || invoiceData.remarks) {
        xml += '  <Notes>\n';
        xml += `    <![CDATA[${invoiceData.notes || invoiceData.remarks || ''}]]>\n`;
        xml += '  </Notes>\n\n';
    }

    xml += '</Invoice>';

    return xml;
};
