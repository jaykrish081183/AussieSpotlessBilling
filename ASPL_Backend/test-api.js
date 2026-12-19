const axios = require('axios');

const BASE_URL = 'http://localhost:5000';

async function testAPI() {
    console.log('Testing Invoice Generator API...\n');

    try {
        // Test health endpoint
        console.log('1. Testing health endpoint...');
        const healthResponse = await axios.get(`${BASE_URL}/health`);
        console.log('✅ Health check passed:', healthResponse.data);
        console.log('');

        // Test companies endpoint
        console.log('2. Testing companies endpoint...');
        const companiesResponse = await axios.get(`${BASE_URL}/api/companies`);
        console.log(`✅ Found ${companiesResponse.data.length} companies`);
        console.log('');

        // Test clients endpoint
        console.log('3. Testing clients endpoint...');
        const clientsResponse = await axios.get(`${BASE_URL}/api/clients`);
        console.log(`✅ Found ${clientsResponse.data.length} clients`);
        console.log('');

        // Test invoices endpoint
        console.log('4. Testing invoices endpoint...');
        const invoicesResponse = await axios.get(`${BASE_URL}/api/invoices`);
        console.log(`✅ Found ${invoicesResponse.data.length} invoices`);
        console.log('');

        // Test specific invoice with items
        if (invoicesResponse.data.length > 0) {
            console.log('5. Testing specific invoice endpoint...');
            const firstInvoice = invoicesResponse.data[0];
            const invoiceResponse = await axios.get(`${BASE_URL}/api/invoices/${firstInvoice.id}`);
            console.log(`✅ Invoice ${firstInvoice.invoice_number} has ${invoiceResponse.data.items.length} items`);
            console.log('');
        }

        // Test creating a new company
        console.log('6. Testing company creation...');
        const newCompany = {
            name: 'Test Company API',
            address: '123 Test Street, Test City',
            email: 'test@testcompany.com',
            abn: '12345678901'
        };
        const createCompanyResponse = await axios.post(`${BASE_URL}/api/companies`, newCompany);
        console.log(`✅ Company created with ID: ${createCompanyResponse.data.id}`);
        console.log('');

        // Test updating the company
        console.log('7. Testing company update...');
        const updatedCompany = {
            ...newCompany,
            email: 'updated@testcompany.com'
        };
        await axios.put(`${BASE_URL}/api/companies/${createCompanyResponse.data.id}`, updatedCompany);
        console.log('✅ Company updated successfully');
        console.log('');

        // Test deleting the company
        console.log('8. Testing company deletion...');
        await axios.delete(`${BASE_URL}/api/companies/${createCompanyResponse.data.id}`);
        console.log('✅ Company deleted successfully');
        console.log('');

        console.log('🎉 All API tests passed successfully!');
        console.log('\nAPI is working correctly and ready for use.');

    } catch (error) {
        console.error('❌ API test failed:', error.message);
        if (error.response) {
            console.error('Response status:', error.response.status);
            console.error('Response data:', error.response.data);
        }
    }
}

// Check if axios is installed
try {
    require('axios');
    testAPI();
} catch (error) {
    console.log('Axios not found. Installing axios...');
    const { execSync } = require('child_process');
    try {
        execSync('npm install axios', { stdio: 'inherit' });
        console.log('Axios installed successfully. Running tests...\n');
        testAPI();
    } catch (installError) {
        console.error('Failed to install axios:', installError.message);
        console.log('Please run: npm install axios');
    }
} 