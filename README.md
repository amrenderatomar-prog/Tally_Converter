# Invoice to Tally Converter

**Complete full-stack application for extracting invoice data using OCR and AI, then converting to Tally-compatible format.**

![Tech Stack](https://img.shields.io/badge/React-18-blue) ![Node.js](https://img.shields.io/badge/Node.js-18+-green) ![Tailwind](https://img.shields.io/badge/Tailwind-3.4-cyan) ![License](https://img.shields.io/badge/License-MIT-yellow)

## 🎯 Overview

This application uses **Tesseract.js** for OCR text extraction and **Google Gemini AI** to intelligently parse invoice data into a structured format compatible with Tally accounting software. Built with a modern React frontend and robust Node.js backend.

## ✨ Features

### Frontend
- 🎨 Modern, responsive UI with Tailwind CSS
- 📤 Drag & drop file upload
- 🖼️ Image preview before processing
- 📊 Organized, collapsible data display
- 💾 Export to JSON and CSV formats
- ⚡ Real-time loading states
- 🎯 User-friendly error handling
- 🎉 Success notifications

### Backend
- 🔍 OCR text extraction with Tesseract.js
- 🤖 AI-powered data extraction with Gemini
- 💾 PostgreSQL database via Supabase
- 📁 File upload handling with Multer
- ✅ Data validation and error handling
- 🔒 Secure API endpoints
- 📝 Comprehensive logging

## 🏗️ Architecture

```
┌─────────────┐      ┌──────────────┐      ┌─────────────┐
│   React     │─────▶│   Express    │─────▶│ Tesseract   │
│  Frontend   │      │   Backend    │      │     OCR     │
└─────────────┘      └──────────────┘      └─────────────┘
                            │                      │
                            ▼                      ▼
                     ┌──────────────┐      ┌─────────────┐
                     │   Gemini AI  │      │  Supabase   │
                     │  Extraction  │      │  Database   │
                     └──────────────┘      └─────────────┘
```

## 📁 Project Structure

```
Tally_Converter/
├── backend/                    # Node.js backend
│   ├── config/                # Configuration files
│   │   ├── gemini.js         # Gemini AI setup
│   │   └── supabase.js       # Database connection
│   ├── database/
│   │   └── schema.sql        # PostgreSQL schema
│   ├── middleware/
│   │   └── upload.js         # Multer configuration
│   ├── routes/
│   │   └── upload.js         # API routes
│   ├── utils/
│   │   ├── ocr.js           # OCR processing
│   │   └── aiExtractor.js   # AI extraction
│   ├── server.js            # Express server
│   ├── package.json
│   └── .env.example
│
├── frontend/                   # React frontend
│   ├── src/
│   │   ├── api/
│   │   │   └── invoiceApi.js    # API client
│   │   ├── components/
│   │   │   ├── FileUpload.jsx
│   │   │   ├── InvoiceDisplay.jsx
│   │   │   ├── DownloadButtons.jsx
│   │   │   └── LoadingSpinner.jsx
│   │   ├── utils/
│   │   │   └── csvConverter.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
└── README.md                   # This file
```

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18 or higher
- **npm** or **yarn**
- **Google Gemini API key** ([Get one here](https://makersuite.google.com/app/apikey))
- **Supabase account** ([Sign up here](https://supabase.com))

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Tally_Converter
```

### 2. Backend Setup

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# Edit .env with your API keys and credentials

# Set up database
# Go to Supabase SQL Editor and run database/schema.sql

# Start backend server
npm start
```

Backend will run on `http://localhost:5000`

### 3. Frontend Setup

```bash
# Navigate to frontend (in a new terminal)
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will open at `http://localhost:5173`

## ⚙️ Configuration

### Backend Environment Variables

Create `backend/.env`:

```env
PORT=5000
NODE_ENV=development

# Google Gemini API
GEMINI_API_KEY=your_gemini_api_key_here

# Supabase Configuration
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173
```

### Frontend Environment Variables (Optional)

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000
```

## 📖 Usage Guide

1. **Start both servers** (backend and frontend)
2. **Open the application** in your browser (`http://localhost:5173`)
3. **Upload an invoice**:
   - Drag and drop an invoice image, or
   - Click "Browse Files" to select
4. **Click "Extract Data"** to process
5. **Review the extracted data** in organized sections
6. **Download results**:
   - **JSON** for complete data preservation
   - **CSV** for Tally import or spreadsheet use

## 🎨 Supported File Types

- **Images**: JPEG, PNG, GIF, WebP
- **Documents**: PDF
- **Max size**: 10MB

## 📊 Data Schema

The AI extracts data following this Tally-compatible schema:

```json
{
  "seller": {
    "name": "Company Name",
    "gstin": "GST Number",
    "address": "Full Address"
  },
  "buyer": {
    "name": "Buyer Name",
    "gstin": "GST Number",
    "address": "Full Address"
  },
  "invoice": {
    "number": "INV-001",
    "date": "DD-MM-YYYY",
    "due_date": "DD-MM-YYYY",
    "payment_terms": "Net 30"
  },
  "items": [
    {
      "item_name": "Product",
      "quantity": "10",
      "rate": "1000",
      "tax_percent": "18",
      "discount": "0",
      "total": "11800"
    }
  ],
  "tax": {
    "cgst": "900",
    "sgst": "900",
    "igst": "0"
  },
  "amounts": {
    "subtotal": "10000",
    "total_tax": "1800",
    "grand_total": "11800"
  },
  "payment": {
    "mode": "Bank Transfer",
    "bank": "Bank Name",
    "account_no": "Account Number"
  },
  "validation": {
    "gst_valid": true,
    "total_match": true,
    "notes": ""
  }
}
```

## 🧪 Testing

### Test Backend API

```bash
# Health check
curl http://localhost:5000/api/health

# Upload invoice
curl -X POST http://localhost:5000/api/upload \
  -F "invoice=@path/to/invoice.jpg"
```

### Test with Postman

1. Import the API endpoint
2. Set method to `POST`
3. URL: `http://localhost:5000/api/upload`
4. Body: `form-data` with key `invoice` (type: File)
5. Send request

## 🚀 Deployment

### Backend Deployment

**Recommended platforms**: Railway, Render, Heroku

```bash
cd backend
npm run build  # If applicable
# Deploy using platform CLI or Git integration
```

### Frontend Deployment

**Recommended platforms**: Vercel, Netlify

```bash
cd frontend
npm run build
# Deploy dist/ folder
```

**Vercel**:
```bash
npm install -g vercel
vercel
```

**Netlify**:
```bash
npm install -g netlify-cli
netlify deploy --prod
```

## 🐛 Troubleshooting

### Backend Issues

| Issue | Solution |
|-------|----------|
| OCR fails | Ensure image is clear and readable |
| AI extraction errors | Verify Gemini API key is valid |
| Database errors | Check Supabase credentials and schema |
| File upload fails | Verify file size < 10MB and correct type |

### Frontend Issues

| Issue | Solution |
|-------|----------|
| Can't connect to backend | Ensure backend is running on port 5000 |
| CORS errors | Check FRONTEND_URL in backend .env |
| Build errors | Delete node_modules and reinstall |

## 🔒 Security

- Environment variables for sensitive data
- File size and type validation
- CORS configured for specific origins
- Input sanitization and validation
- Secure database connections

## 📝 API Documentation

### POST /api/upload

Upload and process invoice image.

**Request**:
- Method: `POST`
- Content-Type: `multipart/form-data`
- Body: `invoice` (file)

**Response**:
```json
{
  "success": true,
  "message": "Invoice processed successfully",
  "data": { /* extracted invoice data */ },
  "metadata": {
    "filename": "invoice.jpg",
    "processedAt": "2026-01-22T05:33:17.000Z",
    "ocrTextLength": 1234,
    "databaseId": "uuid"
  }
}
```

### GET /api/health

Check API health status.

**Response**:
```json
{
  "success": true,
  "message": "Invoice Tally API is running",
  "timestamp": "2026-01-22T05:33:17.000Z"
}
```

## 🛠️ Tech Stack

### Frontend
- React 18
- Vite
- Tailwind CSS
- Axios

### Backend
- Node.js
- Express
- Tesseract.js
- Google Gemini AI
- Supabase (PostgreSQL)
- Multer

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For issues and questions, please open an issue on GitHub.

---

**Built with ❤️ using React, Node.js, and AI**