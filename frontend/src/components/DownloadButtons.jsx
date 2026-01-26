import React from 'react';
import { convertToCSV, downloadFile } from '../utils/csvConverter';

/**
 * Download Buttons Component
 * Provides JSON and CSV download functionality
 */
const DownloadButtons = ({ data, filename = 'invoice' }) => {
    if (!data) return null;

    const handleDownloadJSON = () => {
        const jsonString = JSON.stringify(data, null, 2);
        const timestamp = new Date().toISOString().split('T')[0];
        downloadFile(
            jsonString,
            `${filename}_${timestamp}.json`,
            'application/json'
        );
    };

    const handleDownloadCSV = () => {
        const csvString = convertToCSV(data);
        console.log('CSV Data:', data);
        console.log('CSV String length:', csvString.length);
        console.log('CSV Preview:', csvString.substring(0, 200));

        const timestamp = new Date().toISOString().split('T')[0];

        // Add UTF-8 BOM for proper Excel compatibility
        const BOM = '\uFEFF';
        const csvWithBOM = BOM + csvString;

        downloadFile(
            csvWithBOM,
            `${filename}_${timestamp}.csv`,
            'text/csv;charset=utf-8'
        );
    };

    return (
        <div className="w-full max-w-4xl mx-auto mt-6 mb-8 animate-fade-in">
            <div className="bg-gradient-to-r from-primary-50 to-accent-50 rounded-2xl p-6 shadow-lg border border-primary-100">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                    <svg className="w-6 h-6 mr-2 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Download Options
                </h3>

                <p className="text-sm text-gray-600 mb-4">
                    Export the extracted invoice data in your preferred format for Tally import
                </p>

                <div className="flex flex-wrap gap-4">
                    {/* Download JSON */}
                    <button
                        onClick={handleDownloadJSON}
                        className="flex-1 min-w-[200px] bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold py-3 px-6 rounded-xl shadow-lg hover:shadow-glow-lg hover:scale-105 transition-all duration-300 flex items-center justify-center space-x-2"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span>Download JSON</span>
                    </button>

                    {/* Download CSV */}
                    <button
                        onClick={handleDownloadCSV}
                        className="flex-1 min-w-[200px] bg-gradient-to-r from-accent-500 to-accent-600 text-white font-semibold py-3 px-6 rounded-xl shadow-lg hover:shadow-glow-lg hover:scale-105 transition-all duration-300 flex items-center justify-center space-x-2"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span>Download CSV</span>
                    </button>
                </div>

                {/* Info */}
                <div className="mt-4 p-3 bg-white/50 rounded-lg border border-primary-200">
                    <p className="text-xs text-gray-600">
                        <strong>💡 Tip:</strong> Use JSON for complete data preservation or CSV for easy import into spreadsheet applications and Tally.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default DownloadButtons;
