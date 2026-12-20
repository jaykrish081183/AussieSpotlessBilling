# Invoice Generator Backend API

A RESTful API for managing invoices, companies, clients, and bank details.

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Database Setup:**
   - Make sure MySQL is running on your system
   - Update database credentials in `db/config.js` if needed
   - Initialize the database:
   ```bash
   npm run init-db
   ```

3. **Start the server:**
   ```bash
   # Development mode (with auto-reload)
   npm run dev
   
   # Production mode
   npm start
   ```

The server will start on `http://localhost:5000`

## API Endpoints

### Health Check
- `GET /health` - Check if the API is running

### Companies

- `GET /api/companies` - Get all companies
- `GET /api/companies/:id` - Get company by ID
- `POST /api/companies` - Create new company
- `PUT /api/companies/:id` - Update company
- `DELETE /api/companies/:id` - Delete company

**Company Object:**
```json
{
  "name": "Company Name",
  "address": "Company Address",
  "email": "company@email.com",
  "abn": "12345678901",
  "logo_url": "https://example.com/logo.png"
}
```

### Clients

- `GET /api/clients` - Get all clients
- `GET /api/clients/:id` - Get client by ID
- `POST /api/clients` - Create new client
- `PUT /api/clients/:id` - Update client
- `DELETE /api/clients/:id` - Delete client

**Client Object:**
```json
{
  "name": "Client Name",
  "address": "Client Address",
  "email": "client@email.com",
  "abn": "12345678901",
  "logo_url": "https://example.com/logo.png"
}
```

### Bank Details

- `GET /api/bank-details/:companyId` - Get bank details for a company
- `POST /api/bank-details` - Create bank details
- `PUT /api/bank-details/:id` - Update bank details
- `DELETE /api/bank-details/:id` - Delete bank details

**Bank Details Object:**
```json
{
  "bank_name": "Bank Name",
  "account_name": "Account Name",
  "bsb": "123-456",
  "account_number": "12345678",
  "company_id": 1
}
```

### Invoices

- `GET /api/invoices` - Get all invoices (with company and client details)
- `GET /api/invoices/:id` - Get invoice by ID (with all details and items)
- `POST /api/invoices` - Create new invoice
- `PUT /api/invoices/:id` - Update invoice
- `DELETE /api/invoices/:id` - Delete invoice

**Invoice Object:**
```json
{
  "invoice_number": "INV-001",
  "company_id": 1,
  "client_id": 1,
  "invoice_date": "2024-01-15",
  "due_date": "2024-02-15",
  "notes": "Payment terms: 30 days",
  "tax_rate": 10.00,
  "discount": 0.00,
  "status": "draft",
  "items": [
    {
      "item_date": "2024-01-15",
      "description": "Web Development Services",
      "quantity": 40.00,
      "price": 100.00
    }
  ]
}
```

### Client Reports

- `GET /api/reports/clients` - Get paginated client invoice report rows

Optional query parameters:

- `search` - Case-insensitive partial match against client name, ID, email, address, or ABN
- `fromDate` and `toDate` - Inclusive invoice date range in `YYYY-MM-DD` format; use the same value for both to filter one date
- `page` - 1-based page number (default `1`)
- `limit` - Page size from 1 to 100 (default `25`)

The response contains `data`, `total`, `page`, `limit`, and `totalPages`. Each report row includes client details, invoice and due dates as `YYYY-MM-DD`, status, item count, subtotal, and a calculated total.

### Invoice Items

- `GET /api/invoices/:invoiceId/items` - Get items for a specific invoice
- `POST /api/invoices/:invoiceId/items` - Add item to invoice
- `PUT /api/items/:id` - Update invoice item
- `DELETE /api/items/:id` - Delete invoice item

**Invoice Item Object:**
```json
{
  "item_date": "2024-01-15",
  "description": "Service Description",
  "quantity": 1.00,
  "price": 100.00
}
```

## Database Schema

The API uses the following database tables:

- **companies** - Store company information
- **clients** - Store client information
- **bank_details** - Store bank account details for companies
- **invoices** - Store invoice headers
- **invoice_items** - Store individual line items for invoices

## Error Handling

All endpoints return appropriate HTTP status codes:

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `404` - Not Found
- `500` - Internal Server Error

Error responses include a message:
```json
{
  "error": "Error description"
}
```

## CORS

The API includes CORS middleware to allow cross-origin requests from the frontend.

## Transactions

Invoice creation and updates use database transactions to ensure data consistency when creating/updating invoices with their items. 