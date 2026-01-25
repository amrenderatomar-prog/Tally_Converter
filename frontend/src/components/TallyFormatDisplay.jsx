import React, { useState } from 'react';

/**
 * Tally Prime Format Display Component
 * Professional Tally Prime-style voucher display
 */
const TallyFormatDisplay = ({ data }) => {
    const [activeTab, setActiveTab] = useState('tally');

    if (!data) return null;

    const invoiceType = data.invoice_type || 'Unknown';
    const isUtilityBill = ['Electricity Bill', 'Water Bill', 'Gas Bill', 'Telecom Bill'].includes(invoiceType);

    const formatCurrency = (amount) => {
        if (!amount && amount !== 0) return '0.00';
        return parseFloat(amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    // Tally Prime Voucher View
    const TallyPrimeView = () => {
        const totalDebit = (data.charges || data.line_items || []).reduce((sum, item) => 
            sum + parseFloat(item.amount || item.total || 0), 0
        );
        const totalCredit = parseFloat(data.amounts?.amount_payable || data.amounts?.total_amount || data.amounts?.grand_total || 0);

        return (
            <div className="bg-white rounded-lg shadow-2xl overflow-hidden border border-gray-200">
                {/* Tally Prime Header */}
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-4">
                    <div className="flex justify-between items-center">
                        <div>
                            <h2 className="text-2xl font-bold">Voucher Entry</h2>
                            <p className="text-blue-100 text-sm mt-1">{data.tally_voucher_type || 'Purchase'}</p>
                        </div>
                        <div className="text-right">
                            <div className="bg-blue-800 bg-opacity-50 px-4 py-2 rounded-lg">
                                <p className="text-xs text-blue-200">Voucher No.</p>
                                <p className="text-lg font-bold">{data.invoice_details?.voucher_number || data.invoice_details?.invoice_number || 'N/A'}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Voucher Details Bar */}
                <div className="bg-gray-50 px-6 py-3 border-b flex justify-between items-center text-sm">
                    <div className="flex space-x-6">
                        <div>
                            <span className="text-gray-600">Date:</span>
                            <span className="ml-2 font-semibold text-gray-900">{data.invoice_details?.invoice_date || 'N/A'}</span>
                        </div>
                        {data.invoice_details?.due_date && (
                            <div>
                                <span className="text-gray-600">Due Date:</span>
                                <span className="ml-2 font-semibold text-red-600">{data.invoice_details.due_date}</span>
                            </div>
                        )}
                    </div>
                    <div className="text-gray-600">
                        <span className="font-semibold text-blue-700">{invoiceType}</span>
                    </div>
                </div>

                {/* Party Ledger - Tally Prime Style */}
                <div className="bg-blue-50 border-l-4 border-blue-600 px-6 py-4 m-4 rounded">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-xs text-blue-700 font-semibold mb-1">PARTY ACCOUNT</p>
                            <p className="text-xl font-bold text-blue-900">{data.party_ledger?.name || 'N/A'}</p>
                            <p className="text-sm text-gray-600 mt-1">{data.party_ledger?.type || 'Sundry Creditor'}</p>
                        </div>
                        <div className="text-right bg-white px-4 py-2 rounded shadow">
                            <p className="text-xs text-gray-600">Amount</p>
                            <p className="text-2xl font-bold text-green-700">₹ {formatCurrency(totalCredit)}</p>
                        </div>
                    </div>
                    {isUtilityBill && data.consumer_details && (
                        <div className="mt-3 pt-3 border-t border-blue-200 grid grid-cols-3 gap-3 text-xs">
                            <div>
                                <span className="text-gray-600">Consumer:</span>
                                <span className="ml-1 font-semibold">{data.consumer_details.consumer_name}</span>
                            </div>
                            <div>
                                <span className="text-gray-600">ID:</span>
                                <span className="ml-1 font-semibold">{data.consumer_details.consumer_id}</span>
                            </div>
                            <div>
                                <span className="text-gray-600">Meter:</span>
                                <span className="ml-1 font-semibold">{data.consumer_details.meter_number}</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Particulars Table - Tally Prime Style */}
                <div className="px-4 pb-4">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700 text-sm">
                                <th className="text-left px-4 py-3 font-semibold border-b-2 border-gray-300">Particulars</th>
                                <th className="text-right px-4 py-3 font-semibold border-b-2 border-gray-300 w-40">Debit ₹</th>
                                <th className="text-right px-4 py-3 font-semibold border-b-2 border-gray-300 w-40">Credit ₹</th>
                            </tr>
                        </thead>
                        <tbody>
                            {/* Credit Entry - Party Ledger */}
                            <tr className="border-b border-gray-200 hover:bg-green-50 transition-colors">
                                <td className="px-4 py-3 font-semibold text-gray-900">
                                    {data.party_ledger?.name || 'Supplier'}
                                </td>
                                <td className="px-4 py-3 text-right text-gray-400">—</td>
                                <td className="px-4 py-3 text-right font-bold text-green-700 text-lg">
                                    {formatCurrency(totalCredit)}
                                </td>
                            </tr>

                            {/* Debit Entries - Charges/Items */}
                            {(data.charges || data.line_items || []).map((item, index) => (
                                <tr key={index} className="border-b border-gray-100 hover:bg-blue-50 transition-colors">
                                    <td className="px-4 py-3 text-gray-800">
                                        <div className="flex items-center">
                                            <span className="w-1 h-6 bg-blue-500 mr-3 rounded"></span>
                                            <div>
                                                <p className="font-medium">{item.description || item.particulars || item.item_name || `Item ${index + 1}`}</p>
                                                {item.units && (
                                                    <p className="text-xs text-gray-500">
                                                        {item.units} units {item.rate ? `@ ₹${formatCurrency(item.rate)}` : ''}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-right font-semibold text-blue-700">
                                        {formatCurrency(item.amount || item.total || 0)}
                                    </td>
                                    <td className="px-4 py-3 text-right text-gray-400">—</td>
                                </tr>
                            ))}

                            {/* Tax Entries */}
                            {data.tax_details && (
                                <>
                                    {data.tax_details.cgst && parseFloat(data.tax_details.cgst) > 0 && (
                                        <tr className="border-b border-gray-100 hover:bg-yellow-50">
                                            <td className="px-4 py-3 text-gray-800 pl-12">
                                                <span className="text-yellow-700 font-medium">⚡ CGST</span>
                                            </td>
                                            <td className="px-4 py-3 text-right font-semibold text-blue-700">{formatCurrency(data.tax_details.cgst)}</td>
                                            <td className="px-4 py-3 text-right text-gray-400">—</td>
                                        </tr>
                                    )}
                                    {data.tax_details.sgst && parseFloat(data.tax_details.sgst) > 0 && (
                                        <tr className="border-b border-gray-100 hover:bg-yellow-50">
                                            <td className="px-4 py-3 text-gray-800 pl-12">
                                                <span className="text-yellow-700 font-medium">⚡ SGST</span>
                                            </td>
                                            <td className="px-4 py-3 text-right font-semibold text-blue-700">{formatCurrency(data.tax_details.sgst)}</td>
                                            <td className="px-4 py-3 text-right text-gray-400">—</td>
                                        </tr>
                                    )}
                                    {data.tax_details.igst && parseFloat(data.tax_details.igst) > 0 && (
                                        <tr className="border-b border-gray-100 hover:bg-yellow-50">
                                            <td className="px-4 py-3 text-gray-800 pl-12">
                                                <span className="text-yellow-700 font-medium">⚡ IGST</span>
                                            </td>
                                            <td className="px-4 py-3 text-right font-semibold text-blue-700">{formatCurrency(data.tax_details.igst)}</td>
                                            <td className="px-4 py-3 text-right text-gray-400">—</td>
                                        </tr>
                                    )}
                                </>
                            )}

                            {/* Round Off */}
                            {data.amounts?.round_off && parseFloat(data.amounts.round_off) !== 0 && (
                                <tr className="border-b border-gray-100">
                                    <td className="px-4 py-3 text-gray-800 pl-12 italic">Round Off</td>
                                    <td className="px-4 py-3 text-right font-semibold text-blue-700">
                                        {formatCurrency(Math.abs(data.amounts.round_off))}
                                    </td>
                                    <td className="px-4 py-3 text-right text-gray-400">—</td>
                                </tr>
                            )}
                        </tbody>

                        {/* Total Footer */}
                        <tfoot>
                            <tr className="bg-gradient-to-r from-blue-600 to-blue-700 text-white text-lg font-bold">
                                <td className="px-4 py-4">TOTAL</td>
                                <td className="px-4 py-4 text-right">{formatCurrency(totalCredit)}</td>
                                <td className="px-4 py-4 text-right">{formatCurrency(totalCredit)}</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>

                {/* Narration Section */}
                <div className="bg-yellow-50 border-l-4 border-yellow-500 px-6 py-4 m-4 rounded">
                    <p className="text-xs font-semibold text-yellow-800 mb-1">NARRATION</p>
                    <p className="text-sm text-gray-800">
                        {data.invoice_details?.billing_period_from && data.invoice_details?.billing_period_to 
                            ? `Bill for period ${data.invoice_details.billing_period_from} to ${data.invoice_details.billing_period_to}`
                            : `${invoiceType} - ${data.invoice_details?.voucher_number || data.invoice_details?.invoice_number || ''}`
                        }
                    </p>
                </div>

                {/* Summary Footer */}
                {(data.amounts?.current_charges || data.amounts?.arrears) && (
                    <div className="bg-gray-50 px-6 py-4 border-t">
                        <div className="grid grid-cols-2 gap-4 text-sm max-w-md ml-auto">
                            {data.amounts?.current_charges && (
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Current Charges:</span>
                                    <span className="font-bold">₹ {formatCurrency(data.amounts.current_charges)}</span>
                                </div>
                            )}
                            {data.amounts?.arrears && parseFloat(data.amounts.arrears) > 0 && (
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Arrears:</span>
                                    <span className="font-bold text-red-600">₹ {formatCurrency(data.amounts.arrears)}</span>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        );
    };

    // Excel Format View - Fixed for proper amounts
    const ExcelFormatView = () => {
        const voucherNo = data.invoice_details?.voucher_number || data.invoice_details?.invoice_number || 'N/A';
        const voucherDate = data.invoice_details?.invoice_date || 'N/A';
        const voucherType = data.tally_voucher_type || 'Purchase';
        const partyName = data.party_ledger?.name || 'N/A';
        const totalAmount = formatCurrency(data.amounts?.amount_payable || data.amounts?.total_amount || data.amounts?.grand_total || 0);

        return (
            <div className="bg-white rounded-lg shadow-2xl overflow-hidden border border-gray-200">
                {/* Header */}
                <div className="bg-gradient-to-r from-green-600 to-green-700 text-white px-6 py-4">
                    <h2 className="text-2xl font-bold flex items-center">
                        <svg className="w-7 h-7 mr-3" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9 2a2 2 0 00-2 2v8a2 2 0 002 2h6a2 2 0 002-2V6.414A2 2 0 0016.414 5L14 2.586A2 2 0 0012.586 2H9z" />
                            <path d="M3 8a2 2 0 012-2v10h8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
                        </svg>
                        Excel/CSV Format (Tally Import Ready)
                    </h2>
                    <p className="text-green-100 text-sm mt-1">Download and import directly into Tally Prime</p>
                </div>

                {/* Table */}
                <div className="overflow-x-auto p-4">
                    <table className="w-full text-sm border-collapse">
                        <thead>
                            <tr className="bg-gradient-to-r from-green-600 to-green-700 text-white">
                                <th className="border-2 border-green-700 px-4 py-3 text-left font-bold">Date</th>
                                <th className="border-2 border-green-700 px-4 py-3 text-left font-bold">Voucher Type</th>
                                <th className="border-2 border-green-700 px-4 py-3 text-left font-bold">Voucher No</th>
                                <th className="border-2 border-green-700 px-4 py-3 text-left font-bold">Ledger Name</th>
                                <th className="border-2 border-green-700 px-4 py-3 text-right font-bold">Debit (₹)</th>
                                <th className="border-2 border-green-700 px-4 py-3 text-right font-bold">Credit (₹)</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white">
                            {/* Party Credit Entry */}
                            <tr className="hover:bg-green-50 transition-colors">
                                <td className="border border-gray-300 px-4 py-2">{voucherDate}</td>
                                <td className="border border-gray-300 px-4 py-2">{voucherType}</td>
                                <td className="border border-gray-300 px-4 py-2 font-mono">{voucherNo}</td>
                                <td className="border border-gray-300 px-4 py-2 font-semibold text-green-800">{partyName}</td>
                                <td className="border border-gray-300 px-4 py-2 text-right text-gray-400">—</td>
                                <td className="border border-gray-300 px-4 py-2 text-right font-bold text-green-700">{totalAmount}</td>
                            </tr>

                            {/* Debit Entries */}
                            {(data.charges || data.line_items || []).map((item, index) => (
                                <tr key={index} className="hover:bg-blue-50 transition-colors">
                                    <td className="border border-gray-300 px-4 py-2">{voucherDate}</td>
                                    <td className="border border-gray-300 px-4 py-2">{voucherType}</td>
                                    <td className="border border-gray-300 px-4 py-2 font-mono">{voucherNo}</td>
                                    <td className="border border-gray-300 px-4 py-2 text-gray-800">
                                        {item.description || item.particulars || item.item_name || `Expense ${index + 1}`}
                                    </td>
                                    <td className="border border-gray-300 px-4 py-2 text-right font-semibold text-blue-700">
                                        {formatCurrency(item.amount || item.total || 0)}
                                    </td>
                                    <td className="border border-gray-300 px-4 py-2 text-right text-gray-400">—</td>
                                </tr>
                            ))}

                            {/* Tax Entries */}
                            {data.tax_details?.cgst && parseFloat(data.tax_details.cgst) > 0 && (
                                <tr className="hover:bg-yellow-50">
                                    <td className="border border-gray-300 px-4 py-2">{voucherDate}</td>
                                    <td className="border border-gray-300 px-4 py-2">{voucherType}</td>
                                    <td className="border border-gray-300 px-4 py-2 font-mono">{voucherNo}</td>
                                    <td className="border border-gray-300 px-4 py-2 text-gray-800">CGST</td>
                                    <td className="border border-gray-300 px-4 py-2 text-right font-semibold text-blue-700">{formatCurrency(data.tax_details.cgst)}</td>
                                    <td className="border border-gray-300 px-4 py-2 text-right text-gray-400">—</td>
                                </tr>
                            )}
                            {data.tax_details?.sgst && parseFloat(data.tax_details.sgst) > 0 && (
                                <tr className="hover:bg-yellow-50">
                                    <td className="border border-gray-300 px-4 py-2">{voucherDate}</td>
                                    <td className="border border-gray-300 px-4 py-2">{voucherType}</td>
                                    <td className="border border-gray-300 px-4 py-2 font-mono">{voucherNo}</td>
                                    <td className="border border-gray-300 px-4 py-2 text-gray-800">SGST</td>
                                    <td className="border border-gray-300 px-4 py-2 text-right font-semibold text-blue-700">{formatCurrency(data.tax_details.sgst)}</td>
                                    <td className="border border-gray-300 px-4 py-2 text-right text-gray-400">—</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Footer Info */}
                <div className="bg-green-50 px-6 py-4 border-t border-green-200">
                    <div className="flex items-center text-sm text-green-800">
                        <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                        </svg>
                        <span>This format is ready for direct Excel/CSV export and Tally Prime import via Excel gateway</span>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="w-full max-w-6xl mx-auto mt-8 animate-fade-in">
            {/* Success Banner */}
            <div className="mb-6 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-4 rounded-lg shadow-lg flex items-center">
                <svg className="w-10 h-10 mr-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                    <h3 className="text-xl font-bold">Invoice Processed Successfully!</h3>
                    <p className="text-green-100 text-sm">Data extracted and formatted for Tally Prime</p>
                </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex space-x-3 mb-6">
                <button
                    onClick={() => setActiveTab('tally')}
                    className={`flex-1 px-6 py-4 rounded-lg font-bold text-lg transition-all duration-200 flex items-center justify-center space-x-2 ${
                        activeTab === 'tally'
                            ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-xl transform scale-105'
                            : 'bg-white text-gray-700 hover:bg-gray-100 shadow-md border border-gray-200'
                    }`}
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <span>Tally Prime Voucher</span>
                </button>
                <button
                    onClick={() => setActiveTab('excel')}
                    className={`flex-1 px-6 py-4 rounded-lg font-bold text-lg transition-all duration-200 flex items-center justify-center space-x-2 ${
                        activeTab === 'excel'
                            ? 'bg-gradient-to-r from-green-600 to-green-700 text-white shadow-xl transform scale-105'
                            : 'bg-white text-gray-700 hover:bg-gray-100 shadow-md border border-gray-200'
                    }`}
                >
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9 2a2 2 0 00-2 2v8a2 2 0 002 2h6a2 2 0 002-2V6.414A2 2 0 0016.414 5L14 2.586A2 2 0 0012.586 2H9z" />
                    </svg>
                    <span>Excel/CSV Format</span>
                </button>
            </div>

            {/* Content */}
            {activeTab === 'tally' ? <TallyPrimeView /> : <ExcelFormatView />}
        </div>
    );
};

export default TallyFormatDisplay;
