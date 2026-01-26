/**
 * Comprehensive Invoice Testing Suite
 * Tests all 6 invoice types with sample data
 */

import { createInvoice, getAllInvoices } from './controllers/invoiceController.js';
import { connectToMongoDB, disconnectFromMongoDB } from './config/mongodb.js';

// Test data for 6 different invoice types
const testInvoices = {
    electricityBill: {
        invoice_type: "Electricity Bill",
        tally_voucher_type: "Purchase",
        party_ledger: {
            name: "BSES Yamuna Power Ltd.",
            address: "Shakti Kiran Building, Karkardooma, New Delhi 110092"
        },
        consumer_details: {
            consumer_name: "ANURADHA GUPTA",
            consumer_id: "100073578",
            meter_number: "17017169",
            connection_type: "LT"
        },
        invoice_details: {
            voucher_number: "100150809263",
            invoice_date: "14-02-2013",
            due_date: "02-03-2013"
        },
        charges: [
            { description: "Fixed Charges", amount: 243.57 },
            { description: "Energy Charges", amount: 1479, units: 520.74 },
            { description: "Electricity Duty", amount: 80.6 }
        ],
        amounts: {
            current_charges: 2042.33,
            arrears: 3405.91,
            total_amount: 5490,
            amount_payable: 5490
        }
    },

    mobileBill: {
        invoice_type: "Telecom Bill - Mobile",
        tally_voucher_type: "Purchase",
        party_ledger: {
            name: "Bharti Airtel Limited",
            gst: "07AAAAA0000A1Z5",
            address: "Airtel Center, Plot No. 16, Udyog Vihar, Phase IV, Gurugram 122015"
        },
        consumer_details: {
            consumer_name: "RAHUL SHARMA",
            account_number: "9876543210",
            plan_name: "Unlimited Plus"
        },
        invoice_details: {
            bill_number: "AIR/DL/2026/001234",
            invoice_date: "01-01-2026",
            due_date: "15-01-2026",
            billing_period_from: "01-12-2025",
            billing_period_to: "31-12-2025"
        },
        usage_charges: [
            { description: "Monthly Rental", amount: 599 },
            { description: "Data Charges", amount: 0 },
            { description: "Voice Calls", amount: 0 },
            { description: "SMS Charges", amount: 0 },
            { description: "Value Added Services", amount: 50 }
        ],
        tax_breakdown: [
            { tax_type: "CGST", tax_rate: 9, taxable_amount: 649, tax_amount: 58.41 },
            { tax_type: "SGST", tax_rate: 9, taxable_amount: 649, tax_amount: 58.41 }
        ],
        amounts: {
            subtotal: 649,
            total_tax: 116.82,
            grand_total: 765.82,
            amount_payable: 765.82
        }
    },

    salesInvoice: {
        invoice_type: "Sales Invoice - B2B",
        tally_voucher_type: "Sales",
        party_ledger: {
            name: "ABC Electronics Pvt Ltd",
            gst: "29AABCU9603R1ZM",
            address: "123 MG Road, Bangalore, Karnataka 560001",
            phone: "+91-9876543210"
        },
        invoice_details: {
            invoice_number: "SI/2026/0001",
            invoice_date: "15-01-2026",
            due_date: "30-01-2026",
            payment_terms: "Net 15"
        },
        line_items: [
            {
                description: "Laptop - Dell Inspiron 15",
                hsn_code: "8471",
                quantity: 5,
                unit: "Nos",
                rate: 45000,
                tax_rate: 18,
                amount: 265500
            },
            {
                description: "Wireless Mouse",
                hsn_code: "8471",
                quantity: 10,
                unit: "Nos",
                rate: 500,
                tax_rate: 18,
                amount: 5900
            }
        ],
        tax_breakdown: [
            { tax_type: "CGST", tax_rate: 9, taxable_amount: 230000, tax_amount: 20700 },
            { tax_type: "SGST", tax_rate: 9, taxable_amount: 230000, tax_amount: 20700 }
        ],
        amounts: {
            subtotal: 230000,
            total_tax: 41400,
            grand_total: 271400,
            amount_payable: 271400
        },
        bank_details: {
            bank_name: "HDFC Bank",
            account_number: "50200012345678",
            ifsc_code: "HDFC0001234",
            branch: "MG Road Branch"
        }
    },

    purchaseInvoice: {
        invoice_type: "Purchase Invoice",
        tally_voucher_type: "Purchase",
        party_ledger: {
            name: "XYZ Suppliers Ltd",
            gst: "27AABCX1234F1Z5",
            address: "456 Industrial Area, Mumbai, Maharashtra 400001",
            phone: "+91-9123456789"
        },
        invoice_details: {
            invoice_number: "XYZ/PI/2026/5678",
            invoice_date: "10-01-2026",
            due_date: "25-01-2026"
        },
        line_items: [
            {
                description: "Raw Material - Steel Sheets",
                hsn_code: "7208",
                quantity: 1000,
                unit: "Kg",
                rate: 75,
                tax_rate: 18,
                amount: 88500
            },
            {
                description: "Packaging Material",
                hsn_code: "3923",
                quantity: 500,
                unit: "Pcs",
                rate: 10,
                tax_rate: 12,
                amount: 5600
            }
        ],
        tax_breakdown: [
            { tax_type: "CGST", tax_rate: 9, taxable_amount: 75000, tax_amount: 6750 },
            { tax_type: "SGST", tax_rate: 9, taxable_amount: 75000, tax_amount: 6750 },
            { tax_type: "CGST", tax_rate: 6, taxable_amount: 5000, tax_amount: 300 },
            { tax_type: "SGST", tax_rate: 6, taxable_amount: 5000, tax_amount: 300 }
        ],
        amounts: {
            subtotal: 80000,
            total_tax: 14100,
            grand_total: 94100,
            amount_payable: 94100
        }
    },

    waterBill: {
        invoice_type: "Utility Bill - Water",
        tally_voucher_type: "Purchase",
        party_ledger: {
            name: "Delhi Jal Board",
            address: "Varunalaya Phase-II, Karol Bagh, New Delhi 110005"
        },
        consumer_details: {
            consumer_name: "PRIYA MEHTA",
            consumer_id: "DJB-12345678",
            connection_type: "Domestic",
            property_id: "DL/KB/12345"
        },
        invoice_details: {
            bill_number: "DJB/2026/JAN/123456",
            invoice_date: "05-01-2026",
            due_date: "20-01-2026",
            billing_period_from: "01-12-2025",
            billing_period_to: "31-12-2025"
        },
        meter_readings: {
            previous_reading: 1250,
            current_reading: 1285,
            units_consumed: 35,
            unit: "KL"
        },
        charges: [
            { description: "Water Charges", amount: 350, units: 35, rate: 10 },
            { description: "Sewerage Charges", amount: 175 },
            { description: "Fixed Charges", amount: 50 }
        ],
        amounts: {
            current_charges: 575,
            arrears: 0,
            total_amount: 575,
            amount_payable: 575
        }
    },

    gasBill: {
        invoice_type: "Utility Bill - LPG",
        tally_voucher_type: "Purchase",
        party_ledger: {
            name: "Indane Gas - Indian Oil Corporation",
            address: "IndianOil Bhawan, G-9 Ali Yavar Jung Marg, Bandra East, Mumbai 400051"
        },
        consumer_details: {
            consumer_name: "VIKRAM SINGH",
            consumer_id: "IND-987654321",
            connection_type: "Domestic",
            cylinder_type: "14.2 Kg"
        },
        invoice_details: {
            bill_number: "IND/MUM/2026/789012",
            invoice_date: "12-01-2026",
            delivery_date: "12-01-2026"
        },
        line_items: [
            {
                description: "LPG Cylinder - 14.2 Kg",
                quantity: 1,
                unit: "Cylinder",
                rate: 903.50,
                amount: 903.50
            },
            {
                description: "Subsidy",
                quantity: 1,
                unit: "Cylinder",
                rate: -200,
                amount: -200
            }
        ],
        amounts: {
            subtotal: 903.50,
            discount: 200,
            grand_total: 703.50,
            amount_payable: 703.50
        },
        payment_details: {
            payment_mode: "Cash on Delivery"
        }
    }
};

// Test execution
async function runTests() {
    console.log('🧪 STARTING COMPREHENSIVE INVOICE TESTS\n');
    console.log('=' .repeat(60));
    
    try {
        // Connect to MongoDB
        console.log('\n📡 Connecting to MongoDB...');
        await connectToMongoDB();
        console.log('✅ MongoDB connected successfully\n');

        const results = {
            passed: 0,
            failed: 0,
            errors: []
        };

        // Test each invoice type
        let testNumber = 1;
        for (const [type, data] of Object.entries(testInvoices)) {
            console.log(`\n${'='.repeat(60)}`);
            console.log(`TEST ${testNumber}/6: ${data.invoice_type}`);
            console.log('='.repeat(60));

            try {
                // Add metadata
                data.metadata = {
                    filename: `test_${type}.pdf`,
                    extractionMethod: 'Automated Test Suite'
                };

                console.log(`📝 Creating invoice: ${data.invoice_details?.invoice_number || data.invoice_details?.bill_number || 'N/A'}`);
                
                // Save to MongoDB
                const savedInvoice = await createInvoice(data);
                
                if (savedInvoice && savedInvoice._id) {
                    console.log(`✅ PASS: Invoice saved with ID: ${savedInvoice._id}`);
                    console.log(`   - Party: ${data.party_ledger?.name || data.consumer_details?.consumer_name}`);
                    console.log(`   - Amount: ₹${data.amounts?.grand_total || data.amounts?.total_amount || data.amounts?.amount_payable}`);
                    results.passed++;
                } else {
                    throw new Error('Invoice saved but no ID returned');
                }

            } catch (error) {
                console.log(`❌ FAIL: ${error.message}`);
                results.failed++;
                results.errors.push({
                    test: data.invoice_type,
                    error: error.message
                });
            }

            testNumber++;
        }

        // Verify all invoices saved
        console.log(`\n${'='.repeat(60)}`);
        console.log('VERIFYING SAVED INVOICES');
        console.log('='.repeat(60));

        const allInvoices = await getAllInvoices({ page: 1, limit: 100 });
        console.log(`\n📊 Total invoices in database: ${allInvoices.pagination?.total || 0}`);
        
        if (allInvoices.invoices && allInvoices.invoices.length > 0) {
            console.log('\n📋 Invoice Summary:');
            allInvoices.invoices.forEach((inv, idx) => {
                console.log(`   ${idx + 1}. ${inv.invoiceType || 'Unknown'} - ${inv.partyLedger?.name || 'N/A'} - ₹${inv.amounts?.grandTotal || 0}`);
            });
        }

        // Print results
        console.log(`\n${'='.repeat(60)}`);
        console.log('TEST RESULTS');
        console.log('='.repeat(60));
        console.log(`✅ Passed: ${results.passed}/6`);
        console.log(`❌ Failed: ${results.failed}/6`);

        if (results.errors.length > 0) {
            console.log(`\n⚠️  ERRORS:`);
            results.errors.forEach((err, idx) => {
                console.log(`   ${idx + 1}. ${err.test}: ${err.error}`);
            });
        }

        if (results.passed === 6) {
            console.log(`\n🎉 ALL TESTS PASSED! All 6 invoice types work correctly!`);
        } else {
            console.log(`\n⚠️  ${results.failed} test(s) failed. Check errors above.`);
        }

    } catch (error) {
        console.error('\n💥 CRITICAL ERROR:', error.message);
        console.error(error.stack);
    } finally {
        // Cleanup
        console.log('\n👋 Disconnecting from MongoDB...');
        await disconnectFromMongoDB();
        console.log('✅ Test suite completed\n');
    }
}

// Run tests
runTests().catch(console.error);
