/**
 * Quick verification script to check invoice data
 */

import { getAllInvoices } from './controllers/invoiceController.js';
import { connectToMongoDB, disconnectFromMongoDB } from './config/mongodb.js';

async function verify() {
    try {
        console.log('📡 Connecting to MongoDB...\n');
        await connectToMongoDB();

        const result = await getAllInvoices({ page: 1, limit: 10 });
        
        console.log(`📊 Total Invoices: ${result.pagination.total}\n`);
        console.log('═'.repeat(120));
        console.log(
            '%-5s %-25s %-15s %-35s %-20s %12s %8s',
            'No.',
            'Invoice Number',
            'Date',
            'Type',
            'Party',
            'Amount',
            'Items'
        );
        console.log('═'.repeat(120));

        result.invoices.forEach((inv, idx) => {
            const invoiceNum = inv.invoiceNumber || '(null)';
            const date = inv.invoiceDate 
                ? new Date(inv.invoiceDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
                : '(null)';
            const type = inv.invoiceType || 'Unknown';
            const party = inv.partyLedger?.name || '(null)';
            const amount = inv.amounts?.grandTotal || 0;
            const items = inv.lineItems?.length || 0;

            console.log(
                `${String(idx + 1).padStart(2)}    ` +
                `${invoiceNum.substring(0, 23).padEnd(25)} ` +
                `${date.padEnd(15)} ` +
                `${type.substring(0, 33).padEnd(35)} ` +
                `${party.substring(0, 18).padEnd(20)} ` +
                `₹${amount.toFixed(2).padStart(10)} ` +
                `${String(items).padStart(5)}`
            );
        });

        console.log('═'.repeat(120));
        console.log(`\n✅ Verification Complete`);
        console.log(`   - Invoices with dates: ${result.invoices.filter(i => i.invoiceDate).length}/${result.invoices.length}`);
        console.log(`   - Invoices with numbers: ${result.invoices.filter(i => i.invoiceNumber).length}/${result.invoices.length}`);
        console.log(`   - Invoices with line items: ${result.invoices.filter(i => i.lineItems?.length > 0).length}/${result.invoices.length}`);

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await disconnectFromMongoDB();
    }
}

verify();
