const express = require('express');
const cors = require('cors');
const app = express();
const db = require('./db/config');
const invoiceRoutes = require('./routes/invoices');

// Middleware
app.use(cors());
app.use(express.json());

// Mount routes
app.use('/api', invoiceRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'OK', message: 'Invoice Generator API is running' });
});

// Start Server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
