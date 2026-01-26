import React from 'react';

/**
 * Loading Spinner Component
 * Displays animated spinner with optional message
 */
const LoadingSpinner = ({ message = 'Processing...' }) => {
    return (
        <div className="flex flex-col items-center justify-center py-12 animate-fade-in">
            {/* Spinner */}
            <div className="relative w-24 h-24 mb-6">
                {/* Outer ring */}
                <div className="absolute inset-0 border-4 border-primary-200 rounded-full"></div>
                {/* Spinning ring */}
                <div className="absolute inset-0 border-4 border-transparent border-t-primary-500 border-r-primary-500 rounded-full animate-spin"></div>
                {/* Inner pulsing circle */}
                <div className="absolute inset-3 bg-gradient-to-br from-primary-400 to-accent-400 rounded-full animate-pulse-slow opacity-30"></div>
            </div>

            {/* Message */}
            <p className="text-lg font-semibold text-gray-700 mb-2">{message}</p>

            {/* Sub-message */}
            <p className="text-sm text-gray-500 text-center max-w-md">
                This may take a moment as we extract and analyze your invoice data...
            </p>

            {/* Progress dots */}
            <div className="flex space-x-2 mt-4">
                <div className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
            </div>
        </div>
    );
};

export default LoadingSpinner;
