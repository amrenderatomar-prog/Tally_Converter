import React, { useState } from 'react';

/**
 * Tally Professional Excel Format Display Component
 * Displays invoice data in Tally-style Excel spreadsheet format
 */
const TallyFormatDisplay = ({ data }) => {
    const [viewMode, setViewMode] = useState('table'); // 'table' or 'voucher'
    
    if (!data) return null;

    const formatAmount = (amount) => {
        if (!amount && amount !== 0) return '0.00';
        const num = typeof amount === 'string' ? parseFloat(amount.replace(/[^0-9.-]/g, '')) : amount;
        return isNaN(num) ? '0.00' : num.toFixed(2);
    };

    // Excel-style Table View (Main Tally Format)
    const ExcelTableView = () => (
        <div className="w-full overflow-x-auto">
            {/* Tally Header - Excel Style */}
            <div className="bg-blue-900 text-white px-6 py-3 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <h2 className="text-lg font-bold">TALLY PRIME - VOUCHER VIEW</h2>
                    <span className="text-xs bg-blue-700 px-3 py-1 rounded">
                        {data.invoice_type || 'Invoice'}
                    </span>
                </div>
                <div className="flex space-x-2">
                    <button
                        onClick={() => setViewMode('table')}
                        className={`px-3 py-1 text-xs rounded ${viewMode === 'table' ? 'bg-white text-blue-900' : 'bg-blue-700'}`}
                    >
                        📊 Table View
                    </button>
                    <button
                        onClick={() => setViewMode('voucher')}
                        className={`px-3 py-1 text-xs rounded ${viewMode === 'voucher' ? 'bg-white text-blue-900' : 'bg-blue-700'}`}
                    >
                        📄 Voucher View
                    </button>
                </div>
            </div>

            {/* Excel-style Spreadsheet Table */}
            <div className="bg-white border-2 border-gray-300">
                {/* Company/Party Header Row */}
                <table className="w-full border-collapse">
                    <tbody>
                        <tr className="bg-gray-100 border-b-2 border-gray-400">
                            <td className="px-4 py-2 font-bold text-sm border-r border-gray-300 w-32">PARTY NAME</td>
                            <td className="px-4 py-2 font-semibold text-blue-900" colSpan="3">
                                {data.party_ledger?.name || '-'}
                            </td>
                            <td className="px-4 py-2 font-bold text-sm border-l border-gray-300 w-32">VOUCHER NO.</td>
                            <td className="px-4 py-2 font-mono">
                                {data.invoice_details?.voucher_number || data.invoice_details?.invoice_number || data.invoice_details?.bill_number || '-'}
                            </td>
                        </tr>
                        <tr className="bg-gray-50 border-b border-gray-300">
                            <td className="px-4 py-2 font-bold text-sm border-r border-gray-300">GSTIN</td>
                            <td className="px-4 py-2 font-mono text-sm">
                                {data.party_ledger?.gst || data.party_ledger?.gstin || '-'}
                            </td>
                            <td className="px-4 py-2 font-bold text-sm border-l border-gray-300">ADDRESS</td>
                            <td className="px-4 py-2 text-sm">{data.party_ledger?.address || '-'}</td>
                            <td className="px-4 py-2 font-bold text-sm border-l border-gray-300">DATE</td>
                            <td className="px-4 py-2 font-mono">
                                {data.invoice_details?.invoice_date || data.invoice_details?.bill_date || '-'}
                            </td>
                        </tr>
                    </tbody>
                </table>

                {/* Line Items Table - Excel Grid Style */}
                {data.line_items && data.line_items.length > 0 && (
                    <div className="border-t-2 border-gray-400">
                        <div className="bg-blue-100 px-4 py-2 border-b-2 border-blue-300">
                            <h3 className="text-sm font-bold text-blue-900">PARTICULARS</h3>
                        </div>
                        <table className="w-full border-collapse text-sm">
                            <thead>
                                <tr className="bg-gray-200 border-b-2 border-gray-400">
                                    <th className="px-3 py-2 text-left border-r border-gray-300 font-bold w-12">#</th>
                                    <th className="px-3 py-2 text-left border-r border-gray-300 font-bold">NAME OF ITEM / LEDGER</th>
                                    <th className="px-3 py-2 text-center border-r border-gray-300 font-bold w-24">HSN/SAC</th>
                                    <th className="px-3 py-2 text-right border-r border-gray-300 font-bold w-20">QTY</th>
                                    <th className="px-3 py-2 text-right border-r border-gray-300 font-bold w-24">RATE</th>
                                    <th className="px-3 py-2 text-right border-r border-gray-300 font-bold w-20">GST%</th>
                                    <th className="px-3 py-2 text-right font-bold w-28">AMOUNT</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.line_items.map((item, index) => (
                                    <tr key={index} className="border-b border-gray-200 hover:bg-blue-50">
                                        <td className="px-3 py-2 text-center border-r border-gray-300 text-gray-600">{index + 1}</td>
                                        <td className="px-3 py-2 border-r border-gray-300 font-medium">
                                            {item.description || item.item || item.item_name || item.particulars || '-'}
                                        </td>
                                        <td className="px-3 py-2 text-center border-r border-gray-300 font-mono text-xs">
                                            {item.hsn_code || item.hsn || '-'}
                                        </td>
                                        <td className="px-3 py-2 text-right border-r border-gray-300 font-mono">
                                            {item.quantity || '-'}
                                        </td>
                                        <td className="px-3 py-2 text-right border-r border-gray-300 font-mono">
                                            {formatAmount(item.rate || item.price)}
                                        </td>
                                        <td className="px-3 py-2 text-right border-r border-gray-300 font-mono">
                                            {item.tax_rate || item.gst_rate || '-'}
                                        </td>
                                        <td className="px-3 py-2 text-right font-mono font-semibold">
                                            {formatAmount(item.amount || item.total)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Tax Table */}
                {data.tax_breakdown && data.tax_breakdown.length > 0 && (
                    <div className="border-t-2 border-gray-400">
                        <div className="bg-orange-100 px-4 py-2 border-b border-orange-200">
                            <h3 className="text-sm font-bold text-orange-900">GST ALLOCATION</h3>
                        </div>
                        <table className="w-full border-collapse text-sm">
                            <thead>
                                <tr className="bg-gray-100 border-b border-gray-300">
                                    <th className="px-4 py-2 text-left border-r border-gray-300 font-bold">TAX TYPE</th>
                                    <th className="px-4 py-2 text-right border-r border-gray-300 font-bold w-24">RATE (%)</th>
                                    <th className="px-4 py-2 text-right border-r border-gray-300 font-bold w-32">TAXABLE AMT</th>
                                    <th className="px-4 py-2 text-right font-bold w-32">TAX AMOUNT</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.tax_breakdown.map((tax, index) => (
                                    <tr key={index} className="border-b border-gray-200">
                                        <td className="px-4 py-2 border-r border-gray-300">{tax.tax_type || tax.type || 'GST'}</td>
                                        <td className="px-4 py-2 text-right border-r border-gray-300 font-mono">{tax.tax_rate || tax.rate || '-'}</td>
                                        <td className="px-4 py-2 text-right border-r border-gray-300 font-mono">{formatAmount(tax.taxable_amount || tax.amount)}</td>
                                        <td className="px-4 py-2 text-right font-mono font-semibold">{formatAmount(tax.tax_amount || tax.tax)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Amount Summary - Excel Style */}
                <div className="border-t-2 border-gray-400">
                    <table className="w-full border-collapse text-sm">
                        <tbody>
                            {(data.amounts?.subtotal || data.amounts?.sub_total) && (
                                <tr className="border-b border-gray-200">
                                    <td className="px-4 py-2 text-right font-semibold bg-gray-50">SUBTOTAL</td>
                                    <td className="px-4 py-2 text-right font-mono font-semibold w-40">
                                        ₹ {formatAmount(data.amounts.subtotal || data.amounts.sub_total)}
                                    </td>
                                </tr>
                            )}
                            {data.amounts?.discount && parseFloat(data.amounts.discount) > 0 && (
                                <tr className="border-b border-gray-200">
                                    <td className="px-4 py-2 text-right font-semibold bg-gray-50">DISCOUNT (-)</td>
                                    <td className="px-4 py-2 text-right font-mono font-semibold w-40 text-red-600">
                                        ₹ {formatAmount(data.amounts.discount)}
                                    </td>
                                </tr>
                            )}
                            {(data.amounts?.total_tax || data.amounts?.tax_amount) && (
                                <tr className="border-b border-gray-200">
                                    <td className="px-4 py-2 text-right font-semibold bg-gray-50">TOTAL TAX (+)</td>
                                    <td className="px-4 py-2 text-right font-mono font-semibold w-40">
                                        ₹ {formatAmount(data.amounts.total_tax || data.amounts.tax_amount)}
                                    </td>
                                </tr>
                            )}
                            {data.amounts?.round_off && (
                                <tr className="border-b border-gray-200">
                                    <td className="px-4 py-2 text-right font-semibold bg-gray-50">ROUND OFF</td>
                                    <td className="px-4 py-2 text-right font-mono font-semibold w-40">
                                        ₹ {formatAmount(data.amounts.round_off)}
                                    </td>
                                </tr>
                            )}
                            <tr className="bg-blue-900 text-white border-t-4 border-blue-900">
                                <td className="px-4 py-3 text-right font-bold text-lg">GRAND TOTAL</td>
                                <td className="px-4 py-3 text-right font-mono font-bold text-xl w-40">
                                    ₹ {formatAmount(data.amounts?.grand_total || data.amounts?.total_amount || data.amounts?.amount_payable)}
                                </td>
                            </tr>
                            {(data.amounts?.due_amount || data.amounts?.balance_due) && (
                                <tr className="bg-red-50 border-t-2 border-red-300">
                                    <td className="px-4 py-2 text-right font-bold text-red-700">BALANCE DUE</td>
                                    <td className="px-4 py-2 text-right font-mono font-bold text-red-700 w-40">
                                        ₹ {formatAmount(data.amounts.due_amount || data.amounts.balance_due)}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );

    // Voucher View (Original Format)
    const VoucherView = () => (
        <div className="w-full">
            <div className="bg-gradient-to-r from-blue-900 to-blue-800 text-white px-4 py-3 rounded-t-lg">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-bold">VOUCHER ENTRY</h2>
                        <p className="text-xs text-blue-200">{data.tally_voucher_type || 'Purchase'} Voucher</p>
                    </div>
                    <div className="text-right">
                        <div className="text-xs text-blue-200">Type</div>
                        <div className="text-sm font-semibold">{data.invoice_type || 'Invoice'}</div>
                    </div>
                </div>
            </div>
            
            <div className="bg-white border-2 border-gray-300 rounded-b-lg p-6">
                <div className="grid grid-cols-2 gap-6 mb-6">
                    <div>
                        <h3 className="font-bold mb-2">Party Details</h3>
                        <p className="text-sm"><span className="font-semibold">Name:</span> {data.party_ledger?.name || '-'}</p>
                        <p className="text-sm"><span className="font-semibold">GSTIN:</span> {data.party_ledger?.gst || data.party_ledger?.gstin || '-'}</p>
                    </div>
                    <div>
                        <h3 className="font-bold mb-2">Invoice Details</h3>
                        <p className="text-sm"><span className="font-semibold">Number:</span> {data.invoice_details?.invoice_number || '-'}</p>
                        <p className="text-sm"><span className="font-semibold">Date:</span> {data.invoice_details?.invoice_date || '-'}</p>
                    </div>
                </div>
                
                <div className="text-right mt-6 pt-6 border-t-2">
                    <p className="text-2xl font-bold text-blue-900">₹ {formatAmount(data.amounts?.grand_total || data.amounts?.total_amount)}</p>
                </div>
            </div>
        </div>
    );

    return (
        <div className="w-full animate-fade-in">
            {viewMode === 'table' ? <ExcelTableView /> : <VoucherView />}
        </div>
    );
};

export default TallyFormatDisplay;
