import React from 'react';
import { convertToCSV, downloadFile } from '../utils/csvConverter';
import { convertToTallyXML } from '../utils/tallyXmlConverter';

/**
 * Download Buttons Component
 * Clean, minimal design with solid colors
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

    const handleDownloadTallyXML = () => {
        const tallyXmlString = convertToTallyXML(data);
        const timestamp = new Date().toISOString().split('T')[0];
        downloadFile(
            tallyXmlString,
            `${filename}_tally_${timestamp}.xml`,
            'application/xml'
        );
    };

    return (
        <div className="w-full mb-6 animate-fade-in">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-base font-semibold text-gray-900 mb-1 flex items-center">
                    <svg className="w-5 h-5 mr-2 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Download Options
                </h3>

                <p className="text-sm text-gray-600 mb-4">
                    Export the extracted invoice data for Tally import
                </p>

                {/* Tally Import Button - Featured */}
                <div className="mb-4">
                    <button
                        onClick={handleDownloadTallyXML}
                        className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold py-3 px-6 rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg flex items-center justify-center space-x-2"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span>Download for Tally (XML)</span>
                    </button>
                    <p className="text-xs text-gray-500 mt-2 text-center">
                        Direct import to Tally via Gateway → Import → Vouchers
                    </p>
                </div>

                <div className="border-t border-gray-200 pt-4 mb-3">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Other Formats</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    {/* Download JSON */}
                    <button
                        onClick={handleDownloadJSON}
                        className="bg-blue-600 text-white font-medium py-2 px-3 rounded-lg hover:bg-blue-700 transition-colors flex flex-col items-center justify-center space-y-1"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span className="text-xs">JSON</span>
                    </button>

                    {/* Download CSV */}
                    <button
                        onClick={handleDownloadCSV}
                        className="bg-green-600 text-white font-medium py-2 px-3 rounded-lg hover:bg-green-700 transition-colors flex flex-col items-center justify-center space-y-1"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span className="text-xs">CSV</span>
                    </button>
                </div>

                
                </div>
            </div>
       
    );
};

export default DownloadButtons;
