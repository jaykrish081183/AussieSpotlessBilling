
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { PlusCircle, Trash2, Edit, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from '@/components/ui/use-toast';
import apiService from '@/services/api';

const InvoiceListPage = () => {
  const [invoices, setInvoices] = useState([]);
  const [invoiceToDelete, setInvoiceToDelete] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    loadInvoices();
  }, []);

  const loadInvoices = async () => {
    try {
      setLoading(true);
      const data = await apiService.getInvoices();
      setInvoices(data);
    } catch (error) {
      console.error('Failed to load invoices:', error);
      toast({
        title: "Error",
        description: "Failed to load invoices. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  const formatAmount = (amount) => {
    const value = Number(amount);
    return `$${(Number.isFinite(value) ? value : 0).toFixed(2)}`;
  };

  const getStatus = (invoice) => {
    if (invoice.status === 'draft') return <Badge variant="secondary">Draft</Badge>;
    if (invoice.status === 'sent') return <Badge className="bg-blue-500 text-white">Sent</Badge>;
    if (invoice.status === 'paid') return <Badge className="bg-green-500 text-white">Paid</Badge>;
    
    // Check if overdue
    if (invoice.due_date) {
      const dueDate = new Date(invoice.due_date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (dueDate < today) {
        return <Badge variant="destructive">Overdue</Badge>;
      }
    }
    
    return <Badge className="bg-yellow-500 text-white">Pending</Badge>;
  };

  const handleDeleteInvoice = async () => {
    if (!invoiceToDelete) return;
    
    try {
      await apiService.deleteInvoice(invoiceToDelete.id);
      setInvoices(prev => prev.filter(inv => inv.id !== invoiceToDelete.id));
      toast({
        title: "Invoice Deleted",
        description: `Invoice ${invoiceToDelete.invoice_number} has been deleted.`,
      });
    } catch (error) {
      toast({
        title: "Delete Failed",
        description: error.message,
        variant: "destructive"
      });
    }
    setInvoiceToDelete(null);
  };

  return (
    <>
      <Helmet>
        <title>All Invoices - JP React Invoice Generator</title>
        <meta name="description" content="View and manage all your saved invoices." />
      </Helmet>
      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex justify-between items-center mb-6"
        >
          <h1 className="text-3xl font-bold text-gray-800">All Invoices</h1>
          <div className="flex gap-2">
            <Button onClick={() => navigate('/')}>
              <PlusCircle className="mr-2 h-4 w-4" /> Create New Invoice
            </Button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Your Invoices</CardTitle>
              <CardDescription>A list of all your saved invoices.</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8">
                  <div className="flex items-center justify-center">
                    <Loader2 className="h-6 w-6 animate-spin mr-2" />
                    Loading invoices...
                  </div>
                </div>
              ) : invoices.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Invoice #</TableHead>
                      <TableHead>Client</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Due Date</TableHead>
                      <TableHead>Tax Rate</TableHead>
                      <TableHead>Tax Amount</TableHead>
                      <TableHead>Sub Total</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {invoices.map((invoice) => (
                      <TableRow key={invoice.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => navigate(`/invoice/${invoice.id}`)}>
                        <TableCell className="font-medium">{invoice.invoice_number}</TableCell>
                        <TableCell>{invoice.client_name || 'N/A'}</TableCell>
                        <TableCell>{formatDate(invoice.invoice_date)}</TableCell>
                        <TableCell>{formatDate(invoice.due_date)}</TableCell>
                        <TableCell>{Number(invoice.tax_rate) || 0}%</TableCell>
                        <TableCell>{formatAmount(invoice.tax_amount)}</TableCell>
                        <TableCell>{formatAmount(invoice.sub_total)}</TableCell>
                        <TableCell>{formatAmount(invoice.total)}</TableCell>
                        <TableCell>{getStatus(invoice)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex gap-2 justify-end" onClick={(e) => e.stopPropagation()}>
                            <Button variant="ghost" size="icon" onClick={() => navigate(`/invoice/${invoice.id}`)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Dialog onOpenChange={(isOpen) => !isOpen && setInvoiceToDelete(null)}>
                              <DialogTrigger asChild>
                                <Button variant="ghost" size="icon" onClick={() => setInvoiceToDelete(invoice)}>
                                  <Trash2 className="h-4 w-4 text-red-500" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Are you sure?</DialogTitle>
                                  <DialogDescription>
                                    This action cannot be undone. This will permanently delete the invoice
                                    <span className="font-bold"> {invoiceToDelete?.invoice_number}</span>.
                                  </DialogDescription>
                                </DialogHeader>
                                <DialogFooter>
                                  <Button variant="outline" onClick={() => setInvoiceToDelete(null)}>Cancel</Button>
                                  <Button variant="destructive" onClick={handleDeleteInvoice}>Delete</Button>
                                </DialogFooter>
                              </DialogContent>
                            </Dialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-12">
                  <h3 className="text-xl font-semibold">No Invoices Found</h3>
                  <p className="text-gray-500 mt-2">Get started by creating your first invoice.</p>
                  <Button className="mt-4" onClick={() => navigate('/')}>
                    <PlusCircle className="mr-2 h-4 w-4" /> Create Invoice
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </>
  );
};

export default InvoiceListPage;
