import React, { useState } from 'react';
import FileUpload from './components/FileUpload';
import TallyFormatDisplay from './components/TallyFormatDisplay';
import DownloadButtons from './components/DownloadButtons';
import LoadingSpinner from './components/LoadingSpinner';
import InvoiceHistory from './components/InvoiceHistory';
import { uploadInvoice } from './api/invoiceApi';

function App() {
    const [isLoading, setIsLoading] = useState(false);
    const [invoiceData, setInvoiceData] = useState(null);
    const [error, setError] = useState(null);
    const [showSuccess, setShowSuccess] = useState(false);
    const [activeView, setActiveView] = useState('upload'); // 'upload' or 'history'

    const handleFileSelect = async (file) => {
        setIsLoading(true);
        setError(null);
        setInvoiceData(null);
        setShowSuccess(false);

        try {
            const response = await uploadInvoice(file);

            if (response.success) {
                setInvoiceData(response.data);
                setShowSuccess(true);

                // Auto-hide success message after 5 seconds
                setTimeout(() => setShowSuccess(false), 5000);
            } else {
                // Check if it's a quota error
                if (response.errorType === 'API_QUOTA_EXCEEDED') {
                    throw new Error('⚠️ Google Gemini API quota exceeded. Please wait a few minutes or try again later.');
                }
                throw new Error(response.error || 'Failed to process invoice');
            }
        } catch (err) {
            setError(err.message);
            console.error('Upload error:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleReset = () => {
        setInvoiceData(null);
        setError(null);
        setShowSuccess(false);
    };

    const handleSelectInvoice = (invoice) => {
        setInvoiceData(invoice);
        setActiveView('upload');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b border-gray-200">
                <div className="max-w-6xl mx-auto px-4 py-6">
                    <div className="flex items-center space-x-4">
                        {/* Logo */}
                        <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>

                        {/* Title */}
                        <div>
                            <h1 className="text-2xl font-semibold text-gray-900">Invoice to Tally</h1>
                            <p className="text-sm text-gray-600">AI-powered invoice extraction</p>
                        </div>
                    </div>
                </div>
            </header>

            {/* Navigation Tabs */}
            <div className="bg-white border-b border-gray-200">
                <div className="max-w-6xl mx-auto px-4">
                    <div className="flex space-x-1">
                        <button
                            onClick={() => setActiveView('upload')}
                            className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${activeView === 'upload'
                                    ? 'border-blue-600 text-blue-600'
                                    : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                                }`}
                        >
                            📄 Upload Invoice
                        </button>
                        <button
                            onClick={() => {
                                setActiveView('history');
                                setInvoiceData(null);
                            }}
                            className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${activeView === 'history'
                                    ? 'border-blue-600 text-blue-600'
                                    : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                                }`}
                        >
                            📋 History
                        </button>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <main className="max-w-6xl mx-auto px-4 py-8">
                {/* Upload View */}
                {activeView === 'upload' && (
                    <>
                        {/* Success Toast */}
                        {showSuccess && (
                            <div className="fixed top-4 right-4 bg-green-600 text-white px-6 py-4 rounded-lg shadow-lg animate-slide-up z-50 flex items-center space-x-3">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <div>
                                    <p className="font-medium">Success!</p>
                                    <p className="text-sm text-green-100">Invoice processed successfully</p>
                                </div>
                            </div>
                        )}

                        {/* Error Message */}
                        {error && (
                            <div className="mb-6 bg-red-50 border border-red-200 text-red-800 p-4 rounded-lg animate-slide-up">
                                <div className="flex items-start">
                                    <svg className="w-5 h-5 mr-3 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                    </svg>
                                    <div>
                                        <p className="font-medium">Error</p>
                                        <p className="text-sm mt-1">{error}</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* File Upload Section */}
                        {!isLoading && !invoiceData && (
                            <FileUpload onFileSelect={handleFileSelect} isLoading={isLoading} />
                        )}

                        {/* Loading State */}
                        {isLoading && (
                            <div className="bg-white rounded-lg p-12 shadow-sm border border-gray-200">
                                <LoadingSpinner message="Processing invoice..." />
                            </div>
                        )}

                        {/* Results Section */}
                        {!isLoading && invoiceData && (
                            <>
                                {/* Action Buttons */}
                                <div className="flex justify-start mb-6">
                                    <button
                                        onClick={handleReset}
                                        className="inline-flex items-center space-x-2 bg-gray-900 text-white font-medium py-2.5 px-5 rounded-lg hover:bg-gray-800 transition-colors"
                                    >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                        </svg>
                                        <span>Upload New Invoice</span>
                                    </button>
                                </div>

                                {/* Download Buttons */}
                                <DownloadButtons data={invoiceData} filename="tally_invoice_data" />

                                {/* Tally Format Display */}
                                <TallyFormatDisplay data={invoiceData} />
                            </>
                        )}
                    </>
                )}

                {/* History View */}
                {activeView === 'history' && (
                    <InvoiceHistory onSelectInvoice={handleSelectInvoice} />
                )}
            </main>

            {/* Footer */}
            <footer className="border-t border-gray-200 mt-16">
                <div className="max-w-6xl mx-auto px-4 py-6 text-center text-sm text-gray-600">
                    <p>Built with React · Tailwind CSS · Google Gemini AI · MongoDB</p>
                    <p className="mt-1 text-gray-500">© 2026 Invoice to Tally Converter</p>
                </div>
            </footer>
        </div>
    );
}

export default App;
