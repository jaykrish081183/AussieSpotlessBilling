const mysql = require('mysql2');

// Create connection to the react_invoice_generator database
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'react_invoice_generator'
});

// Sample data
const sampleData = {
    companies: [
        {
            name: 'PATEL, JAYESHKUMAR',
            address: '166 ALCOCK ROAD, TRUGANINA, VIC, 3029',
            email: 'jayeshpatel@gmail.com',
            abn: '74 471 227 561',
            logo_url: 'https://example.com/tech-solutions-logo.png'
        }
    ],
    
    clients: [
        {
            company_id: 1,
            name: 'AUSSIZZ GROUP TRUGANINA PVT LTD',
            address: 'Level 2/203 Palmers Road, Truganina, VIC, 3029',
            email: 'truganina@aussizzgroup.com.au',
            abn: '57 662 078 275',
            logo_url: 'https://www.aussizzgroup.com/wp-content/themes/aussizzgroup/assets/images/logo.png'
        },
        {
            company_id: 1,
            name: 'AUSSIZZ GROUP WERRIBEE PVT LTD',
            address: 'Shop 4/1/13 Watton Street, Werribee, VIC, 3030',
            email: 'werribee@aussizzgroup.com.au',
            abn: '23 631 014 536',
            logo_url: 'https://www.aussizzgroup.com/wp-content/themes/aussizzgroup/assets/images/logo.png'
        }
    ],
    
    bankDetails: [
        {
            bank_name: 'Commonwealth Bank',
            account_name: 'JAYESHKUMAR KHODABHAI PATEL',
            bsb: '063-994',
            account_number: '10370925',
            company_id: 1
        }        
    ],
    
    invoices: [
        {
            invoice_number: 'INV-001',
            company_id: 1,
            client_id: 1,
            invoice_date: '2025-08-27',
            due_date: '2025-09-03',
            notes: 'Payment terms: 7 days from invoice date. Please include invoice number in payment reference.',
            tax_rate: 0.00,
            discount: 0.00,
            status: 'sent',
            items: [
                {
                    item_date: '2025-05-26',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 100.00
                },
                {
                    item_date: '2025-05-28',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 100.00
                },
                {
                    item_date: '2025-06-02',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 100.00
                },
                {
                    item_date: '2025-06-04',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 100.00
                },
                {
                    item_date: '2025-06-09',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 100.00
                },
                {
                    item_date: '2025-06-11',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 100.00
                },
                {
                    item_date: '2025-06-16',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 100.00
                },                
                {
                    item_date: '2025-06-18',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 100.00
                },
                {
                    item_date: '2025-06-23',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 100.00
                },
                {
                    item_date: '2025-06-25',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 100.00
                },
                {
                    item_date: '2025-06-30',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 100.00
                },
                {
                    item_date: '2025-07-02',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 100.00
                },
                {
                    item_date: '2025-07-07',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 100.00
                },
                {
                    item_date: '2025-07-09',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 100.00
                },
                
                {
                    item_date: '2025-07-14',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 100.00
                },
                {
                    item_date: '2025-07-16',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 100.00
                },
                {
                    item_date: '2025-07-21',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 100.00
                },
                {
                    item_date: '2025-07-23',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 100.00
                },
                {
                    item_date: '2025-07-28',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 100.00
                },
                {
                    item_date: '2025-07-30',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 100.00
                },
                {
                    item_date: '2025-08-04',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 100.00
                },
                
                {
                    item_date: '2025-08-06',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 100.00
                },
                {
                    item_date: '2025-08-11',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 100.00
                },
                {
                    item_date: '2025-08-13',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 100.00
                },
                {
                    item_date: '2025-08-18',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 100.00
                },
                
                {
                    item_date: '2025-08-20',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 100.00
                },
                {
                    item_date: '2025-08-25',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 100.00
                },
                {
                    item_date: '2025-08-27',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 100.00
                }
            ]
        },
        {
            invoice_number: 'INV-002',
            company_id: 1,
            client_id: 2,
            invoice_date: '2025-08-27',
            due_date: '2024-09-03',
            notes: 'Payment terms: 7 days.',
            tax_rate: 0.00,
            discount: 0.00,
            status: 'draft',
            items: [
                {
                    item_date: '2025-07-14',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },
                {
                    item_date: '2025-07-15',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },
                {
                    item_date: '2025-07-16',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },
                {
                    item_date: '2025-07-17',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },
                {
                    item_date: '2025-07-18',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },
                {
                    item_date: '2025-07-21',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },
                {
                    item_date: '2025-07-22',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },
                {
                    item_date: '2025-07-23',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },                                
                {
                    item_date: '2025-07-24',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },
                {
                    item_date: '2025-07-25',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },
                {
                    item_date: '2025-07-28',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },
                {
                    item_date: '2025-07-29',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },
                {
                    item_date: '2025-07-30',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },                
                {
                    item_date: '2025-07-31',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },
                {
                    item_date: '2025-08-01',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },
                {
                    item_date: '2025-08-04',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },                
                {
                    item_date: '2025-08-05',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },
                {
                    item_date: '2025-08-06',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },
                {
                    item_date: '2025-08-07',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },
                {
                    item_date: '2025-08-08',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },
                {
                    item_date: '2025-08-11',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },
                {
                    item_date: '2025-08-12',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },
                {
                    item_date: '2025-08-13',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },
                {
                    item_date: '2025-08-14',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },
                {
                    item_date: '2025-08-15',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },
                {
                    item_date: '2025-08-18',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },
                {
                    item_date: '2025-08-19',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },
                {
                    item_date: '2025-08-20',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },
                {
                    item_date: '2025-08-21',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },
                {
                    item_date: '2025-08-22',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },
                {
                    item_date: '2025-08-25',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },
                {
                    item_date: '2025-08-26',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },
                {
                    item_date: '2025-08-27',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },
                {
                    item_date: '2025-08-28',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                },
                {
                    item_date: '2025-08-29',
                    description: 'Office Cleaning',
                    quantity: 1,
                    price: 60.00
                }
            ]
        },
    ]
};

async function insertSampleData() {
    try {
        console.log('Connecting to database...');
        
        // Insert companies
        console.log('Inserting companies...');
        for (const company of sampleData.companies) {
            await new Promise((resolve, reject) => {
                connection.query(
                    'INSERT INTO companies (name, address, email, abn, logo_url) VALUES (?, ?, ?, ?, ?)',
                    [company.name, company.address, company.email, company.abn, company.logo_url],
                    (err, result) => {
                        if (err) {
                            console.error('Error inserting company:', err);
                            reject(err);
                        } else {
                            console.log(`Company "${company.name}" inserted with ID: ${result.insertId}`);
                            resolve(result);
                        }
                    }
                );
            });
        }
        
        // Insert clients
        console.log('Inserting clients...');
        for (const client of sampleData.clients) {
            await new Promise((resolve, reject) => {
                connection.query(
                    'INSERT INTO clients (name, address, email, abn, logo_url) VALUES (?, ?, ?, ?, ?)',
                    [client.name, client.address, client.email, client.abn, client.logo_url],
                    (err, result) => {
                        if (err) {
                            console.error('Error inserting client:', err);
                            reject(err);
                        } else {
                            console.log(`Client "${client.name}" inserted with ID: ${result.insertId}`);
                            resolve(result);
                        }
                    }
                );
            });
        }
        
        // Insert bank details
        console.log('Inserting bank details...');
        for (const bankDetail of sampleData.bankDetails) {
            await new Promise((resolve, reject) => {
                connection.query(
                    'INSERT INTO bank_details (bank_name, account_name, bsb, account_number, company_id) VALUES (?, ?, ?, ?, ?)',
                    [bankDetail.bank_name, bankDetail.account_name, bankDetail.bsb, bankDetail.account_number, bankDetail.company_id],
                    (err, result) => {
                        if (err) {
                            console.error('Error inserting bank details:', err);
                            reject(err);
                        } else {
                            console.log(`Bank details for company ${bankDetail.company_id} inserted with ID: ${result.insertId}`);
                            resolve(result);
                        }
                    }
                );
            });
        }
        
        // Insert invoices and items
        console.log('Inserting invoices and items...');
        for (const invoice of sampleData.invoices) {
            // Insert invoice
            const [invoiceResult] = await new Promise((resolve, reject) => {
                connection.query(
                    `INSERT INTO invoices (invoice_number, company_id, client_id, invoice_date, due_date, notes, tax_rate, discount, status) 
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                    [invoice.invoice_number, invoice.company_id, invoice.client_id, invoice.invoice_date, 
                     invoice.due_date, invoice.notes, invoice.tax_rate, invoice.discount, invoice.status],
                    (err, result) => {
                        if (err) {
                            console.error('Error inserting invoice:', err);
                            reject(err);
                        } else {
                            console.log(`Invoice "${invoice.invoice_number}" inserted with ID: ${result.insertId}`);
                            resolve([result]);
                        }
                    }
                );
            });
            
            const invoiceId = invoiceResult.insertId;
            
            // Insert invoice items
            for (const item of invoice.items) {
                await new Promise((resolve, reject) => {
                    connection.query(
                        'INSERT INTO invoice_items (invoice_id, item_date, description, quantity, price) VALUES (?, ?, ?, ?, ?)',
                        [invoiceId, item.item_date, item.description, item.quantity, item.price],
                        (err, result) => {
                            if (err) {
                                console.error('Error inserting invoice item:', err);
                                reject(err);
                            } else {
                                console.log(`Item "${item.description}" inserted for invoice ${invoiceId}`);
                                resolve(result);
                            }
                        }
                    );
                });
            }
        }
        
        console.log('\nSample data insertion completed successfully!');
        console.log('\nSummary:');
        console.log(`- ${sampleData.companies.length} companies inserted`);
        console.log(`- ${sampleData.clients.length} clients inserted`);
        console.log(`- ${sampleData.bankDetails.length} bank details inserted`);
        console.log(`- ${sampleData.invoices.length} invoices with items inserted`);
        
    } catch (error) {
        console.error('Sample data insertion failed:', error);
    } finally {
        connection.end();
    }
}

// Run sample data insertion
insertSampleData(); 