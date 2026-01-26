import axios from 'axios';

// API base URL - change this to your backend URL
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Create axios instance with default config
const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'multipart/form-data',
    },
    timeout: 120000, // 2 minutes timeout for OCR processing
});

/**
 * Upload invoice file and get extracted data
 * @param {File} file - Invoice image file
 * @param {Function} onProgress - Progress callback
 * @returns {Promise<Object>} Extracted invoice data
 */
export const uploadInvoice = async (file, onProgress) => {
    try {
        const formData = new FormData();
        formData.append('invoice', file);

        const response = await apiClient.post('/api/upload', formData, {
            onUploadProgress: (progressEvent) => {
                const percentCompleted = Math.round(
                    (progressEvent.loaded * 100) / progressEvent.total
                );
                if (onProgress) {
                    onProgress(percentCompleted);
                }
            },
        });

        return response.data;
    } catch (error) {
        console.error('API Error:', error);

        if (error.response) {
            // Server responded with error
            throw new Error(error.response.data.error || 'Failed to process invoice');
        } else if (error.request) {
            // Request made but no response
            throw new Error('No response from server. Please check if backend is running.');
        } else {
            // Something else happened
            throw new Error(error.message || 'An unexpected error occurred');
        }
    }
};

/**
 * Get all invoices
 * @param {Object} params - Query parameters (page, limit)
 * @returns {Promise<Object>} List of all invoices
 */
export const getAllInvoices = async (params = {}) => {
    try {
        const response = await axios.get(`${API_BASE_URL}/api/invoices`, { params });
        return response.data;
    } catch (error) {
        console.error('API Error:', error);
        if (error.response) {
            throw new Error(error.response.data.error || 'Failed to fetch invoices');
        }
        throw new Error('Failed to fetch invoices');
    }
};

/**
 * Get single invoice by ID
 * @param {string} id - Invoice ID
 * @returns {Promise<Object>} Invoice data
 */
export const getInvoiceById = async (id) => {
    try {
        const response = await axios.get(`${API_BASE_URL}/api/invoices/${id}`);
        return response.data;
    } catch (error) {
        console.error('API Error:', error);
        if (error.response) {
            throw new Error(error.response.data.error || 'Failed to fetch invoice');
        }
        throw new Error('Failed to fetch invoice');
    }
};

/**
 * Delete invoice by ID
 * @param {string} id - Invoice ID
 * @returns {Promise<Object>} Delete confirmation
 */
export const deleteInvoice = async (id) => {
    try {
        const response = await axios.delete(`${API_BASE_URL}/api/invoices/${id}`);
        return response.data;
    } catch (error) {
        console.error('API Error:', error);
        if (error.response) {
            throw new Error(error.response.data.error || 'Failed to delete invoice');
        }
        throw new Error('Failed to delete invoice');
    }
};

/**
 * Check API health
 * @returns {Promise<Object>} Health status
 */
export const checkHealth = async () => {
    try {
        const response = await apiClient.get('/api/health');
        return response.data;
    } catch (error) {
        throw new Error('Backend server is not reachable');
    }
};

export default apiClient;
