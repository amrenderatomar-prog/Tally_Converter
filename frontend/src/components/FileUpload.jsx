import React, { useState, useRef } from 'react';

/**
 * File Upload Component with Drag & Drop
 * Clean, minimal design with solid colors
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

    const compressImage = async (file) => {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    let width = img.width;
                    let height = img.height;
                    
                    // Resize if image is too large (max 1920px width)
                    const maxWidth = 1920;
                    if (width > maxWidth) {
                        height = (height * maxWidth) / width;
                        width = maxWidth;
                    }
                    
                    canvas.width = width;
                    canvas.height = height;
                    
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, width, height);
                    
                    // Convert to JPEG with 85% quality for faster processing
                    canvas.toBlob(
                        (blob) => {
                            const compressedFile = new File([blob], file.name, {
                                type: 'image/jpeg',
                                lastModified: Date.now()
                            });
                            resolve(compressedFile);
                        },
                        'image/jpeg',
                        0.85
                    );
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
    };

    const handleFile = async (file) => {
        // Validate file type
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
        if (!validTypes.includes(file.type)) {
            alert('Please upload a valid image file (JPEG, PNG, GIF, WebP)');
            return;
        }
        // Validate file size (10MB)
        if (file.size > 10 * 1024 * 1024) {
            alert('File size must be less than 10MB');
            return;
        }

        setSelectedFile(file);

        // Create preview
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
        <div className="w-full animate-slide-up">
            {/* Drag & Drop Area */}
            <div
                className={`relative border-2 border-dashed rounded-lg p-12 text-center transition-all ${isDragging
                        ? 'border-blue-600 bg-blue-50'
                        : selectedFile
                            ? 'border-green-500 bg-green-50'
                            : 'border-gray-300 bg-white hover:border-gray-400'
                    } ${isLoading ? 'opacity-50 pointer-events-none' : ''}`}
                onDragEnter={handleDragEnter}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
            >
                {/* Upload Icon */}
                <div className="mb-4">
                    {selectedFile ? (
                        <svg className="w-16 h-16 mx-auto text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    ) : (
                        <svg className="w-16 h-16 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                    )}
                </div>

                {/* Text */}
                <div className="mb-6">
                    {selectedFile ? (
                        <>
                            <p className="text-lg font-medium text-green-700 mb-2">File Selected</p>
                            <p className="text-sm text-gray-700 font-medium">{selectedFile.name}</p>
                            <p className="text-xs text-gray-500 mt-1">
                                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                        </>
                    ) : (
                        <>
                            <p className="text-lg font-medium text-gray-900 mb-2">
                                Drag and drop your invoice here
                            </p>
                            <p className="text-sm text-gray-600">or click to browse</p>
                            <p className="text-xs text-gray-500 mt-3">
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
                        className="inline-block bg-blue-600 text-white font-medium py-2.5 px-6 rounded-lg cursor-pointer hover:bg-blue-700 transition-colors"
                    >
                        Browse Files
                    </label>
                )}
            </div>

            {/* Preview */}
            {preview && (
                <div className="mt-6 p-4 bg-white rounded-lg border border-gray-200 animate-fade-in">
                    <p className="text-sm font-medium text-gray-900 mb-3">Preview:</p>
                    <img
                        src={preview}
                        alt="Invoice preview"
                        className="max-h-64 mx-auto rounded-lg border border-gray-200"
                    />
                </div>
            )}

            {/* Action Buttons */}
            {selectedFile && (
                <div className="flex gap-3 mt-6 animate-fade-in">
                    <button
                        onClick={handleUpload}
                        disabled={isLoading}
                        className="flex-1 bg-blue-600 text-white font-medium py-2.5 px-6 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isLoading ? 'Processing...' : 'Extract Data'}
                    </button>
                    <button
                        onClick={handleReset}
                        disabled={isLoading}
                        className="bg-gray-200 text-gray-700 font-medium py-2.5 px-6 rounded-lg hover:bg-gray-300 transition-colors disabled:opacity-50"
                    >
                        Clear
                    </button>
                </div>
            )}
        </div>
    );
};

export default FileUpload;
