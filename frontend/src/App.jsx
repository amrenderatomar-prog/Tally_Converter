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
                    throw new Error('⚠️ Google Gemini API quota exceeded (20 requests/day). Please wait a few minutes or try again tomorrow. Consider upgrading to a paid plan for unlimited usage.');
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
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 py-8 px-4">
            {/* Header */}
            <header className="text-center mb-12 animate-fade-in">
                <div className="inline-block mb-4">
                    <div className="w-24 h-24 mx-auto bg-gradient-to-br from-blue-600 to-indigo-600 rounded-3xl shadow-2xl flex items-center justify-center transform hover:rotate-6 hover:scale-110 transition-all duration-300">
                        <svg className="w-14 h-14 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                    </div>
                </div>

                <h1 className="text-5xl md:text-6xl font-extrabold mb-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                    Invoice to Tally Prime
                </h1>

                <p className="text-xl text-gray-700 max-w-2xl mx-auto mb-4 font-medium">
                    AI-Powered Invoice Extraction for Tally Prime
                </p>

                <div className="flex items-center justify-center space-x-6 text-sm text-gray-600">
                    <span className="flex items-center bg-white px-4 py-2 rounded-full shadow-md">
                        <svg className="w-5 h-5 mr-2 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <span className="font-semibold">Vision AI</span>
                    </span>
                    <span className="flex items-center bg-white px-4 py-2 rounded-full shadow-md">
                        <svg className="w-5 h-5 mr-2 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <span className="font-semibold">Tally Ready</span>
                    </span>
                    <span className="flex items-center bg-white px-4 py-2 rounded-full shadow-md">
                        <svg className="w-5 h-5 mr-2 text-purple-500" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <span className="font-semibold">MongoDB</span>
                    </span>
                </div>
            </header>

            {/* Navigation Tabs */}
            <div className="max-w-7xl mx-auto mb-8">
                <div className="flex space-x-2 bg-white rounded-xl p-2 shadow-lg">
                    <button
                        onClick={() => setActiveView('upload')}
                        className={`flex-1 px-6 py-4 rounded-lg font-bold text-lg transition-all duration-200 flex items-center justify-center space-x-2 ${
                            activeView === 'upload'
                                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-xl'
                                : 'text-gray-600 hover:bg-gray-100'
                        }`}
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        <span>Upload Invoice</span>
                    </button>
                    <button
                        onClick={() => {
                            setActiveView('history');
                            setInvoiceData(null);
                        }}
                        className={`flex-1 px-6 py-4 rounded-lg font-bold text-lg transition-all duration-200 flex items-center justify-center space-x-2 ${
                            activeView === 'history'
                                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-xl'
                                : 'text-gray-600 hover:bg-gray-100'
                        }`}
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>Invoice History</span>
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto">
                {/* Upload View */}
                {activeView === 'upload' && (
                    <>
                        {/* Success Toast */}
                        {showSuccess && (
                            <div className="fixed top-4 right-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-4 rounded-xl shadow-2xl animate-slide-up z-50 flex items-center space-x-3">
                                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <div>
                                    <p className="font-bold">Success!</p>
                                    <p className="text-sm text-green-100">Invoice processed and stored in database</p>
                                </div>
                            </div>
                        )}

                        {/* Error Message */}
                        {error && (
                            <div className="max-w-2xl mx-auto mb-6 bg-red-50 border-l-4 border-red-500 text-red-800 p-4 rounded-lg shadow-lg animate-slide-up">
                                <div className="flex items-center">
                                    <svg className="w-6 h-6 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                    </svg>
                                    <div>
                                        <p className="font-bold">Error</p>
                                        <p className="text-sm">{error}</p>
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
                            <div className="bg-white rounded-2xl p-12 shadow-2xl max-w-2xl mx-auto">
                                <LoadingSpinner message="Extracting invoice data with AI..." />
                            </div>
                        )}

                        {/* Results Section */}
                        {!isLoading && invoiceData && (
                            <>
                                {/* Action Buttons */}
                                <div className="flex justify-center space-x-4 mb-8">
                                    <button
                                        onClick={handleReset}
                                        className="inline-flex items-center space-x-2 bg-gradient-to-r from-gray-700 to-gray-800 text-white font-bold py-3 px-8 rounded-xl shadow-lg hover:shadow-2xl hover:scale-105 transition-all duration-300"
                                    >
                                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
            <footer className="text-center mt-16 pb-8 text-gray-600 text-sm">
                <p className="font-semibold">Built with React · Tailwind CSS · Google Gemini AI · MongoDB Atlas</p>
                <p className="mt-2 text-gray-500">© 2026 Invoice to Tally Prime Converter</p>
            </footer>
        </div>
    );
}

export default App;
