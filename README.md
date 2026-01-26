# Invoice to Tally Converter

**Complete full-stack application for extracting invoice data using AI Vision and converting to Tally ERP Professional format.**

![Tech Stack](https://img.shields.io/badge/React-18-blue) ![Node.js](https://img.shields.io/badge/Node.js-18+-green) ![Tailwind](https://img.shields.io/badge/Tailwind-3.4-cyan) ![MongoDB](https://img.shields.io/badge/MongoDB-Optional-green) ![License](https://img.shields.io/badge/License-MIT-yellow)

## 🎯 Overview

This application uses **Google Gemini Vision API** to intelligently extract data from invoice images and present it in **Tally Professional Excel format**. Built with a modern React frontend and robust Node.js backend with MongoDB integration for invoice history management.

## ✨ Features

### Frontend
- 🎨 **Tally Excel-style UI** with professional grid layout
- 📤 Drag & drop file upload
- 🖼️ Image preview before processing
- 📊 **Professional Tally format display** (Table & Voucher views)
- 📜 **Invoice History** with view and delete functionality
- 💾 Export to JSON and CSV formats
- ⚡ Real-time loading states with retry logic
- 🎯 User-friendly error handling
- 🎉 Success notifications

### Backend
- 🤖 **Google Gemini Vision AI** for direct image-to-data extraction
- 💾 **MongoDB integration** for invoice storage (optional)
- 🔁 **Exponential backoff retry logic** for API quota errors
- 📁 File upload handling with Multer
- ✅ Data validation and error handling
- 🔒 Secure API endpoints
- 📝 Comprehensive logging
- 🏢 Support for multiple invoice types (Sales, Purchase, Utility Bills, Telecom)

## 🏗️ Architecture

```
┌─────────────┐      ┌──────────────┐      ┌─────────────┐
│   React     │─────▶│   Express    │─────▶│   Gemini    │
│  Frontend   │      │   Backend    │      │  Vision API │
│  (Vite)     │      │ (Node.js)    │      │    (AI)     │
└─────────────┘      └──────────────┘      └─────────────┘
      │                      │                      │
      │                      ▼                      │
      │               ┌──────────────┐             │
      │               │   MongoDB    │◀────────────┘
      │               │  (Optional)  │
      └──────────────▶│   History    │
                      └──────────────┘
```

### Data Flow:
1. User uploads invoice image
2. Backend processes with Gemini Vision API
3. AI extracts structured data (no OCR needed)
4. Data saved to MongoDB (if configured)
5. Frontend displays in Tally Excel format
6. User can view history, export, or delete invoices

## 📁 Project Structure

```
Tally_Converter/
├── backend/                    # Node.js backend
│   ├── config/                # Configuration files
│   │   ├── gemini.js         # Gemini AI Vision setup
│   │   └── mongodb.js        # MongoDB connection
│   ├── models/
│   │   └── Invoice.js        # Invoice schema
│   ├── controllers/
│   │   └── invoiceController.js  # Invoice CRUD
│   ├── middleware/
│   │   └── upload.js         # Multer configuration
│   ├── routes/
│   │   ├── upload.js         # Upload & extract API
│   │   └── invoices.js       # Invoice management
│   ├── utils/
│   │   ├── aiExtractor.js    # Gemini Vision AI
│   │   └── batchProcessor.js # Batch processing
│   ├── uploads/              # Temporary file storage
│   ├── server.js             # Express server
│   ├── package.json
│   └── .env                  # Environment variables
│
├── frontend/                   # React frontend
│   ├── src/
│   │   ├── api/
│   │   │   └── invoiceApi.js    # API client
│   │   ├── components/
│   │   │   ├── FileUpload.jsx   # Upload UI
│   │   │   ├── TallyFormatDisplay.jsx  # Excel view
│   │   │   ├── InvoiceHistory.jsx      # History table
│   │   │   ├── DownloadButtons.jsx     # Export buttons
│   │   │   └── LoadingSpinner.jsx      # Loading UI
│   │   ├── utils/
│   │   │   └── csvConverter.js  # CSV export
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
├── ARCHITECTURE.md            # System architecture
├── CODE_FLOW.md              # Code flow documentation
├── DEPLOYMENT.md             # Deployment guide
└── README.md                 # This file
```

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18 or higher
- **npm** or **yarn**
- **Google Gemini API key** ([Get one here](https://aistudio.google.com/app/apikey))
- **MongoDB** (Optional, for invoice history) - Local or Atlas

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/tally-converter.git
cd tally-converter
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173

# Google Gemini API Configuration (REQUIRED)
GEMINI_API_KEY=your_gemini_api_key_here

# MongoDB Configuration (OPTIONAL - for invoice history)
# If not set, app works without database (no history)
MONGODB_URI=mongodb://localhost:27017/tally_invoices
# Or use MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/tally_invoices
```

**⚠️ Important:** Replace `your_gemini_api_key_here` with your actual API key from [Google AI Studio](https://aistudio.google.com/app/apikey)

Start the backend server:

```bash
npm start
```

Server will run on `http://localhost:5000`

### 3. Frontend Setup

```bash
cd ../frontend
npm install
npm run dev
```

Frontend will run on `http://localhost:5173`

### 4. MongoDB Setup (Optional)

**Option A: Local MongoDB**
```bash
# Install MongoDB locally
# Windows: Download from mongodb.com
# Mac: brew install mongodb-community
# Linux: apt-get install mongodb

# Start MongoDB
mongod
```

**Option B: MongoDB Atlas (Cloud)**
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create free cluster
3. Get connection string
4. Add to `.env` as `MONGODB_URI`



## 📖 Usage Guide

### Step 1: Upload Invoice
1. Open the application at `http://localhost:5173`
2. Click "Choose File" or drag & drop invoice image
3. Supported formats: JPG, PNG, PDF (images)
4. Click "Upload & Process"

### Step 2: View Extracted Data
- **Excel View**: Professional Tally grid layout with borders
- **Voucher View**: Traditional Tally voucher format
- Toggle between views using the buttons
- All fields automatically mapped from backend

### Step 3: Export Data
- **Download JSON**: For API integration or backup
- **Download CSV**: For Excel/Tally import
- Click respective buttons in the display

### Step 4: View History (MongoDB Required)
1. Click "Invoice History" tab
2. See all processed invoices in table format
3. Click "View" to see invoice details
4. Click 🗑️ to delete (with confirmation)
5. Pagination for large datasets

### Step 5: Import to Tally
1. Download CSV file
2. Open Tally ERP
3. Go to Gateway → Display → Day Book → Import
4. Select CSV file
5. Map fields as needed

## 🎨 UI Features

### Tally Excel Format Display
```
┌────────────────────────────────────────────────┐
│ INVOICE REGISTER                     🔄 Refresh│
├────────────────────────────────────────────────┤
│ # │ INVOICE NO. │ DATE │ PARTY │ TYPE │ AMOUNT│
├───┼─────────────┼──────┼───────┼──────┼───────┤
│ 1 │ INV-001     │ 12-Jan│ ABC  │ Sales│ ₹5,000│
│ 2 │ INV-002     │ 15-Jan│ XYZ  │ Purch│ ₹3,500│
└────────────────────────────────────────────────┘
```

### Supported Invoice Types
- ✅ Sales Invoice (B2B, B2C)
- ✅ Purchase Invoice
- ✅ Utility Bills (Electricity, Water, Gas)
- ✅ Telecom Bills (Mobile, Internet)
- ✅ Credit/Debit Notes
- ✅ Tax Invoices with GST breakdown

## 🔧 API Endpoints

### POST /api/upload
Upload and process invoice image
```bash
curl -X POST http://localhost:5000/api/upload \
  -F "invoice=@/path/to/invoice.jpg"
```

**Response:**
```json
{
  "success": true,
  "message": "Invoice processed successfully",
  "data": {
    "invoice_type": "Sales",
    "invoice_details": {...},
    "party_ledger": {...},
    "line_items": [...],
    "amounts": {...}
  }
}
```

### GET /api/invoices
Get all invoices with pagination
```bash
curl http://localhost:5000/api/invoices?page=1&limit=10
```

### GET /api/invoices/:id
Get specific invoice by ID
```bash
curl http://localhost:5000/api/invoices/507f1f77bcf86cd799439011
```

### DELETE /api/invoices/:id
Delete invoice
```bash
curl -X DELETE http://localhost:5000/api/invoices/507f1f77bcf86cd799439011
```

## 🛠️ Configuration

### Backend Environment Variables

`backend/.env`:
```env
# Server
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

# Google Gemini API (REQUIRED)
GEMINI_API_KEY=your_api_key_here

# MongoDB (OPTIONAL)
MONGODB_URI=mongodb://localhost:27017/tally_invoices
```

### Frontend Environment Variables (Optional)

`frontend/.env`:
```env
VITE_API_URL=http://localhost:5000
```

## 🔍 How It Works

### 1. **Image Upload**
- User uploads invoice image (JPG, PNG, PDF)
- File validated and temporarily stored

### 2. **AI Vision Processing**
- Gemini Vision API analyzes image directly
- No OCR needed - AI "sees" the invoice
- Extracts structured data intelligently

### 3. **Data Structuring**
- AI output mapped to Tally format
- Handles multiple invoice types
- Validates amounts and calculations

### 4. **Database Storage** (if MongoDB configured)
- Invoice saved with metadata
- Searchable history
- Pagination support

### 5. **Display & Export**
- Excel-style Tally grid view
- CSV/JSON export
- Delete functionality

## 🧪 Retry Logic & Error Handling

### Exponential Backoff
When Gemini API returns 503/429 (quota exceeded):
- **Retry 1**: Wait 2 seconds
- **Retry 2**: Wait 4 seconds  
- **Retry 3**: Wait 8 seconds
- **After 3 retries**: Return error to user

### Graceful Degradation
- **MongoDB disabled**: App works without history
- **API quota exceeded**: Clear error message
- **Invalid image**: Validation before processing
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