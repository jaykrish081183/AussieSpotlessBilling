import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, BarChart3, ChevronLeft, ChevronRight, Download, FileSpreadsheet, FileText, Loader2, RotateCcw, Search } from 'lucide-react';
import * as XLSX from 'xlsx';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/components/ui/use-toast';
import apiService from '@/services/api';

const PAGE_SIZE = 25;

const formatDate = (value) => {
  if (!value) return '—';
  const dateOnly = typeof value === 'string' ? value.slice(0, 10) : new Date(value).toISOString().slice(0, 10);
  const date = new Date(`${dateOnly}T00:00:00`);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('en-AU');
};

const formatCurrency = (value) => {
  const amount = Number(value);
  return new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' }).format(Number.isFinite(amount) ? amount : 0);
};

const ClientReportPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [filters, setFilters] = useState({ search: '', singleDate: '', fromDate: '', toDate: '' });
  const [dateMode, setDateMode] = useState('range');
  const [appliedFilters, setAppliedFilters] = useState({});
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState('');
  const [error, setError] = useState('');

  const loadReport = async (activeFilters, requestedPage = 1) => {
    try {
      setLoading(true);
      setError('');
      const result = await apiService.getClientReport({
        ...activeFilters,
        page: requestedPage,
        limit: PAGE_SIZE
      });
      setRows(result.data);
      setTotal(result.total);
      setPage(result.page);
      setTotalPages(result.totalPages);
    } catch (requestError) {
      console.error('Failed to load client report:', requestError);
      setRows([]);
      setTotal(0);
      setTotalPages(0);
      setError(requestError.message || 'Failed to load the client report.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport({});
  }, []);

  const handleFilterChange = (event) => {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
  };

  const handleDateModeChange = (mode) => {
    if (mode === dateMode) return;
    setDateMode(mode);
    setFilters((current) => ({ ...current, singleDate: '', fromDate: '', toDate: '' }));
    setError('');
  };

  const handleSearch = (event) => {
    event.preventDefault();
    if (dateMode === 'range' && filters.fromDate && filters.toDate && filters.fromDate > filters.toDate) {
      setError('From Date cannot be later than To Date.');
      return;
    }

    let dateFilters = {};
    if (dateMode === 'single' && filters.singleDate) {
      dateFilters = { fromDate: filters.singleDate, toDate: filters.singleDate };
    } else if (dateMode === 'range') {
      dateFilters = { fromDate: filters.fromDate, toDate: filters.toDate };
    }
    const nextFilters = {
      search: filters.search.trim(),
      ...dateFilters
    };
    setAppliedFilters(nextFilters);
    loadReport(nextFilters);
  };

  const handleReset = () => {
    const resetFilters = { search: '', singleDate: '', fromDate: '', toDate: '' };
    setFilters(resetFilters);
    setDateMode('range');
    setAppliedFilters({});
    loadReport({});
  };

  const getAllFilteredRows = async () => {
    const firstPage = await apiService.getClientReport({ ...appliedFilters, page: 1, limit: 100 });
    const allRows = [...firstPage.data];
    for (let currentPage = 2; currentPage <= firstPage.totalPages; currentPage += 1) {
      const result = await apiService.getClientReport({ ...appliedFilters, page: currentPage, limit: 100 });
      allRows.push(...result.data);
    }
    return allRows;
  };

  const handleExcelExport = async () => {
    try {
      setExporting('excel');
      const reportRows = await getAllFilteredRows();
      if (reportRows.length === 0) {
        toast({ title: 'Nothing to export', description: 'There are no report records for the selected filters.' });
        return;
      }

      const worksheet = XLSX.utils.json_to_sheet(reportRows.map((row) => ({
        'Client ID': row.client_id,
        'Client Name': row.client_name,
        Email: row.client_email || '',
        Address: row.client_address || '',
        ABN: row.client_abn || '',
        'Invoice Number': row.invoice_number,
        'Invoice Date': formatDate(row.invoice_date),
        'Due Date': formatDate(row.due_date),
        Status: row.status || '',
        'Item Count': row.item_count,
        Subtotal: Number(row.sub_total) || 0,
        Total: Number(row.total) || 0
      })));
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Client Report');
      XLSX.writeFile(workbook, `client-report-${new Date().toISOString().slice(0, 10)}.xlsx`);
    } catch (exportError) {
      console.error('Excel report export failed:', exportError);
      toast({ title: 'Export Failed', description: exportError.message || 'Unable to export the report to Excel.', variant: 'destructive' });
    } finally {
      setExporting('');
    }
  };

  const handlePdfExport = async () => {
    try {
      setExporting('pdf');
      const reportRows = await getAllFilteredRows();
      if (reportRows.length === 0) {
        toast({ title: 'Nothing to export', description: 'There are no report records for the selected filters.' });
        return;
      }

      const { default: jsPDF } = await import('jspdf');
      const pdf = new jsPDF();
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const left = 14;
      let y = 18;

      pdf.setFontSize(18);
      pdf.text('Client Report', left, y);
      y += 8;
      pdf.setFontSize(9);
      pdf.text(`Search: ${appliedFilters.search || 'All clients'}  |  From: ${appliedFilters.fromDate || 'Any'}  |  To: ${appliedFilters.toDate || 'Any'}`, left, y);
      y += 10;

      reportRows.forEach((row) => {
        const clientLine = pdf.splitTextToSize(
          `${row.client_name} (ID: ${row.client_id})  |  ${row.client_email || 'No email'}`,
          pageWidth - left * 2
        );
        const invoiceLine = `Invoice ${row.invoice_number}  |  ${formatDate(row.invoice_date)}  |  ${row.status || '—'}  |  Total ${formatCurrency(row.total)}`;
        const rowHeight = clientLine.length * 4 + 8;
        if (y + rowHeight > pageHeight - 14) {
          pdf.addPage();
          y = 18;
        }
        pdf.setFont('helvetica', 'bold');
        pdf.text(clientLine, left, y);
        y += clientLine.length * 4;
        pdf.setFont('helvetica', 'normal');
        pdf.text(invoiceLine, left, y);
        y += 8;
      });

      pdf.save(`client-report-${new Date().toISOString().slice(0, 10)}.pdf`);
    } catch (exportError) {
      console.error('PDF report export failed:', exportError);
      toast({ title: 'Export Failed', description: exportError.message || 'Unable to export the report to PDF.', variant: 'destructive' });
    } finally {
      setExporting('');
    }
  };

  return (
    <>
      <Helmet>
        <title>Client Report - ASPL INVOICE GENERATOR</title>
        <meta name="description" content="Search client invoice reports and filter by invoice date." />
      </Helmet>
      <main className="container mx-auto max-w-7xl px-4 py-6 md:py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
              <BarChart3 className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">Client Report</h1>
              <p className="text-sm text-gray-500">Search client invoices by details and invoice date.</p>
            </div>
          </div>
          <Button variant="outline" onClick={() => navigate('/')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Invoices
          </Button>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Search and Filter</CardTitle>
            <CardDescription>Combine a client search with a single invoice date or date range.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSearch}>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-2 lg:col-span-4">
                  <Label>Date Selection</Label>
                  <div className="flex flex-wrap gap-2" role="group" aria-label="Date selection mode">
                    <Button
                      type="button"
                      variant={dateMode === 'single' ? 'default' : 'outline'}
                      aria-pressed={dateMode === 'single'}
                      onClick={() => handleDateModeChange('single')}
                    >
                      Single Date
                    </Button>
                    <Button
                      type="button"
                      variant={dateMode === 'range' ? 'default' : 'outline'}
                      aria-pressed={dateMode === 'range'}
                      onClick={() => handleDateModeChange('range')}
                    >
                      Date Range
                    </Button>
                  </div>
                </div>
                <div className="space-y-2 lg:col-span-2">
                  <Label htmlFor="client-search">Client</Label>
                  <Input
                    id="client-search"
                    name="search"
                    value={filters.search}
                    onChange={handleFilterChange}
                    placeholder="Name, client ID, email, address or ABN"
                    autoComplete="off"
                  />
                </div>
                {dateMode === 'single' ? (
                  <div className="space-y-2 lg:col-span-2">
                    <Label htmlFor="single-date">Invoice Date</Label>
                    <Input id="single-date" name="singleDate" type="date" value={filters.singleDate} onChange={handleFilterChange} />
                  </div>
                ) : (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="from-date">From Date</Label>
                      <div className="flex gap-2">
                        <Input id="from-date" name="fromDate" type="date" value={filters.fromDate} onChange={handleFilterChange} />
                        {filters.fromDate && (
                          <Button type="button" variant="outline" onClick={() => setFilters((current) => ({ ...current, fromDate: '' }))} aria-label="Clear From Date">
                            ×
                          </Button>
                        )}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="to-date">To Date</Label>
                      <div className="flex gap-2">
                        <Input id="to-date" name="toDate" type="date" value={filters.toDate} onChange={handleFilterChange} />
                        {filters.toDate && (
                          <Button type="button" variant="outline" onClick={() => setFilters((current) => ({ ...current, toDate: '' }))} aria-label="Clear To Date">
                            ×
                          </Button>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
              {error && <p className="mt-3 text-sm text-red-600" role="alert">{error}</p>}
              <div className="mt-5 flex flex-wrap gap-2">
                <Button type="submit" disabled={loading}>
                  {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
                  Search
                </Button>
                <Button type="button" variant="outline" onClick={handleReset} disabled={loading}>
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Reset
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Report Results</CardTitle>
              <CardDescription>{loading ? 'Loading report records…' : `${total} ${total === 1 ? 'record' : 'records'} found`}</CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={handleExcelExport} disabled={loading || exporting !== '' || total === 0}>
                {exporting === 'excel' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileSpreadsheet className="mr-2 h-4 w-4" />}
                Excel
              </Button>
              <Button variant="outline" onClick={handlePdfExport} disabled={loading || exporting !== '' || total === 0}>
                {exporting === 'pdf' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileText className="mr-2 h-4 w-4" />}
                PDF
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12 text-gray-500" role="status">
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Loading report…
              </div>
            ) : error && rows.length === 0 ? (
              <div className="py-10 text-center text-red-600" role="alert">{error}</div>
            ) : rows.length === 0 ? (
              <div className="py-12 text-center">
                <p className="font-medium text-gray-700">No matching report records found.</p>
                <p className="mt-1 text-sm text-gray-500">Try changing your search or date range.</p>
              </div>
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Client</TableHead>
                      <TableHead>Invoice</TableHead>
                      <TableHead>Invoice Date</TableHead>
                      <TableHead>Due Date</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Subtotal</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rows.map((row) => (
                      <TableRow key={row.invoice_id}>
                        <TableCell className="min-w-52">
                          <div className="font-medium text-gray-900">{row.client_name}</div>
                          <div className="text-xs text-gray-500">ID: {row.client_id}{row.client_email ? ` · ${row.client_email}` : ''}</div>
                        </TableCell>
                        <TableCell className="font-medium">{row.invoice_number}</TableCell>
                        <TableCell>{formatDate(row.invoice_date)}</TableCell>
                        <TableCell>{formatDate(row.due_date)}</TableCell>
                        <TableCell>{row.item_count}</TableCell>
                        <TableCell>{formatCurrency(row.sub_total)}</TableCell>
                        <TableCell className="font-medium">{formatCurrency(row.total)}</TableCell>
                        <TableCell>
                          <Badge variant={row.status === 'paid' ? 'default' : 'secondary'}>{row.status || 'Unknown'}</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                  <p className="text-sm text-gray-500">
                    Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => loadReport(appliedFilters, page - 1)} disabled={page <= 1 || loading}>
                      <ChevronLeft className="mr-1 h-4 w-4" />
                      Previous
                    </Button>
                    <span className="text-sm text-gray-600">Page {page} of {totalPages}</span>
                    <Button variant="outline" size="sm" onClick={() => loadReport(appliedFilters, page + 1)} disabled={page >= totalPages || loading}>
                      Next
                      <ChevronRight className="ml-1 h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </main>
    </>
  );
};

export default ClientReportPage;
