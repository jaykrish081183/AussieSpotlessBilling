
import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Plus, Trash2, Upload, X, Save, Loader2 } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const SectionWrapper = ({ title, children }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.2 }}
    className="bg-white p-6 rounded-xl shadow-sm border"
  >
    <h3 className="text-lg font-semibold mb-4 text-gray-800">{title}</h3>
    <div className="space-y-4">{children}</div>
  </motion.div>
);

const InvoiceForm = ({ invoiceData, setInvoiceData, onSave, companies = [], clients = [], loading = false }) => {
  const companyLogoInputRef = useRef(null);
  const clientLogoInputRef = useRef(null);
  const { toast } = useToast();

  const handleInputChange = (field, value) => {
    setInvoiceData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...invoiceData.items];    
    newItems[index] = { ...newItems[index], [field]: value };
    setInvoiceData(prev => ({ ...prev, items: newItems }));
  };

  const addItem = () => {
    const newItem = {
      item_date: new Date().toISOString().split('T')[0],
      description: '',
      quantity: 1,
      price: 0,
    };
    setInvoiceData(prev => ({ ...prev, items: [...prev.items, newItem] }));
  };

  const removeItem = (index) => {
    const newItems = invoiceData.items.filter((_, i) => i !== index);
    setInvoiceData(prev => ({ ...prev, items: newItems }));
  };

  const subTotal = invoiceData.items.reduce(
    (sum, item) => sum + (Number(item.quantity) * Number(item.price)),
    0
  );
  const taxAmount = subTotal * (Number(invoiceData.tax_rate) / 100);
  const total = subTotal + taxAmount - Number(invoiceData.discount);
  const formatAmount = (amount) => Number(amount).toFixed(2);

  function formatDate(date) {
    if (!date) return '';
    // If already in YYYY-MM-DD, return as is
    if (/^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  const handleLogoUpload = (e, section) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast({ title: "File too large", description: "Logo should be less than 2MB.", variant: "destructive" });
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        // For now, we'll just show a toast since we're not storing logos in the API
        toast({ title: "Logo Upload", description: "Logo upload functionality will be implemented in a future update." });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-6 no-print">
      <SectionWrapper title="Your Company">
        {loading ? (
          <div className="flex items-center justify-center py-4">
            <Loader2 className="h-6 w-6 animate-spin mr-2" />
            Loading companies...
          </div>
        ) : (
          <>
            <div className="space-y-1">
              <Label htmlFor="companySelect">Select Company</Label>
              <Select value={invoiceData.company_id?.toString() || ''} onValueChange={(value) => handleInputChange('company_id', parseInt(value) || null)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a company" />
                </SelectTrigger>
                <SelectContent>
                  {companies.map((company) => (
                    <SelectItem key={company.id} value={company.id.toString()}>
                      {company.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {invoiceData.company_id && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium mb-2">Selected Company Details:</h4>
                <div className="text-sm space-y-1">
                  <p><strong>Name:</strong> {companies.find(c => c.id === invoiceData.company_id)?.name}</p>
                  <p><strong>Email:</strong> {companies.find(c => c.id === invoiceData.company_id)?.email}</p>
                  <p><strong>ABN:</strong> {companies.find(c => c.id === invoiceData.company_id)?.abn}</p>
                  <p><strong>Address:</strong> {companies.find(c => c.id === invoiceData.company_id)?.address}</p>
                </div>
              </div>
            )}
          </>
        )}
      </SectionWrapper>

      <SectionWrapper title="Client Details">
        {loading ? (
          <div className="flex items-center justify-center py-4">
            <Loader2 className="h-6 w-6 animate-spin mr-2" />
            Loading clients...
          </div>
        ) : (
          <>
            <div className="space-y-1">
              <Label htmlFor="clientSelect">Select Client</Label>
              <Select value={invoiceData.client_id?.toString() || ''} onValueChange={(value) => handleInputChange('client_id', parseInt(value) || null)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a client" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((client) => (
                    <SelectItem key={client.id} value={client.id.toString()}>
                      {client.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {invoiceData.client_id && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium mb-2">Selected Client Details:</h4>
                <div className="text-sm space-y-1">
                  <p><strong>Name:</strong> {clients.find(c => c.id === invoiceData.client_id)?.name}</p>
                  <p><strong>Email:</strong> {clients.find(c => c.id === invoiceData.client_id)?.email}</p>
                  <p><strong>ABN:</strong> {clients.find(c => c.id === invoiceData.client_id)?.abn}</p>
                  <p><strong>Address:</strong> {clients.find(c => c.id === invoiceData.client_id)?.address}</p>
                </div>
              </div>
            )}
          </>
        )}
      </SectionWrapper>

      <SectionWrapper title="Invoice Details">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-1">
            <Label htmlFor="invoice_number">Invoice Number</Label>
            <Input id="invoice_number" value={invoiceData.invoice_number} onChange={e => handleInputChange('invoice_number', e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="invoice_date">Invoice Date</Label>
            <Input id="invoice_date" type="date" value={formatDate(invoiceData.invoice_date)} onChange={e => handleInputChange('invoice_date', e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="due_date">Due Date</Label>
            <Input id="due_date" type="date" value={formatDate(invoiceData.due_date)} onChange={e => handleInputChange('due_date', e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="status">Status</Label>
            <Select value={invoiceData.status || "Draft"} onValueChange={value => handleInputChange("status", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="sent">Sent</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </SectionWrapper>

      <SectionWrapper title="Invoice Items">
        <div className="space-y-4">
          {invoiceData.items.map((item, index) => (
            <div key={index} className="grid grid-cols-12 gap-2 items-end p-2 border-b">
              <div className="col-span-12 md:col-span-3 space-y-1">
                {index === 0 && <Label>Date</Label>}
                <Input type="date" value={formatDate(item.item_date)} onChange={e => handleItemChange(index, 'item_date', e.target.value)} />
              </div>
              <div className="col-span-12 md:col-span-3 space-y-1">
                {index === 0 && <Label>Description</Label>}
                <Input placeholder="Item description" value={item.description} onChange={e => handleItemChange(index, 'description', e.target.value)} />
              </div>
              <div className="col-span-4 md:col-span-2 space-y-1">
                {index === 0 && <Label>Quantity</Label>}
                <Input type="number" placeholder="1" value={item.quantity} onChange={e => handleItemChange(index, 'quantity', parseFloat(e.target.value) || 0)} />
              </div>
              <div className="col-span-4 md:col-span-2 space-y-1">
                {index === 0 && <Label>Price</Label>}
                <Input type="number" placeholder="0.00" value={item.price} onChange={e => handleItemChange(index, 'price', parseFloat(e.target.value) || 0)} />
              </div>
              <div className="col-span-4 md:col-span-2 flex justify-end">
                <Button variant="destructive" size="icon" onClick={() => removeItem(index)} disabled={invoiceData.items.length <= 1}>
                  <Trash2 size={16} />
                </Button>
              </div>
            </div>
          ))}
        </div>
        <Button onClick={addItem} variant="secondary">
          <Plus className="mr-2 h-4 w-4" /> Add Item
        </Button>
      </SectionWrapper>

      <SectionWrapper title="Totals & Notes">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <Label htmlFor="tax_rate">Tax Rate (%)</Label>
            <Input id="tax_rate" type="number" value={invoiceData.tax_rate} onChange={e => handleInputChange('tax_rate', parseFloat(e.target.value) || 0)} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="discount">Discount ($)</Label>
            <Input id="discount" type="number" value={invoiceData.discount} onChange={e => handleInputChange('discount', parseFloat(e.target.value) || 0)} />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1">
            <Label htmlFor="tax_amount">Tax Amount ($)</Label>
            <Input id="tax_amount" type="text" value={formatAmount(taxAmount)} readOnly className="bg-gray-50" />
          </div>
          <div className="space-y-1">
            <Label htmlFor="sub_total">Sub Total ($)</Label>
            <Input id="sub_total" type="text" value={formatAmount(subTotal)} readOnly className="bg-gray-50" />
          </div>
          <div className="space-y-1">
            <Label htmlFor="total">Total ($)</Label>
            <Input id="total" type="text" value={formatAmount(total)} readOnly className="bg-gray-50" />
          </div>
        </div>
        <div className="space-y-1">
          <Label htmlFor="notes">Notes / Terms</Label>
          <Textarea id="notes" value={invoiceData.notes} onChange={e => handleInputChange('notes', e.target.value)} />
        </div>
      </SectionWrapper>
      <div className="flex justify-end mt-6">
        <Button onClick={onSave} size="lg" className="bg-blue-600 hover:bg-blue-700">
          <Save className="mr-2 h-4 w-4" /> Save Invoice
        </Button>
      </div>
    </div>
  );
};

export default InvoiceForm;
