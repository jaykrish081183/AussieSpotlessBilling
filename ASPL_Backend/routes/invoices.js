const express = require('express');
const router = express.Router();
const db = require('../db/config');

// ===== COMPANIES API =====

// Get all companies
router.get('/companies', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM companies ORDER BY created_at DESC');
        res.json(rows);
    } catch (err) {
        console.error('Error fetching companies:', err);
        res.status(500).json({ error: 'Error fetching companies' });
    }
});

// Get company by ID
router.get('/companies/:id', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM companies WHERE id = ?', [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Company not found' });
        }
        res.json(rows[0]);
    } catch (err) {
        console.error('Error fetching company:', err);
        res.status(500).json({ error: 'Error fetching company' });
    }
});

// Create new company
router.post('/companies', async (req, res) => {
    const { name, address, email, abn, logo_url } = req.body;

    if (!name) {
        return res.status(400).json({ error: 'Company name is required' });
    }

    try {
        const [result] = await db.query(
            'INSERT INTO companies (name, address, email, abn, logo_url) VALUES (?, ?, ?, ?, ?)',
            [name, address, email, abn, logo_url]
        );
        res.status(201).json({
            message: 'Company created successfully',
            id: result.insertId
        });
    } catch (err) {
        console.error('Error creating company:', err);
        res.status(500).json({ error: 'Error creating company' });
    }
});

// Update company
router.put('/companies/:id', async (req, res) => {
    const { name, address, email, abn, logo_url } = req.body;
    const companyId = req.params.id;

    if (!name) {
        return res.status(400).json({ error: 'Company name is required' });
    }

    try {
        const [result] = await db.query(
            'UPDATE companies SET name = ?, address = ?, email = ?, abn = ?, logo_url = ? WHERE id = ?',
            [name, address, email, abn, logo_url, companyId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Company not found' });
        }

        res.json({ message: 'Company updated successfully' });
    } catch (err) {
        console.error('Error updating company:', err);
        res.status(500).json({ error: 'Error updating company' });
    }
});

// Delete company
router.delete('/companies/:id', async (req, res) => {
    try {
        const [result] = await db.query('DELETE FROM companies WHERE id = ?', [req.params.id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Company not found' });
        }

        res.json({ message: 'Company deleted successfully' });
    } catch (err) {
        console.error('Error deleting company:', err);
        res.status(500).json({ error: 'Error deleting company' });
    }
});

// ===== CLIENTS API =====

// Get all clients
router.get('/clients', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM clients ORDER BY created_at DESC');
        res.json(rows);
    } catch (err) {
        console.error('Error fetching clients:', err);
        res.status(500).json({ error: 'Error fetching clients' });
    }
});

// Get client by ID
router.get('/clients/:id', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM clients WHERE id = ?', [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Client not found' });
        }
        res.json(rows[0]);
    } catch (err) {
        console.error('Error fetching client:', err);
        res.status(500).json({ error: 'Error fetching client' });
    }
});

// Create new client
router.post('/clients', async (req, res) => {
    const { company_id, name, address, email, abn, logo_url } = req.body;
    if (!name) {
        return res.status(400).json({ error: 'Client name is required' });
    }

    try {
        const [result] = await db.query(
            'INSERT INTO clients (company_id, name, address, email, abn, logo_url) VALUES (?, ?, ?, ?, ?, ?)',
            [company_id, name, address, email, abn, logo_url]
        );
        res.status(201).json({
            message: 'Client created successfully',
            id: result.insertId
        });
    } catch (err) {
        console.error('Error creating client:', err);
        res.status(500).json({ error: 'Error creating client' });
    }
});

// Update client
router.put('/clients/:id', async (req, res) => {
    const { name, address, email, abn, logo_url } = req.body;
    const clientId = req.params.id;

    if (!name) {
        return res.status(400).json({ error: 'Client name is required' });
    }

    try {
        const [result] = await db.query(
            'UPDATE clients SET name = ?, address = ?, email = ?, abn = ?, logo_url = ? WHERE id = ?',
            [name, address, email, abn, logo_url, clientId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Client not found' });
        }

        res.json({ message: 'Client updated successfully' });
    } catch (err) {
        console.error('Error updating client:', err);
        res.status(500).json({ error: 'Error updating client' });
    }
});

// Delete client
router.delete('/clients/:id', async (req, res) => {
    try {
        const [result] = await db.query('DELETE FROM clients WHERE id = ?', [req.params.id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Client not found' });
        }

        res.json({ message: 'Client deleted successfully' });
    } catch (err) {
        console.error('Error deleting client:', err);
        res.status(500).json({ error: 'Error deleting client' });
    }
});

// ===== BANK DETAILS API =====

// Get bank details by company ID
router.get('/bank-details/:companyId', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM bank_details WHERE company_id = ?', [req.params.companyId]);
        res.json(rows);
    } catch (err) {
        console.error('Error fetching bank details:', err);
        res.status(500).json({ error: 'Error fetching bank details' });
    }
});

// Create bank details
router.post('/bank-details', async (req, res) => {
    const { bank_name, account_name, bsb, account_number, company_id } = req.body;

    if (!company_id) {
        return res.status(400).json({ error: 'Company ID is required' });
    }

    try {
        const [result] = await db.query(
            'INSERT INTO bank_details (bank_name, account_name, bsb, account_number, company_id) VALUES (?, ?, ?, ?, ?)',
            [bank_name, account_name, bsb, account_number, company_id]
        );
        res.status(201).json({
            message: 'Bank details created successfully',
            id: result.insertId
        });
    } catch (err) {
        console.error('Error creating bank details:', err);
        res.status(500).json({ error: 'Error creating bank details' });
    }
});

// Update bank details
router.put('/bank-details/:id', async (req, res) => {
    const { bank_name, account_name, bsb, account_number } = req.body;
    const bankId = req.params.id;

    try {
        const [result] = await db.query(
            'UPDATE bank_details SET bank_name = ?, account_name = ?, bsb = ?, account_number = ? WHERE id = ?',
            [bank_name, account_name, bsb, account_number, bankId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Bank details not found' });
        }

        res.json({ message: 'Bank details updated successfully' });
    } catch (err) {
        console.error('Error updating bank details:', err);
        res.status(500).json({ error: 'Error updating bank details' });
    }
});

// Delete bank details
router.delete('/bank-details/:id', async (req, res) => {
    try {
        const [result] = await db.query('DELETE FROM bank_details WHERE id = ?', [req.params.id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Bank details not found' });
        }

        res.json({ message: 'Bank details deleted successfully' });
    } catch (err) {
        console.error('Error deleting bank details:', err);
        res.status(500).json({ error: 'Error deleting bank details' });
    }
});

// ===== INVOICES API =====

// Get paginated client invoice report rows
router.get('/reports/clients', async (req, res) => {
    const { search, fromDate, toDate } = req.query;
    const page = req.query.page === undefined ? 1 : Number(req.query.page);
    const limit = req.query.limit === undefined ? 25 : Number(req.query.limit);
    const isValidDate = (value) => {
        if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
            return false;
        }
        const date = new Date(`${value}T00:00:00.000Z`);
        return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
    };

    if (search !== undefined && (typeof search !== 'string' || search.length > 200)) {
        return res.status(400).json({ error: 'Search must be a string of at most 200 characters' });
    }
    if (fromDate !== undefined && !isValidDate(fromDate)) {
        return res.status(400).json({ error: 'From date must be a valid date in YYYY-MM-DD format' });
    }
    if (toDate !== undefined && !isValidDate(toDate)) {
        return res.status(400).json({ error: 'To date must be a valid date in YYYY-MM-DD format' });
    }
    if (fromDate && toDate && fromDate > toDate) {
        return res.status(400).json({ error: 'From date cannot be later than to date' });
    }
    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100) {
        return res.status(400).json({ error: 'Page must be positive and limit must be between 1 and 100' });
    }

    const conditions = [];
    const params = [];
    const normalizedSearch = typeof search === 'string' ? search.trim() : '';
    if (normalizedSearch) {
        const escapedSearch = normalizedSearch.replace(/[!%_]/g, '!$&');
        const searchPattern = `%${escapedSearch.toLowerCase()}%`;
        conditions.push(`(
            LOWER(cl.name) LIKE ? ESCAPE '!'
            OR LOWER(CAST(cl.id AS CHAR)) LIKE ? ESCAPE '!'
            OR LOWER(COALESCE(cl.email, '')) LIKE ? ESCAPE '!'
            OR LOWER(COALESCE(cl.address, '')) LIKE ? ESCAPE '!'
            OR LOWER(COALESCE(cl.abn, '')) LIKE ? ESCAPE '!'
        )`);
        params.push(searchPattern, searchPattern, searchPattern, searchPattern, searchPattern);
    }
    if (fromDate) {
        conditions.push('i.invoice_date >= ?');
        params.push(fromDate);
    }
    if (toDate) {
        conditions.push('i.invoice_date <= ?');
        params.push(toDate);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const offset = (page - 1) * limit;

    try {
        const [countRows] = await db.query(`
            SELECT COUNT(*) AS total
            FROM invoices i
            INNER JOIN clients cl ON i.client_id = cl.id
            ${whereClause}
        `, params);
        const [rows] = await db.query(`
            SELECT
                i.id AS invoice_id,
                i.invoice_number,
                DATE_FORMAT(i.invoice_date, '%Y-%m-%d') AS invoice_date,
                DATE_FORMAT(i.due_date, '%Y-%m-%d') AS due_date,
                i.status,
                i.tax_rate,
                i.discount,
                cl.id AS client_id,
                cl.name AS client_name,
                cl.email AS client_email,
                cl.address AS client_address,
                cl.abn AS client_abn,
                COALESCE(item_totals.item_count, 0) AS item_count,
                COALESCE(item_totals.sub_total, 0) AS sub_total,
                ROUND(
                    COALESCE(item_totals.sub_total, 0) * (1 + COALESCE(i.tax_rate, 0) / 100)
                    - COALESCE(i.discount, 0),
                    2
                ) AS total
            FROM invoices i
            INNER JOIN clients cl ON i.client_id = cl.id
            LEFT JOIN (
                SELECT
                    invoice_id,
                    COUNT(*) AS item_count,
                    ROUND(SUM(quantity * price), 2) AS sub_total
                FROM invoice_items
                GROUP BY invoice_id
            ) item_totals ON item_totals.invoice_id = i.id
            ${whereClause}
            ORDER BY i.invoice_date DESC, i.id DESC
            LIMIT ? OFFSET ?
        `, [...params, limit, offset]);

        const total = Number(countRows[0].total);
        res.json({
            data: rows,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        });
    } catch (err) {
        console.error('Error fetching client report:', err);
        res.status(500).json({ error: 'Error fetching client report' });
    }
});

// Get all invoices with company and client details
router.get('/invoices', async (req, res) => {
    try {
        /* const [rows] = await db.query(`
                SELECT 
                    i.*, 
                    c.name as company_name, c.address as company_address, c.email as company_email, c.abn as company_abn,
                    cl.name as client_name, cl.address as client_address, cl.email as client_email, cl.abn as client_abn                    
                FROM invoices i
                LEFT JOIN companies c ON i.company_id = c.id
                LEFT JOIN clients cl ON i.client_id = cl.id
                GROUP BY i.id
                ORDER BY i.created_at DESC
            `); */
        const [rows] = await db.query(`
                SELECT 
                    i.*, 
                    c.name as company_name, c.address as company_address, c.email as company_email, c.abn as company_abn,
                    cl.name as client_name, cl.address as client_address, cl.email as client_email, cl.abn as client_abn,
                    COALESCE(ROUND(SUM(ii.quantity * ii.price), 2), 0) as total_amount,
                    COUNT(ii.id) as item_count
                FROM invoices i
                LEFT JOIN companies c ON i.company_id = c.id
                LEFT JOIN clients cl ON i.client_id = cl.id
                LEFT JOIN invoice_items ii ON i.id = ii.invoice_id
                GROUP BY i.id
                ORDER BY i.created_at DESC
            `);
        res.json(rows);
    } catch (err) {
        console.error('Error fetching invoices:', err);
        res.status(500).json({ error: 'Error fetching invoices' });
    }
});

// Get invoice by ID with all details
router.get('/invoices/:id', async (req, res) => {
    try {
        const [invoices] = await db.query(`
            SELECT i.*, 
                   c.name as company_name, c.address as company_address, c.email as company_email, c.abn as company_abn, c.logo_url as company_logo,
                   cl.name as client_name, cl.address as client_address, cl.email as client_email, cl.abn as client_abn, cl.logo_url as client_logo
            FROM invoices i
            LEFT JOIN companies c ON i.company_id = c.id
            LEFT JOIN clients cl ON i.client_id = cl.id
            WHERE i.id = ?
        `, [req.params.id]);

        if (invoices.length === 0) {
            return res.status(404).json({ error: 'Invoice not found' });
        }

        // Get invoice items
        const [items] = await db.query('SELECT * FROM invoice_items WHERE invoice_id = ? ORDER BY id', [req.params.id]);

        const invoice = invoices[0];
        invoice.items = items;

        res.json(invoice);
    } catch (err) {
        console.error('Error fetching invoice:', err);
        res.status(500).json({ error: 'Error fetching invoice' });
    }
});

// Create new invoice
router.post('/invoices', async (req, res) => {
    const {
        invoice_number, company_id, client_id, invoice_date, due_date,
        notes, tax_rate, tax_amount, sub_total, total, discount, status, items
    } = req.body;

    if (!invoice_number || !invoice_date) {
        return res.status(400).json({ error: 'Invoice number and date are required' });
    }

    try {
        // Start transaction
        await db.query('START TRANSACTION');

        // Create invoice
        const [invoiceResult] = await db.query(
            `INSERT INTO invoices (invoice_number, company_id, client_id, invoice_date, due_date, notes, tax_rate, tax_amount, sub_total, total, discount, status) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [invoice_number, company_id, client_id, invoice_date, due_date, notes, tax_rate, tax_amount, sub_total, total, discount, status]
        );

        const invoiceId = invoiceResult.insertId;

        // Add invoice items if provided
        if (items && Array.isArray(items)) {
            for (const item of items) {
                await db.query(
                    'INSERT INTO invoice_items (invoice_id, item_date, description, quantity, price) VALUES (?, ?, ?, ?, ?)',
                    [invoiceId, item.item_date, item.description, item.quantity, item.price]
                );
            }
        }

        // Commit transaction
        await db.query('COMMIT');

        res.status(201).json({
            message: 'Invoice created successfully',
            id: invoiceId
        });
    } catch (err) {
        // Rollback on error
        await db.query('ROLLBACK');
        console.error('Error creating invoice:', err);
        res.status(500).json({ error: 'Error creating invoice' });
    }
});

// Update invoice
router.put('/invoices/:id', async (req, res) => {
    const {
        invoice_number, company_id, client_id, invoice_date, due_date,
        notes, tax_rate, tax_amount, sub_total, total, discount, status, items
    } = req.body;
    const invoiceId = req.params.id;
    // return res.send(req.body);
    if (!invoice_number || !invoice_date) {
        return res.status(400).json({ error: 'Invoice number and date are required' });
    }
    const invoice_date_converted = new Date(invoice_date).toISOString().split('T')[0];
    const due_date_converted = new Date(due_date).toISOString().split('T')[0];
    // console.log(invoiceId);
    try {

        // Start transaction
        await db.query('START TRANSACTION');

        // Update invoice
        const [result] = await db.query(
            `UPDATE invoices SET invoice_number = ?, company_id = ?, client_id = ?, invoice_date = ?, 
             due_date = ?, notes = ?, tax_rate = ?, tax_amount = ?, sub_total = ?, total = ?, discount = ?, status = ? WHERE id = ?`,
            [invoice_number, company_id, client_id, invoice_date_converted, due_date_converted, notes, tax_rate, tax_amount, sub_total, total, discount, status, invoiceId]
        );
        // res.status(500).json({ error: 'In try condition' });
        if (result.affectedRows === 0) {
            await db.query('ROLLBACK');
            return res.status(404).json({ error: 'Invoice not found' });
        }

        // Update items if provided
        if (items && Array.isArray(items)) {
            // Delete existing items
            await db.query('DELETE FROM invoice_items WHERE invoice_id = ?', [invoiceId]);

            // Add new items
            for (const item of items) {
                await db.query(
                    'INSERT INTO invoice_items (invoice_id, item_date, description, quantity, price) VALUES (?, ?, ?, ?, ?)',
                    [invoiceId, new Date(item.item_date).toISOString().split('T')[0], item.description, item.quantity, item.price]
                );
            }
        }

        // Commit transaction
        await db.query('COMMIT');

        res.json({ message: 'Invoice updated successfully' });
    } catch (err) {
        // Rollback on error
        await db.query('ROLLBACK');
        console.error('Error updating invoice:', err);
        res.status(500).json({ error: 'Error updating invoice' });
    }
});

// Delete invoice
router.delete('/invoices/:id', async (req, res) => {
    try {
        const [result] = await db.query('DELETE FROM invoices WHERE id = ?', [req.params.id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Invoice not found' });
        }

        res.json({ message: 'Invoice deleted successfully' });
    } catch (err) {
        console.error('Error deleting invoice:', err);
        res.status(500).json({ error: 'Error deleting invoice' });
    }
});

// ===== INVOICE ITEMS API =====

// Get items for a specific invoice
router.get('/invoices/:invoiceId/items', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM invoice_items WHERE invoice_id = ? ORDER BY id', [req.params.invoiceId]);
        res.json(rows);
    } catch (err) {
        console.error('Error fetching invoice items:', err);
        res.status(500).json({ error: 'Error fetching invoice items' });
    }
});

// Add multiple items to invoice
router.post('/invoices/:invoiceId/items', async (req, res) => {
    const invoiceId = req.params.invoiceId;
    const { items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: 'Request body must include an array "items" with at least one item' });
    }

    // Validate each item
    for (const item of items) {
        if (!item || !item.description || item.quantity == null || item.price == null) {
            return res.status(400).json({ error: 'Each item requires description, quantity, and price' });
        }
    }

    try {
        await db.query('START TRANSACTION');
        // Update items if provided
        if (items && Array.isArray(items)) {
            // Delete existing items
            await db.query('DELETE FROM invoice_items WHERE invoice_id = ?', [invoiceId]);

            // Add new items
            const insertedIds = [];
            for (const item of items) {
                const { item_date, description, quantity, price } = item;
                const [result] = await db.query(
                    'INSERT INTO invoice_items (invoice_id, item_date, description, quantity, price) VALUES (?, ?, ?, ?, ?)',
                    [invoiceId, new Date(item.item_date).toISOString().split('T')[0] || null, description, quantity, price]
                );
                insertedIds.push(result.insertId);
            }

            await db.query('COMMIT');

            res.status(201).json({
                message: 'Items added successfully',
                count: insertedIds.length,
                ids: insertedIds
            });
        }


    } catch (err) {
        await db.query('ROLLBACK');
        console.error('Error adding items:', err);
        res.status(500).json({ error: 'Error adding items' });
    }
});

// Update invoice item
router.put('/items/:id', async (req, res) => {
    const { item_date, description, quantity, price } = req.body;
    const itemId = req.params.id;

    if (!description || !quantity || !price) {
        return res.status(400).json({ error: 'Description, quantity, and price are required' });
    }

    try {
        const [result] = await db.query(
            'UPDATE invoice_items SET item_date = ?, description = ?, quantity = ?, price = ? WHERE id = ?',
            [item_date, description, quantity, price, itemId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Item not found' });
        }

        res.json({ message: 'Item updated successfully' });
    } catch (err) {
        console.error('Error updating item:', err);
        res.status(500).json({ error: 'Error updating item' });
    }
});

// Delete invoice item
router.delete('/items/:id', async (req, res) => {
    try {
        const [result] = await db.query('DELETE FROM invoice_items WHERE id = ?', [req.params.id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Item not found' });
        }

        res.json({ message: 'Item deleted successfully' });
    } catch (err) {
        console.error('Error deleting item:', err);
        res.status(500).json({ error: 'Error deleting item' });
    }
});

module.exports = router; 