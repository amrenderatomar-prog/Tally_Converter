# Invoice to Tally Converter - Frontend

Modern React frontend for extracting invoice data and converting to Tally-compatible format.

## 🎨 Features

- **Drag & Drop Upload**: Intuitive file upload with drag and drop support
- **Real-time Preview**: Preview uploaded invoice images before processing
- **Beautiful UI**: Modern, responsive design with Tailwind CSS
- **Collapsible Sections**: Organized display of extracted data
- **Download Options**: Export as JSON or CSV for Tally import
- **Loading States**: Smooth animations and loading indicators
- **Error Handling**: User-friendly error messages
- **Success Notifications**: Toast notifications for successful operations

## 🛠️ Tech Stack

- **React 18** - UI library
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client for API calls

## 📋 Prerequisites

- Node.js 18+ installed
- Backend API running on `http://localhost:5000`

## 🚀 Installation

1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure API URL** (optional):
   
   Create a `.env` file if you need to change the backend URL:
   ```env
   VITE_API_URL=http://localhost:5000
   ```

## 🏃 Running the Application

**Development mode**:
```bash
npm run dev
```

The app will open automatically at `http://localhost:5173`

**Build for production**:
```bash
npm run build
```

**Preview production build**:
```bash
npm run preview
```

## 📁 Project Structure

```
frontend/
├── public/                 # Static assets
├── src/
│   ├── api/
│   │   └── invoiceApi.js  # API client and functions
│   ├── components/
│   │   ├── FileUpload.jsx        # Drag & drop upload
│   │   ├── InvoiceDisplay.jsx    # Data display
│   │   ├── DownloadButtons.jsx   # Export buttons
│   │   └── LoadingSpinner.jsx    # Loading animation
│   ├── utils/
│   │   └── csvConverter.js       # CSV conversion
│   ├── App.jsx            # Main application
│   ├── main.jsx           # Entry point
│   └── index.css          # Global styles
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

## 🎯 How to Use

1. **Start the application** using `npm run dev`
2. **Upload an invoice**:
   - Drag and drop an invoice image onto the upload area, OR
   - Click "Browse Files" to select from your computer
3. **Preview** the selected file
4. **Click "Extract Data"** to process the invoice
5. **View results** in organized, collapsible sections
6. **Download data**:
   - Click "Download JSON" for complete data
   - Click "Download CSV" for spreadsheet/Tally import

## 🎨 UI Components

### FileUpload
- Drag & drop interface
- File validation (type and size)
- Image preview
- Upload and clear buttons

### InvoiceDisplay
- Collapsible sections for each data category
- Color-coded validation status
- Formatted currency display
- Responsive table for line items

### DownloadButtons
- JSON export with pretty formatting
- CSV export with structured layout
- Timestamped filenames

### LoadingSpinner
- Animated spinner with pulsing effects
- Progress indicators
- User-friendly messages

## 🌈 Design Features

- **Gradient backgrounds** for visual appeal
- **Glass morphism effects** on cards
- **Smooth animations** on interactions
- **Hover effects** for better UX
- **Responsive design** for all screen sizes
- **Custom scrollbars** for consistency
- **Success/error states** with appropriate colors

## 🔧 Configuration

### API URL
Change the backend URL in `src/api/invoiceApi.js`:
```javascript
const API_BASE_URL = 'http://your-backend-url:5000';
```

Or use environment variable:
```env
VITE_API_URL=http://your-backend-url:5000
```

### Tailwind Theme
Customize colors and animations in `tailwind.config.js`

## 🐛 Troubleshooting

### Backend connection errors
- Ensure backend is running on `http://localhost:5000`
- Check CORS settings in backend
- Verify API URL in configuration

### File upload fails
- Check file size (must be < 10MB)
- Verify file type (JPEG, PNG, GIF, WebP, PDF)
- Check browser console for errors

### Build errors
- Delete `node_modules` and run `npm install` again
- Clear Vite cache: `rm -rf .vite`
- Ensure Node.js version is 18+

## 📱 Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## 🚀 Deployment

### Build for production:
```bash
npm run build
```

The `dist/` folder will contain optimized production files.

### Deploy to Vercel:
```bash
npm install -g vercel
vercel
```

### Deploy to Netlify:
```bash
npm install -g netlify-cli
netlify deploy --prod
```

## 📄 License

MIT
