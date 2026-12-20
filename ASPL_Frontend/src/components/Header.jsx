
import React from 'react';
import { motion } from 'framer-motion';
import { Download, FileText, FileSpreadsheet, List, PlusCircle, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

const Header = ({ onExportPDF, onExportExcel, onNewInvoice }) => {
  const navigate = useNavigate();

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white shadow-sm sticky top-0 z-50 no-print"
    >
      <div className="container mx-auto px-4 min-h-20 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white">
            <FileText size={20} />
          </div>
          <h1 className="text-lg md:text-2xl font-bold gradient-text">JP React Invoice Generator</h1>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button
            onClick={onNewInvoice}
            variant="outline"
            className="text-gray-700 border-gray-300 hover:bg-gray-100"
          >
            <PlusCircle className="mr-2 h-4 w-4" />
            New Invoice
          </Button>
          <Button
            onClick={() => navigate('/invoices')}
            variant="outline"
            className="text-gray-700 border-gray-300 hover:bg-gray-100"
          >
            <List className="mr-2 h-4 w-4" />
            Show Invoices
          </Button>
          <Button
            onClick={() => navigate('/reports/clients')}
            variant="outline"
            className="text-gray-700 border-gray-300 hover:bg-gray-100"
          >
            <BarChart3 className="mr-2 h-4 w-4" />
            Report
          </Button>
          <Button
            onClick={onExportExcel}
            variant="outline"
            className="text-gray-700 border-gray-300 hover:bg-gray-100"
          >
            <FileSpreadsheet className="mr-2 h-4 w-4" />
            Export to Excel
          </Button>
          <Button
            onClick={onExportPDF}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
          >
            <Download className="mr-2 h-4 w-4" />
            Export to PDF
          </Button>
        </div>
      </div>
    </motion.header>
  );
};

export default Header;
