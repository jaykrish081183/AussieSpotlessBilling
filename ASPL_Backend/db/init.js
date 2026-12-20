const mysql = require('mysql2');

// Create connection without specifying database
const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: ''
});

// SQL commands to create database and tables
const initCommands = [
    // Create database
    "CREATE DATABASE IF NOT EXISTS react_invoice_generator",
    "USE react_invoice_generator",
    
    // Create companies table
    `CREATE TABLE IF NOT EXISTS companies (
        id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(255) NOT NULL,
        address TEXT,
        email VARCHAR(255),
        abn VARCHAR(50),
        logo_url TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,
    
    // Create clients table
    `CREATE TABLE IF NOT EXISTS clients (
        id INT PRIMARY KEY AUTO_INCREMENT,
        company_id INT,
        name VARCHAR(255) NOT NULL,
        address TEXT,
        email VARCHAR(255),
        abn VARCHAR(50),
        logo_url TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
    )`,
    
    // Create bank_details table
    `CREATE TABLE IF NOT EXISTS bank_details (
        id INT PRIMARY KEY AUTO_INCREMENT,
        bank_name VARCHAR(255),
        account_name VARCHAR(255),
        bsb VARCHAR(20),
        account_number VARCHAR(50),
        company_id INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
    )`,
    
    // Create invoices table
    `CREATE TABLE IF NOT EXISTS invoices (
        id INT PRIMARY KEY AUTO_INCREMENT,
        invoice_number VARCHAR(50) NOT NULL UNIQUE,
        company_id INT,
        client_id INT,
        invoice_date DATE NOT NULL,
        due_date DATE,
        notes TEXT,
        tax_rate DECIMAL(5, 2) DEFAULT 0.00,
        discount DECIMAL(10, 2) DEFAULT 0.00,
        status VARCHAR(20) DEFAULT 'draft',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE SET NULL,
        FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE SET NULL
    )`,
    
    // Create invoice_items table
    `CREATE TABLE IF NOT EXISTS invoice_items (
        id INT PRIMARY KEY AUTO_INCREMENT,
        invoice_id INT NOT NULL,
        item_date DATE,
        description TEXT NOT NULL,
        quantity DECIMAL(10, 2) NOT NULL,
        price DECIMAL(10, 2) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
    )`,
    
    // Create indexes
    "CREATE INDEX IF NOT EXISTS idx_companies_name ON companies (name)",
    "CREATE INDEX IF NOT EXISTS idx_clients_name ON clients (name)",
    "CREATE INDEX IF NOT EXISTS idx_invoices_client_id ON invoices (client_id)",
    "CREATE INDEX IF NOT EXISTS idx_invoices_invoice_date ON invoices (invoice_date)",
    "CREATE INDEX IF NOT EXISTS idx_invoice_items_invoice_id ON invoice_items (invoice_id)"
];

async function initializeDatabase() {
    try {
        console.log('Connecting to MySQL...');
        
        for (let i = 0; i < initCommands.length; i++) {
            const command = initCommands[i];
            console.log(`Executing: ${command.substring(0, 50)}...`);
            
            await new Promise((resolve, reject) => {
                connection.query(command, (err, result) => {
                    if (err) {
                        console.error(`Error executing command ${i + 1}:`, err);
                        reject(err);
                    } else {
                        console.log(`Command ${i + 1} executed successfully`);
                        resolve(result);
                    }
                });
            });
        }
        
        console.log('Database initialization completed successfully!');
        console.log('Database: invoice_generator');
        console.log('Tables created: companies, clients, bank_details, invoices, invoice_items');
        
    } catch (error) {
        console.error('Database initialization failed:', error);
    } finally {
        connection.end();
    }
}

// Run initialization
initializeDatabase(); 