import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectToMongoDB, getConnectionStats } from './config/mongodb.js';
import uploadRoutes from './routes/upload.js';
import invoiceRoutes from './routes/invoices.js';

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// Routes
app.use('/api', uploadRoutes);
app.use('/api/invoices', invoiceRoutes);

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        message: 'Invoice to Tally Converter API',
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err.message);

    // Multer errors
    if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
            success: false,
            error: 'File size too large. Maximum size is 10MB.'
        });
    }

    if (err.message.includes('Only image files')) {
        return res.status(400).json({
            success: false,
            error: err.message
        });
    }

    // Generic error
    res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: err.message
    });
});

// Start server
app.listen(PORT, async () => {
    console.log('═══════════════════════════════════════════════');
    console.log('🚀 Invoice to Tally Converter API Server');
    console.log('═══════════════════════════════════════════════');
    console.log(`📡 Server running on: http://localhost:${PORT}`);
    // console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    // console.log(`🔗 CORS enabled for: ${process.env.FRONTEND_URL || 'http://localhost:5173'}`);
    // console.log('═══════════════════════════════════════════════');
    
    // Connect to MongoDB
    await connectToMongoDB();
    
    // console.log('═══════════════════════════════════════════════');
    // console.log('📋 Available endpoints:');
    // console.log(`   GET  / - API information`);
    // console.log(`   GET  /api/health - Health check`);
    // console.log(`   POST /api/upload - Upload invoice`);
    // console.log(`   GET  /api/invoices - Get all invoices`);
    // console.log(`   GET  /api/invoices/:id - Get invoice by ID`);
    // console.log(`   PUT  /api/invoices/:id - Update invoice`);
    // console.log(`   DELETE /api/invoices/:id - Delete invoice`);
    // console.log(`   GET  /api/invoices/stats - Get statistics`);
    // console.log('═══════════════════════════════════════════════');
});

export default app;
