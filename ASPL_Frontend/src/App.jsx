
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from '@/components/ui/toaster';
import { DataProvider } from '@/context/DataContext';
import Home from '@/pages/Home';
import InvoiceListPage from '@/pages/InvoiceListPage';
import ClientReportPage from '@/pages/ClientReportPage';

function App() {
  return (
    <DataProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/invoices" element={<InvoiceListPage />} />
            <Route path="/reports/clients" element={<ClientReportPage />} />
            <Route path="/invoice/:id" element={<Home />} />
          </Routes>
          <Toaster />
        </div>
      </Router>
    </DataProvider>
  );
}

export default App;
