# Invoice Generator Frontend

A modern React-based invoice generator with API integration.

## Features

- **API Integration**: Full integration with the backend API for data persistence
- **Company & Client Management**: Select from existing companies and clients
- **Invoice Creation**: Create and edit invoices with line items
- **Real-time Preview**: Live preview of invoices as you edit
- **PDF Export**: Export invoices to PDF format
- **Excel Export**: Export invoices to Excel format
- **Client Reports**: Search client invoices by client details and a single invoice date or date range, with Excel and PDF exports
- **Responsive Design**: Works on desktop and mobile devices

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```

3. **Build for production:**
   ```bash
   npm run build
   ```

## API Integration

The frontend is fully integrated with the backend API and includes:

### Data Management
- **Companies**: Select from existing companies in the database
- **Clients**: Select from existing clients in the database
- **Invoices**: Create, read, update, and delete invoices
- **Invoice Items**: Manage line items for each invoice

### Key Components

- **DataContext**: Manages companies and clients data from the API
- **ApiService**: Handles all API communication
- **InvoiceForm**: Updated to use dropdowns for company/client selection
- **InvoicePreview**: Shows real-time preview with selected company/client data
- **InvoiceListPage**: Lists all invoices from the database

## Usage

1. **Create Invoice**: 
   - Select a company and client from the dropdowns
   - Fill in invoice details and add line items
   - Save the invoice to the database

2. **Edit Invoice**: 
   - Navigate to an existing invoice
   - Make changes and save updates

3. **Export**: 
   - Use the export buttons to download PDF or Excel versions

4. **View All Invoices**: 
   - Navigate to the invoices list to see all saved invoices

## API Endpoints Used

- `GET /api/companies` - Get all companies
- `GET /api/clients` - Get all clients
- `GET /api/invoices` - Get all invoices
- `POST /api/invoices` - Create new invoice
- `PUT /api/invoices/:id` - Update invoice
- `DELETE /api/invoices/:id` - Delete invoice

## Dependencies

- **React 18** - UI framework
- **React Router** - Navigation
- **Framer Motion** - Animations
- **Radix UI** - Accessible UI components
- **Tailwind CSS** - Styling
- **jsPDF** - Compressed, text-based PDF generation with optimized logo images
- **XLSX** - Excel export

## Development

The application uses:
- **Vite** for build tooling
- **ESLint** for code linting
- **Tailwind CSS** for styling
- **React Helmet** for document head management 