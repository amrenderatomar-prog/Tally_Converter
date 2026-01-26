import React, { useState, useEffect } from 'react';
import { getAllInvoices, deleteInvoice } from '../api/invoiceApi';

/**
 * Invoice History Component
 * Tally Excel-style table view with delete functionality
 */
const InvoiceHistory = ({ onSelectInvoice }) => {
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [deleteConfirm, setDeleteConfirm] = useState(null);

    useEffect(() => {
        fetchInvoices();
    }, [page]);

    const fetchInvoices = async () => {
        setLoading(true);
        setError(null);

        try {
            const response = await getAllInvoices({ page, limit: 10 });
            if (response.success) {
                setInvoices(response.data || []);
                setTotalPages(response.pagination?.pages || 1);
            } else {
                // Check if database is disabled
                if (response.error?.includes('database') || response.error?.includes('MongoDB')) {
                    setError('Database is not configured. Invoice history is not available.');
                    setInvoices([]);
                } else {
                    throw new Error(response.error || 'Failed to fetch invoices');
                }
            }
        } catch (err) {
            // Handle database disabled error
            if (err.message?.includes('database') || err.message?.includes('MongoDB')) {
                setError('Database is not configured. Invoice history requires MongoDB connection.');
            } else {
                setError(err.message);
            }
            console.error('Error fetching invoices:', err);
            setInvoices([]);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        try {
            await deleteInvoice(id);
            setDeleteConfirm(null);
            fetchInvoices(); // Refresh list
        } catch (err) {
            setError(err.message);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', { 
            day: '2-digit',
            month: 'short', 
            year: 'numeric' 
        });
    };

    const formatAmount = (amount) => {
        if (!amount) return '₹0.00';
        return `₹${Number(amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    if (loading) {
        return (
            <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                <div className="w-12 h-12 mx-auto mb-4 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>
                <p className="text-gray-600">Loading invoices...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                <div className="flex items-start">
                    <svg className="w-6 h-6 text-red-600 mr-3 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                    <div>
                        <p className="font-medium text-red-900">Error loading invoices</p>
                        <p className="text-sm text-red-700 mt-1">{error}</p>
                        <button
                            onClick={fetchInvoices}
                            className="mt-3 text-sm text-red-700 hover:text-red-900 font-medium"
                        >
                            Try again
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (invoices.length === 0 && !error) {
        return (
            <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                <svg className="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p className="text-gray-600 font-medium">No invoices found</p>
                <p className="text-sm text-gray-500 mt-1">Upload your first invoice to get started</p>
                <p className="text-xs text-amber-600 mt-3">
                    💡 Note: Invoice history requires MongoDB configuration in backend/.env
                </p>
            </div>
        );
    }

    return (
        <div className="animate-fade-in">
            {/* Tally-style Header */}
            <div className="bg-blue-900 text-white px-6 py-3 rounded-t-lg flex items-center justify-between">
                <div>
                    <h2 className="text-lg font-bold">INVOICE REGISTER</h2>
                    <p className="text-xs text-blue-200">Total Records: {invoices.length}</p>
                </div>
                <button
                    onClick={fetchInvoices}
                    className="px-4 py-2 bg-blue-700 hover:bg-blue-600 rounded text-sm font-medium"
                >
                    🔄 Refresh
                </button>
            </div>

            {/* Tally Excel-style Table */}
            <div className="bg-white border-2 border-gray-300 overflow-hidden rounded-b-lg">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-sm">
                        <thead>
                            <tr className="bg-gray-200 border-b-2 border-gray-400">
                                <th className="px-4 py-3 text-left border-r border-gray-300 font-bold w-12">#</th>
                                <th className="px-4 py-3 text-left border-r border-gray-300 font-bold">INVOICE NO.</th>
                                <th className="px-4 py-3 text-left border-r border-gray-300 font-bold">DATE</th>
                                <th className="px-4 py-3 text-left border-r border-gray-300 font-bold">PARTY NAME</th>
                                <th className="px-4 py-3 text-left border-r border-gray-300 font-bold">TYPE</th>
                                <th className="px-4 py-3 text-right border-r border-gray-300 font-bold">AMOUNT</th>
                                <th className="px-4 py-3 text-center font-bold w-32">ACTIONS</th>
                            </tr>
                        </thead>
                        <tbody>
                            {invoices.map((invoice, index) => (
                                <tr 
                                    key={invoice._id}
                                    className="border-b border-gray-200 hover:bg-blue-50 cursor-pointer"
                                >
                                    <td className="px-4 py-3 text-center border-r border-gray-300 text-gray-600">
                                        {(page - 1) * 10 + index + 1}
                                    </td>
                                    <td 
                                        className="px-4 py-3 border-r border-gray-300 font-mono font-semibold text-blue-900"
                                        onClick={() => onSelectInvoice(invoice.rawData)}
                                    >
                                        {invoice.invoiceNumber || '-'}
                                    </td>
                                    <td className="px-4 py-3 border-r border-gray-300 font-mono text-xs">
                                        {formatDate(invoice.invoiceDate || invoice.createdAt)}
                                    </td>
                                    <td 
                                        className="px-4 py-3 border-r border-gray-300 font-medium"
                                        onClick={() => onSelectInvoice(invoice.rawData)}
                                    >
                                        {invoice.partyLedger?.name || '-'}
                                    </td>
                                    <td className="px-4 py-3 border-r border-gray-300">
                                        <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                                            {invoice.invoiceType || 'Unknown'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-right border-r border-gray-300 font-mono font-semibold">
                                        {formatAmount(invoice.amounts?.grandTotal)}
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <div className="flex items-center justify-center space-x-2">
                                            <button
                                                onClick={() => onSelectInvoice(invoice.rawData)}
                                                className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-medium"
                                                title="View"
                                            >
                                                👁️ View
                                            </button>
                                            <button
                                                onClick={() => setDeleteConfirm(invoice._id)}
                                                className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded text-xs font-medium"
                                                title="Delete"
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Summary Footer */}
                <div className="bg-gray-100 px-6 py-3 border-t-2 border-gray-400 flex justify-between items-center">
                    <div className="text-sm text-gray-700">
                        Showing {(page - 1) * 10 + 1} - {Math.min(page * 10, invoices.length)} of {invoices.length} records
                    </div>
                    <div className="text-sm font-semibold text-blue-900">
                        Total Value: {formatAmount(invoices.reduce((sum, inv) => sum + (inv.amounts?.grandTotal || 0), 0))}
                    </div>
                </div>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-center space-x-2 mt-6">
                    <button
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        disabled={page === 1}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        ← Previous
                    </button>
                    <span className="text-sm text-gray-600 font-medium">
                        Page {page} of {totalPages}
                    </span>
                    <button
                        onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                        disabled={page === totalPages}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Next →
                    </button>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteConfirm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                        <h3 className="text-lg font-bold text-gray-900 mb-2">Confirm Delete</h3>
                        <p className="text-gray-600 mb-6">Are you sure you want to delete this invoice? This action cannot be undone.</p>
                        <div className="flex space-x-3 justify-end">
                            <button
                                onClick={() => setDeleteConfirm(null)}
                                className="px-4 py-2 bg-gray-300 hover:bg-gray-400 text-gray-800 rounded font-medium"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => handleDelete(deleteConfirm)}
                                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded font-medium"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default InvoiceHistory;
