import React from 'react';

/**
 * Loading Spinner Component
 * Clean, minimal design
 */
const LoadingSpinner = ({ message = 'Loading...' }) => {
    return (
        <div className="flex flex-col items-center justify-center">
            {/* Spinner */}
            <div className="relative w-16 h-16 mb-4">
                <div className="absolute top-0 left-0 w-full h-full border-4 border-gray-200 rounded-full"></div>
                <div className="absolute top-0 left-0 w-full h-full border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
            </div>

            {/* Message */}
            <p className="text-gray-700 font-medium">{message}</p>
            <p className="text-sm text-gray-500 mt-2">This may take a few seconds</p>
        </div>
    );
};

export default LoadingSpinner;
