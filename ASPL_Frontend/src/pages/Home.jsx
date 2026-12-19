import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { useToast } from '@/components/ui/use-toast';
import Header from '@/components/Header';
import InvoiceForm from '@/components/InvoiceForm';
import InvoicePreview from '@/components/InvoicePreview';
import * as XLSX from 'xlsx';
import { useParams, useNavigate } from 'react-router-dom';
import apiService from '@/services/api';
import { useData } from '@/context/DataContext';

function Home() {
  const { id: paramInvoiceId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { companies, clients, loading } = useData();

  const getInitialInvoiceState = () => ({
    company_id: null,
    client_id: null,
    invoice_number: `INV-${String(Date.now()).slice(-4)}`,
    invoice_date: new Date().toISOString().split('T')[0],
    due_date: '',
    items: [{ item_date: new Date().toISOString().split('T')[0], description: '', quantity: 1, price: 0 }],
    notes: 'Thank you for your business!',
    tax_rate: 0,
    discount: 0,
    status: 'draft'
  });

  const [invoiceData, setInvoiceData] = useState(getInitialInvoiceState);

  useEffect(() => {
    const loadInvoice = async () => {
      if (paramInvoiceId) {
        try {
          const invoice = await apiService.getInvoice(paramInvoiceId);
          // Ensure items array exists and has the correct structure
          const items = invoice.items || [];
          setInvoiceData({
            ...invoice,
            items: items.length > 0 ? items : [{ item_date: new Date().toISOString().split('T')[0], description: '', quantity: 1, price: 0 }]
          });
        } catch (error) {
          toast({
            title: "Invoice Not Found",
            description: `Invoice with ID ${paramInvoiceId} could not be found.`,
            variant: "destructive"
          });
          navigate('/');
        }
      } else {
        const savedDraft = localStorage.getItem('invoiceDraft');
        if (savedDraft) {
          try {
            const parsed = JSON.parse(savedDraft);
            setInvoiceData(parsed);
          } catch (e) {
            setInvoiceData(getInitialInvoiceState());
          }
        } else {
          setInvoiceData(getInitialInvoiceState());
        }
      }
    };

    if (!loading) {
      loadInvoice();
    }
  }, [paramInvoiceId, navigate, toast, loading]);

  useEffect(() => {
    if (!paramInvoiceId) {
      localStorage.setItem('invoiceDraft', JSON.stringify(invoiceData));
    }
  }, [invoiceData, paramInvoiceId]);

  const saveInvoice = async () => {
    if (!invoiceData.invoice_number) {
      toast({
        title: "Cannot Save Invoice",
        description: "Invoice number is required.",
        variant: "destructive"
      });
      return;
    }

    if (!invoiceData.company_id || !invoiceData.client_id) {
      toast({
        title: "Cannot Save Invoice",
        description: "Please select both company and client.",
        variant: "destructive"
      });
      return;
    }

    // Validate items
    const validItems = invoiceData.items.filter(item => 
      item.description && item.description.trim() !== '' && 
      item.quantity > 0 && item.price >= 0
    );

    if (validItems.length === 0) {
      toast({
        title: "Cannot Save Invoice",
        description: "At least one valid item is required.",
        variant: "destructive"
      });
      return;
    }

    const sub_total = validItems.reduce(
      (sum, item) => sum + (Number(item.quantity) * Number(item.price)),
      0
    );
    const tax_amount = sub_total * (Number(invoiceData.tax_rate) / 100);
    const total = sub_total + tax_amount - Number(invoiceData.discount);
    const invoiceToSave = {
      ...invoiceData,
      tax_amount: Number(tax_amount.toFixed(2)),
      sub_total: Number(sub_total.toFixed(2)),
      total: Number(total.toFixed(2)),
    };

    try {
      let savedInvoice;
      if (paramInvoiceId) {
        // Update existing invoice
        const { items, ...invoiceWithoutItems } = invoiceToSave;
        await apiService.updateInvoice(paramInvoiceId, invoiceWithoutItems);
        
        // Update items separately
        if (validItems.length > 0) {
          await apiService.addInvoiceItems(paramInvoiceId, validItems);
        }
        
        savedInvoice = { ...invoiceData, id: paramInvoiceId };
        toast({
          title: "Invoice Updated!",
          description: `Invoice ${invoiceData.invoice_number} has been updated successfully.`
        });
      } else {
        // Create new invoice without items first
        const { items, ...invoiceWithoutItems } = invoiceToSave;
        const result = await apiService.createInvoice(invoiceWithoutItems);
        savedInvoice = result;
        
        // Add items separately
        if (validItems.length > 0) {
          await apiService.addInvoiceItems(savedInvoice.id, validItems);
        }
        
        toast({
          title: "Invoice Saved!",
          description: `Invoice ${invoiceData.invoice_number} has been saved successfully.`
        });
      }
      
      navigate(`/invoice/${savedInvoice.id}`);
    } catch (error) {
      toast({
        title: "Save Failed",
        description: error.message,
        variant: "destructive"
      });
    }
  };
  
  const createNewInvoice = () => {
    localStorage.removeItem('invoiceDraft');
    setInvoiceData(getInitialInvoiceState());
    navigate('/');
  };

  // Get company and client data for display
  const getCompanyData = () => {
    if (!invoiceData.company_id) return null;
    return companies.find(company => company.id === invoiceData.company_id);
  };

  const getClientData = () => {
    if (!invoiceData.client_id) return null;
    return clients.find(client => client.id === invoiceData.client_id);
  };

  const paymentDetails = {
    bank: "Commonwealth Bank of Australia",
    accountName: "JAYESHKUMAR KHODABHAI PATEL",
    bsb: "063-994",
    accountNo: "10370925"
  };

  const exportToPDF = async () => {
    try {
      const html2canvas = (await import('html2canvas')).default;
      const jsPDF = (await import('jspdf')).default;

      const element = document.getElementById('invoice-preview');
      if (!element) {
        toast({ title: "Export Error", description: "Invoice preview not found.", variant: "destructive" });
        return;
      }

      toast({ title: "Generating PDF...", description: "Please wait while we create your invoice." });

      const canvas = await html2canvas(element, { scale: 2, useCORS: true, windowWidth: element.scrollWidth, windowHeight: element.scrollHeight });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgProps = pdf.getImageProperties(imgData);
      const ratio = imgProps.width / pdfWidth;
      const imgHeight = imgProps.height / ratio;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
      heightLeft -= pdfHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
        heightLeft -= pdfHeight;
      }

      pdf.save(`JKP-${invoiceData.invoice_number || 'draft'}.pdf`);
      toast({ title: "PDF Generated Successfully!", description: "Your invoice has been downloaded." });
    } catch (error) {
      console.error('PDF export error:', error);
      toast({ title: "Export Failed", description: "There was an error generating your PDF.", variant: "destructive" });
    }
  };

  const exportToExcel = () => {
    try {
      toast({ title: "Generating Excel...", description: "Please wait while we create your spreadsheet." });
      const company = getCompanyData();
      const client = getClientData();
      const { items, tax_rate, discount, invoice_number, invoice_date, due_date, notes } = invoiceData;
      
      const wb = XLSX.utils.book_new();
      const ws_data = [
        ["INVOICE"], [],
        ["From:", company?.name || '', "", "To:", client?.name || ''],
        ["", company?.address || '', "", "", client?.address || ''],
        ["", company?.email || '', "", "", client?.email || ''],
        ["", `ABN: ${company?.abn || ''}`, "", "", `ABN: ${client?.abn || ''}`], [],
        ["Invoice #:", invoice_number, "", "Invoice Date:", invoice_date],
        ["Due Date:", due_date], [],
        ["Date", "Description", "Day", "Unit Price", "Total"],
        ...items.map(item => [item.item_date, item.description, item.quantity, item.price, item.quantity * item.price]), [],
      ];
      const subtotal = items.reduce((acc, item) => acc + (item.quantity * item.price), 0);
      const tax = subtotal * (tax_rate / 100);
      const total = subtotal + tax - discount;
      ws_data.push(["", "", "", "Subtotal:", subtotal]);
      if (tax_rate > 0) ws_data.push(["", "", "", `Tax (${tax_rate}%):`, tax]);
      if (discount > 0) ws_data.push(["", "", "", "Discount:", -discount]);
      ws_data.push(["", "", "", "Total:", total]);
      ws_data.push([]);
      ws_data.push(["PAYMENT DETAILS"]);
      ws_data.push([`Bank:`, paymentDetails.bank]);
      ws_data.push([`Account Name:`, paymentDetails.accountName]);
      ws_data.push([`BSB:`, paymentDetails.bsb]);
      ws_data.push([`Account No:`, paymentDetails.accountNo]);
      ws_data.push([]);
      ws_data.push(["Notes:"]);
      ws_data.push([notes]);
      const ws = XLSX.utils.aoa_to_sheet(ws_data);
      XLSX.utils.book_append_sheet(wb, ws, "Invoice");
      XLSX.writeFile(wb, `JKP-${invoice_number || 'draft'}.xlsx`);
      toast({ title: "Excel Generated Successfully!", description: "Your invoice has been downloaded." });
    } catch(error) {
      console.error('Excel export error:', error);
      toast({ title: "Export Failed", description: "There was an error generating your Excel file.", variant: "destructive" });
    }
  };

  return (
    <>
      <Helmet>
        <title>JP React Invoice Generator</title>
        <meta name="description" content="Quickly generate, customize, and download professional invoices with our modern and easy-to-use invoice builder." />
        <meta property="og:title" content="JP React Invoice Generator" />
        <meta property="og:description" content="Quickly generate, customize, and download professional invoices with our modern and easy-to-use invoice builder." />
      </Helmet>
      <Header onExportPDF={exportToPDF} onExportExcel={exportToExcel} onNewInvoice={createNewInvoice} />
      <main className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-8"
        >
          <InvoiceForm 
            invoiceData={invoiceData} 
            setInvoiceData={setInvoiceData} 
            onSave={saveInvoice}
            companies={companies}
            clients={clients}
            loading={loading}
          />
          <InvoicePreview 
            invoiceData={invoiceData}
            company={getCompanyData()}
            client={getClientData()}
          />
        </motion.div>
      </main>
    </>
  );
}

export default Home;
