import React from 'react';
import { motion } from 'framer-motion';

const InvoicePreview = ({ invoiceData, company, client }) => {
  const subtotal = invoiceData.items.reduce((acc, item) => acc + (Number(item.quantity) * Number(item.price)), 0);
  const tax = subtotal * (Number(invoiceData.tax_rate) / 100);
  const total = subtotal + tax - Number(invoiceData.discount);
  
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    try {
      return new Date(dateString).toLocaleDateString(undefined, options);
    } catch (e) {
      return dateString;
    }
  };

  const parseAndFormat = (value) => {
    const num = Number(value);
    if (isNaN(num)) return '0.00';
    return num.toFixed(2);
  };
  
  // Remove bank details check since we're not using it in the API


  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="sticky top-24 no-print"
    >
      <div id="invoice-preview" className="bg-white p-8 rounded-xl shadow-lg border invoice-preview transform scale-95 origin-top">
        <div className="flex justify-between items-start mb-8">
          <div>
            {/* {company?.logo_url && <img src={company.logo_url} alt="Company Logo" className="h-16 mb-4 object-contain" />} */}
            <h1 className="text-2xl font-bold text-gray-800">{company?.name || 'Your Company'}</h1>
            {company?.abn && <p className="text-sm text-gray-500">ABN: {company.abn}</p>}
            <p className="text-gray-500 whitespace-pre-line mt-2">{company?.address || 'Company Address'}</p>
            <p className="text-gray-500">{company?.email || 'company@email.com'}</p>
          </div>
          <div className="text-right">
            <h2 className="text-4xl font-bold text-gray-400 uppercase tracking-wider">Invoice</h2>
            <p className="text-gray-600 mt-2"># {invoiceData.invoice_number || 'INV-002'}</p>
            <p className="text-gray-500 text-sm mt-1">Issued: {formatDate(invoiceData.invoice_date)}</p>
            <p className="text-gray-500 text-sm">Due: {formatDate(invoiceData.due_date)}</p>
          </div>
        </div>

        <div className="mb-8">
          <div className="flex items-start justify-between">
              <div>
                <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Bill To</h3>
                <p className="font-bold text-gray-800">{client?.name || 'Client Name'}</p>
                {client?.abn && <p className="text-sm text-gray-500">ABN: {client.abn}</p>}
                <p className="text-gray-500 whitespace-pre-line mt-2">{client?.address || 'Client Address'}</p>
                <p className="text-gray-500">{client?.email || 'client@email.com'}</p>
              </div>
              {client?.logo_url && (
                <img src={client.logo_url} alt="Client Logo" className="h-16 max-w-xs object-contain" />
              )}
          </div>
        </div>

        <table className="w-full mb-8">
          <thead>
            <tr className="bg-gray-100">
              <th className="text-left p-3 font-semibold text-gray-600">Date</th>
              <th className="text-left p-3 font-semibold text-gray-600">Description</th>
              <th className="text-center p-3 font-semibold text-gray-600">{client?.email === '' ? 'Hours' : 'Days'}</th>
              <th className="text-right p-3 font-semibold text-gray-600">Price</th>
              <th className="text-right p-3 font-semibold text-gray-600">Total</th>
            </tr>
          </thead>
          <tbody>
            {invoiceData.items.map((item, index) => (
              <tr key={index} className="border-b">
                <td className="p-3 text-sm">{formatDate(item.item_date)}</td>
                <td className="p-3">{item.description || 'Item Description'}</td>
                <td className="p-3 text-center">{item.quantity || 0}</td>
                <td className="p-3 text-right">${parseAndFormat(item.price)}</td>
                <td className="p-3 text-right">${parseAndFormat(Number(item.quantity) * Number(item.price))}</td>
              </tr>
            ))}
          </tbody>
        </table>
        
        <div className="flex flex-col items-end">
          <div className="w-full md:w-auto md:max-w-xs">
              <div className="flex justify-between text-gray-600"><span>Subtotal: </span><span> ${parseAndFormat(subtotal)} </span></div>
              {Number(invoiceData.tax_rate) > 0 && <div className="flex justify-between text-gray-600"><span>GST {/* ({invoiceData.tax_rate}%)*/} :</span><span>${parseAndFormat(tax)}</span></div>} 
              {Number(invoiceData.discount) > 0 && <div className="flex justify-between text-gray-600"><span>Discount:</span><span>-${parseAndFormat(invoiceData.discount)}</span></div>}
              <div className="flex justify-between font-bold text-lg text-gray-800 mt-2 border-t pt-2"><span>Total:</span><span>${parseAndFormat(total)}</span></div>
          </div>
        </div>

        {/* Payment Details Section */}
        <div className="mt-8 pt-4 border-t">
          <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Payment Details</h3>
          <div className="text-gray-700 text-sm leading-relaxed">
            <div><span className="font-semibold">Bank:</span> Commonwealth Bank of Australia</div>
            <div><span className="font-semibold">Account Name:</span> AUSSIE SPOTLESS PTY LTD</div>
            <div><span className="font-semibold">BSB:</span> 063-994</div>
            <div><span className="font-semibold">Account No:</span> 10391929</div>

            {/* <div><span className="font-semibold">Bank:</span> Commonwealth Bank of Australia</div>
            <div><span className="font-semibold">Account Name:</span> JAYESHKUMAR KHODABHAI PATEL</div>
            <div><span className="font-semibold">BSB:</span> 063-994</div>
            <div><span className="font-semibold">Account No:</span> 10370925</div> */}

           {/*  <div><span className="font-semibold">Payment Mode:</span> CASH</div> */}
          </div>
        </div>
        
        {invoiceData.notes && (
            <div className="mt-8 pt-8 border-t">
                <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Notes</h3>
                <p className="text-gray-500 text-sm whitespace-pre-line">{invoiceData.notes}</p>
            </div>
        )}
      </div>
    </motion.div>
  );
};

export default InvoicePreview;