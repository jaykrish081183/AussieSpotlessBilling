const API_BASE_URL = 'http://localhost:5000/api';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  // Generic request method
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Companies API
  async getCompanies() {
    return this.request('/companies');
  }

  async getCompany(id) {
    return this.request(`/companies/${id}`);
  }

  async createCompany(companyData) {
    return this.request('/companies', {
      method: 'POST',
      body: JSON.stringify(companyData),
    });
  }

  async updateCompany(id, companyData) {
    return this.request(`/companies/${id}`, {
      method: 'PUT',
      body: JSON.stringify(companyData),
    });
  }

  async deleteCompany(id) {
    return this.request(`/companies/${id}`, {
      method: 'DELETE',
    });
  }

  // Clients API
  async getClients() {
    return this.request('/clients');
  }

  async getClient(id) {
    return this.request(`/clients/${id}`);
  }

  async createClient(clientData) {
    return this.request('/clients', {
      method: 'POST',
      body: JSON.stringify(clientData),
    });
  }

  async updateClient(id, clientData) {
    return this.request(`/clients/${id}`, {
      method: 'PUT',
      body: JSON.stringify(clientData),
    });
  }

  async deleteClient(id) {
    return this.request(`/clients/${id}`, {
      method: 'DELETE',
    });
  }

  // Bank Details API
  async getBankDetails(companyId) {
    return this.request(`/bank-details/${companyId}`);
  }

  async createBankDetails(bankData) {
    return this.request('/bank-details', {
      method: 'POST',
      body: JSON.stringify(bankData),
    });
  }

  async updateBankDetails(id, bankData) {
    return this.request(`/bank-details/${id}`, {
      method: 'PUT',
      body: JSON.stringify(bankData),
    });
  }

  async deleteBankDetails(id) {
    return this.request(`/bank-details/${id}`, {
      method: 'DELETE',
    });
  }

  // Invoices API
  async getInvoices() {
    return this.request('/invoices');
  }

  async getClientReport(filters = {}) {
    const query = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        query.set(key, value);
      }
    });
    return this.request(`/reports/clients?${query.toString()}`);
  }

  async getInvoice(id) {
    return this.request(`/invoices/${id}`);
  }

  async createInvoice(invoiceData) {
    return this.request('/invoices', {
      method: 'POST',
      body: JSON.stringify(invoiceData),
    });
  }

  async updateInvoice(id, invoiceData) {
    return this.request(`/invoices/${id}`, {
      method: 'PUT',
      body: JSON.stringify(invoiceData),
    });
  }

  async deleteInvoice(id) {
    return this.request(`/invoices/${id}`, {
      method: 'DELETE',
    });
  }

  // Invoice Items API
  async getInvoiceItems(invoiceId) {
    return this.request(`/invoices/${invoiceId}/items`);
  }

  async addInvoiceItems(invoiceId, items) {
    return this.request(`/invoices/${invoiceId}/items`, {
      method: 'POST',
      body: JSON.stringify({ items }),
    });
  }

  async addInvoiceItem(invoiceId, itemData) {
    return this.request(`/invoices/${invoiceId}/items`, {
      method: 'POST',
      body: JSON.stringify({ items: [itemData] }),
    });
  }

  async updateInvoiceItem(id, itemData) {
    return this.request(`/items/${id}`, {
      method: 'PUT',
      body: JSON.stringify(itemData),
    });
  }

  async deleteInvoiceItem(id) {
    return this.request(`/items/${id}`, {
      method: 'DELETE',
    });
  }

  // Health check
  async healthCheck() {
    try {
      const response = await fetch('http://localhost:5000/health');
      return response.ok;
    } catch (error) {
      return false;
    }
  }
}

// Create and export a singleton instance
const apiService = new ApiService();
export default apiService; 