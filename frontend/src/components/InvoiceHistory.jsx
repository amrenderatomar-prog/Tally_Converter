import React, { useState, useEffect } from 'react';
import { getAllInvoices, deleteInvoice } from '../api/invoiceApi';

/**
 * Invoice History Component
 * Displays all previously processed invoices with view and delete options
 */
const InvoiceHistory = ({ onSelectInvoice }) => {
    const [invoices, setInvoices] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [deleteConfirm, setDeleteConfirm] = useState(null);

    // Transform MongoDB format to AI extraction format for display
    const transformToAIFormat = (mongoInvoice) => {
        // If rawData exists, use it directly as it contains the complete original AI extraction
        if (mongoInvoice.rawData && typeof mongoInvoice.rawData === 'object') {
            return {
                ...mongoInvoice.rawData,
                _id: mongoInvoice._id,
                createdAt: mongoInvoice.createdAt,
                updatedAt: mongoInvoice.updatedAt,
            };
        }

        // Fallback: transform MongoDB format to AI format
        return {
            _id: mongoInvoice._id,
            invoice_type: mongoInvoice.invoiceType || mongoInvoice.invoice_type || 'Unknown',
            tally_voucher_type: mongoInvoice.tallyVoucherType || mongoInvoice.tally_voucher_type || 'Purchase',
            
            party_ledger: {
                name: mongoInvoice.partyLedger?.name || mongoInvoice.party_ledger?.name || 'N/A',
                gst: mongoInvoice.partyLedger?.gst || mongoInvoice.party_ledger?.gst || null,
                type: mongoInvoice.partyLedger?.type || mongoInvoice.party_ledger?.type || 'Sundry Creditor',
                address: mongoInvoice.partyLedger?.address || mongoInvoice.party_ledger?.address || null,
            },
            
            invoice_details: {
                invoice_number: mongoInvoice.invoiceNumber || mongoInvoice.invoice_details?.invoice_number || null,
                voucher_number: mongoInvoice.invoiceNumber || mongoInvoice.invoice_details?.voucher_number || null,
                invoice_date: mongoInvoice.invoiceDate ? new Date(mongoInvoice.invoiceDate).toLocaleDateString('en-GB') : (mongoInvoice.invoice_details?.invoice_date || 'N/A'),
                due_date: mongoInvoice.dueDate ? new Date(mongoInvoice.dueDate).toLocaleDateString('en-GB') : (mongoInvoice.invoice_details?.due_date || null),
            },
            
            amounts: {
                subtotal: mongoInvoice.amounts?.subtotal || mongoInvoice.amounts?.subtotal || 0,
                total_tax: mongoInvoice.amounts?.taxAmount || mongoInvoice.amounts?.total_tax || 0,
                grand_total: mongoInvoice.amounts?.grandTotal || mongoInvoice.amounts?.grand_total || 0,
                amount_payable: mongoInvoice.amounts?.amountPayable || mongoInvoice.amounts?.grandTotal || mongoInvoice.amounts?.amount_payable || 0,
                discount: mongoInvoice.amounts?.discount || 0,
            },
            
            charges: mongoInvoice.lineItems || mongoInvoice.charges || mongoInvoice.line_items || [],
            line_items: mongoInvoice.lineItems || mongoInvoice.line_items || [],
            
            tax_details: mongoInvoice.taxDetails || mongoInvoice.tax_details || {},
            
            consumer_details: mongoInvoice.consumerDetails || mongoInvoice.consumer_details || null,
            
            createdAt: mongoInvoice.createdAt,
            updatedAt: mongoInvoice.updatedAt,
        };
    };

    useEffect(() => {
        fetchInvoices();
    }, []);

    const fetchInvoices = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await getAllInvoices();
            console.log('API Response:', response);
            console.log('Response.data:', response.data);
            console.log('Response.success:', response.success);
            
            if (response.success) {
                const invoiceList = response.data || [];
                console.log('Invoice list:', invoiceList);
                console.log('Invoice count:', invoiceList.length);
                setInvoices(invoiceList);
            } else {
                setError(response.error || 'Failed to fetch invoices');
            }
        } catch (err) {
            console.error('Fetch error:', err);
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (id) => {
        try {
            const response = await deleteInvoice(id);
            if (response.success) {
                setInvoices(invoices.filter(inv => inv._id !== id));
                setDeleteConfirm(null);
            } else {
                alert('Failed to delete invoice: ' + (response.error || 'Unknown error'));
            }
        } catch (err) {
            alert('Error deleting invoice: ' + err.message);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatCurrency = (amount) => {
        if (!amount && amount !== 0) return '₹0.00';
        return '₹' + parseFloat(amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    const filteredInvoices = invoices.filter(invoice => {
        if (!searchTerm) return true;
        
        const searchLower = searchTerm.toLowerCase();
        const rawData = invoice.rawData || {};
        
        return (
            // Check rawData first (complete data)
            rawData.party_ledger?.name?.toLowerCase().includes(searchLower) ||
            rawData.invoice_details?.invoice_number?.toLowerCase().includes(searchLower) ||
            rawData.invoice_details?.voucher_number?.toLowerCase().includes(searchLower) ||
            rawData.invoice_type?.toLowerCase().includes(searchLower) ||
            // Check both MongoDB format (camelCase) and AI format (snake_case)
            invoice.partyLedger?.name?.toLowerCase().includes(searchLower) ||
            invoice.party_ledger?.name?.toLowerCase().includes(searchLower) ||
            invoice.invoiceNumber?.toLowerCase().includes(searchLower) ||
            invoice.invoice_details?.invoice_number?.toLowerCase().includes(searchLower) ||
            invoice.invoice_details?.voucher_number?.toLowerCase().includes(searchLower) ||
            invoice.invoiceType?.toLowerCase().includes(searchLower) ||
            invoice.invoice_type?.toLowerCase().includes(searchLower)
        );
    });

    console.log('Total invoices:', invoices.length);
    console.log('Filtered invoices:', filteredInvoices.length);
    console.log('Search term:', searchTerm);
    console.log('Invoices data:', invoices);

    if (isLoading) {
        return (
            <div className="flex justify-center items-center py-20">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-lg">
                <div className="flex items-center">
                    <svg className="w-6 h-6 text-red-500 mr-3" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                    <div>
                        <p className="font-bold text-red-800">Error Loading Invoices</p>
                        <p className="text-sm text-red-700">{error}</p>
                    </div>
                </div>
                <button
                    onClick={fetchInvoices}
                    className="mt-4 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
                >
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className="w-full max-w-7xl mx-auto animate-fade-in">
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-t-2xl px-8 py-6 shadow-lg">
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="text-3xl font-bold flex items-center">
                            <svg className="w-8 h-8 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                            Invoice History
                        </h2>
                        <p className="text-indigo-100 text-sm mt-1">Manage your processed invoices</p>
                    </div>
                    <div className="bg-white bg-opacity-20 px-6 py-3 rounded-xl">
                        <p className="text-sm text-indigo-100">Total Invoices</p>
                        <p className="text-3xl font-bold">{invoices.length}</p>
                    </div>
                </div>
            </div>

            {/* Search Bar */}
            <div className="bg-white px-8 py-4 border-b">
                <div className="relative">
                    <input
                        type="text"
                        placeholder="Search by party name, invoice number, or type..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 border-2 border-gray-300 rounded-xl focus:border-indigo-500 focus:ring focus:ring-indigo-200 transition-all"
                    />
                    <svg className="w-6 h-6 text-gray-400 absolute left-4 top-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </div>
            </div>

            {/* Invoice List */}
            <div className="bg-white rounded-b-2xl shadow-2xl overflow-hidden">
                {filteredInvoices.length === 0 ? (
                    <div className="text-center py-20">
                        <svg className="w-24 h-24 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <p className="text-xl text-gray-500 font-semibold">
                            {searchTerm ? 'No invoices found' : 'No invoices yet'}
                        </p>
                        <p className="text-sm text-gray-400 mt-2">
                            {searchTerm ? 'Try a different search term' : 'Upload your first invoice to get started'}
                        </p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-200">
                        {filteredInvoices.map((invoice) => {
                            // Use rawData if available, otherwise use MongoDB fields
                            const rawData = invoice.rawData || {};
                            
                            // Handle both MongoDB format (camelCase) and AI format (snake_case)
                            const partyName = rawData.party_ledger?.name || invoice.partyLedger?.name || invoice.party_ledger?.name || 'Unknown Party';
                            const invoiceType = rawData.invoice_type || invoice.invoiceType || invoice.invoice_type || 'N/A';
                            const invoiceNumber = rawData.invoice_details?.invoice_number || rawData.invoice_details?.voucher_number || invoice.invoiceNumber || invoice.invoice_details?.invoice_number || invoice.invoice_details?.voucher_number || 'N/A';
                            const invoiceDate = rawData.invoice_details?.invoice_date || (invoice.invoiceDate ? new Date(invoice.invoiceDate).toLocaleDateString('en-GB') : (invoice.invoice_details?.invoice_date || 'N/A'));
                            const amount = rawData.amounts?.amount_payable || rawData.amounts?.grand_total || invoice.amounts?.grandTotal || invoice.amounts?.amountPayable || invoice.amounts?.amount_payable || invoice.amounts?.total_amount || invoice.amounts?.grand_total || 0;
                            const isDeleting = deleteConfirm === invoice._id;

                            return (
                                <div
                                    key={invoice._id}
                                    className="p-6 hover:bg-gray-50 transition-colors"
                                >
                                    <div className="flex items-start justify-between">
                                        {/* Invoice Info */}
                                        <div className="flex-1">
                                            <div className="flex items-start space-x-4">
                                                <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center flex-shrink-0">
                                                    <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                    </svg>
                                                </div>
                                                <div className="flex-1">
                                                    <h3 className="text-lg font-bold text-gray-900">
                                                        {partyName}
                                                    </h3>
                                                    <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                                                        <div>
                                                            <span className="text-gray-500">Type:</span>
                                                            <span className="ml-2 font-semibold text-indigo-700">
                                                                {invoiceType}
                                                            </span>
                                                        </div>
                                                        <div>
                                                            <span className="text-gray-500">Invoice #:</span>
                                                            <span className="ml-2 font-semibold">
                                                                {invoiceNumber}
                                                            </span>
                                                        </div>
                                                        <div>
                                                            <span className="text-gray-500">Date:</span>
                                                            <span className="ml-2 font-semibold">
                                                                {invoiceDate}
                                                            </span>
                                                        </div>
                                                        <div>
                                                            <span className="text-gray-500">Amount:</span>
                                                            <span className="ml-2 font-bold text-green-700">
                                                                {formatCurrency(amount)}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className="mt-2 text-xs text-gray-400">
                                                        Processed: {formatDate(invoice.createdAt)}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="flex items-center space-x-2 ml-4">
                                            {!isDeleting ? (
                                                <>
                                                    <button
                                                        onClick={() => onSelectInvoice(transformToAIFormat(invoice))}
                                                        className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold px-4 py-2 rounded-lg shadow-md hover:shadow-lg hover:scale-105 transition-all"
                                                    >
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                        </svg>
                                                        <span>View</span>
                                                    </button>
                                                    <button
                                                        onClick={() => setDeleteConfirm(invoice._id)}
                                                        className="inline-flex items-center space-x-2 bg-gradient-to-r from-red-600 to-red-700 text-white font-semibold px-4 py-2 rounded-lg shadow-md hover:shadow-lg hover:scale-105 transition-all"
                                                    >
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                        </svg>
                                                        <span>Delete</span>
                                                    </button>
                                                </>
                                            ) : (
                                                <div className="bg-red-50 border border-red-300 rounded-lg px-4 py-2">
                                                    <p className="text-sm text-red-800 font-semibold mb-2">Confirm Delete?</p>
                                                    <div className="flex space-x-2">
                                                        <button
                                                            onClick={() => handleDelete(invoice._id)}
                                                            className="bg-red-600 text-white px-3 py-1 rounded text-sm font-semibold hover:bg-red-700"
                                                        >
                                                            Yes
                                                        </button>
                                                        <button
                                                            onClick={() => setDeleteConfirm(null)}
                                                            className="bg-gray-300 text-gray-700 px-3 py-1 rounded text-sm font-semibold hover:bg-gray-400"
                                                        >
                                                            No
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Refresh Button */}
            <div className="text-center mt-6">
                <button
                    onClick={fetchInvoices}
                    className="inline-flex items-center space-x-2 bg-gray-600 text-white font-semibold px-6 py-3 rounded-xl shadow-lg hover:bg-gray-700 hover:scale-105 transition-all"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    <span>Refresh</span>
                </button>
            </div>
        </div>
    );
};

export default InvoiceHistory;
