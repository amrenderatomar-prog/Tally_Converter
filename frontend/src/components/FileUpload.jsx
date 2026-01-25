import React, { useState, useRef } from 'react';

/**
 * File Upload Component with Drag & Drop
 * Allows users to upload invoice images
 */
const FileUpload = ({ onFileSelect, isLoading }) => {
    const [isDragging, setIsDragging] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const fileInputRef = useRef(null);

    const handleDragEnter = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        const files = e.dataTransfer.files;
        if (files && files.length > 0) {
            handleFile(files[0]);
        }
    };

    const handleFileInput = (e) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            handleFile(files[0]);
        }
    };

    const handleFile = (file) => {
        // Validate file type (images only - PDFs not supported by OCR)
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
        if (!validTypes.includes(file.type)) {
            alert('Please upload a valid image file (JPEG, PNG, GIF, WebP). PDFs are not supported.');
            return;
        }
        // Validate file size (10MB)
        if (file.size > 10 * 1024 * 1024) {
            alert('File size must be less than 10MB');
            return;
        }

        setSelectedFile(file);

        // Create preview for images
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result);
            };
            reader.readAsDataURL(file);
        } else {
            setPreview(null);
        }
    };

    const handleUpload = () => {
        if (selectedFile && onFileSelect) {
            onFileSelect(selectedFile);
        }
    };

    const handleReset = () => {
        setSelectedFile(null);
        setPreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    return (
        <div className="w-full max-w-2xl mx-auto animate-slide-up">
            {/* Drag & Drop Area */}
            <div
                className={`relative border-3 border-dashed rounded-2xl p-12 text-center transition-all duration-300 ${isDragging
                    ? 'border-primary-500 bg-primary-50 scale-105'
                    : selectedFile
                        ? 'border-green-400 bg-green-50'
                        : 'border-gray-300 bg-white hover:border-primary-400 hover:bg-primary-50/30'
                    } ${isLoading ? 'opacity-50 pointer-events-none' : ''}`}
                onDragEnter={handleDragEnter}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
            >
                {/* Upload Icon */}
                <div className="mb-4">
                    {selectedFile ? (
                        <svg className="w-20 h-20 mx-auto text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    ) : (
                        <svg className="w-20 h-20 mx-auto text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                    )}
                </div>

                {/* Text */}
                <div className="mb-6">
                    {selectedFile ? (
                        <>
                            <p className="text-lg font-semibold text-green-700 mb-2">File Selected!</p>
                            <p className="text-sm text-gray-600 font-medium">{selectedFile.name}</p>
                            <p className="text-xs text-gray-500 mt-1">
                                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                        </>
                    ) : (
                        <>
                            <p className="text-lg font-semibold text-gray-700 mb-2">
                                Drag & drop your invoice here
                            </p>
                            <p className="text-sm text-gray-500">or click to browse</p>
                            <p className="text-xs text-gray-400 mt-2">
                                Supports: JPEG, PNG, GIF, WebP (Max 10MB)
                            </p>
                        </>
                    )}
                </div>

                {/* File Input */}
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                    onChange={handleFileInput}
                    className="hidden"
                    id="file-upload"
                    disabled={isLoading}
                />

                {/* Browse Button */}
                {!selectedFile && (
                    <label
                        htmlFor="file-upload"
                        className="inline-block bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold py-3 px-8 rounded-xl cursor-pointer hover:shadow-glow-lg hover:scale-105 transition-all duration-300"
                    >
                        Browse Files
                    </label>
                )}
            </div>

            {/* Preview */}
            {preview && (
                <div className="mt-6 p-4 bg-white rounded-xl shadow-lg animate-fade-in">
                    <p className="text-sm font-semibold text-gray-700 mb-3">Preview:</p>
                    <img
                        src={preview}
                        alt="Invoice preview"
                        className="max-h-64 mx-auto rounded-lg shadow-md"
                    />
                </div>
            )}

            {/* Action Buttons */}
            {selectedFile && (
                <div className="flex gap-4 mt-6 justify-center animate-fade-in">
                    <button
                        onClick={handleUpload}
                        disabled={isLoading}
                        className="btn-primary"
                    >
                        {isLoading ? 'Processing...' : 'Extract Data'}
                    </button>
                    <button
                        onClick={handleReset}
                        disabled={isLoading}
                        className="bg-gray-200 text-gray-700 font-semibold py-3 px-6 rounded-xl hover:bg-gray-300 transition-all duration-300"
                    >
                        Clear
                    </button>
                </div>
            )}
        </div>
    );
};

export default FileUpload;
