const PAGE_WIDTH = 210;
const PAGE_HEIGHT = 297;
const MARGIN = 9;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
const BOTTOM = PAGE_HEIGHT - MARGIN;
const BODY_FONT_SIZE = 10.5;
const BODY_LINE_HEIGHT = 6;

const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const formatAmount = (value) => {
  const amount = Number(value);
  return (Number.isFinite(amount) ? amount : 0).toFixed(2);
};

const loadOptimizedLogo = async (logoUrl) => {
  if (!logoUrl) return { logo: null, warning: null };

  const image = new Image();
  const url = new URL(logoUrl, document.baseURI);
  const isCrossOrigin = url.origin !== window.location.origin && url.protocol !== 'data:';
  if (isCrossOrigin) {
    image.crossOrigin = 'anonymous';
  }
  let response;
  try {
    response = await fetch(url.href);
  } catch (error) {
    if (isCrossOrigin) {
      const warning = 'The client logo was omitted because its image server does not allow PDF access.';
      console.warn(warning, error);
      return { logo: null, warning };
    }
    throw new Error(`Unable to download the client logo for PDF export: ${error.message}`);
  }
  if (!response.ok) {
    if (isCrossOrigin) {
      const warning = 'The client logo was omitted because it could not be downloaded.';
      console.warn(warning);
      return { logo: null, warning };
    }
    throw new Error(`Unable to download the client logo for PDF export (${response.status}).`);
  }
  const sourceBlob = await response.blob();
  image.src = url.href;

  try {
    await image.decode();
  } catch (error) {
    throw new Error(`Unable to load the client logo for PDF export: ${error.message}`);
  }

  const maxWidth = 640;
  const maxHeight = 128;
  const scale = Math.min(1, maxWidth / image.naturalWidth, maxHeight / image.naturalHeight);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));

  const context = canvas.getContext('2d');
  if (!context) throw new Error('Unable to prepare the client logo for PDF export.');
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  const jpegData = canvas.toDataURL('image/jpeg', 0.88);
  const jpegBytes = atob(jpegData.split(',')[1]).length;
  const sourceType = sourceBlob.type.toLowerCase();
  const sourceFormat = sourceType === 'image/png' ? 'PNG' : sourceType === 'image/jpeg' ? 'JPEG' : null;

  if (sourceFormat && scale === 1 && sourceBlob.size <= jpegBytes) {
    const reader = new FileReader();
    const originalData = await new Promise((resolve, reject) => {
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(sourceBlob);
    });
    return {
      logo: {
        data: originalData,
        format: sourceFormat,
        aspectRatio: image.naturalWidth / image.naturalHeight,
      },
      warning: null,
    };
  }

  return {
    logo: {
      data: jpegData,
      format: 'JPEG',
      aspectRatio: canvas.width / canvas.height,
    },
    warning: null,
  };
};

export async function createInvoicePdf({ jsPDF, invoiceData, company, client }) {
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });
  const { logo, warning } = await loadOptimizedLogo(client?.logo_url);
  let y = MARGIN;

  const setTextColor = (color) => pdf.setTextColor(...color);
  const text = (value, x, baseline, options = {}) => pdf.text(String(value), x, baseline, options);
  const addPage = () => {
    pdf.addPage();
    y = MARGIN;
  };
  const ensureSpace = (height) => {
    if (y + height > BOTTOM) addPage();
  };
  const drawLabel = (label, value, x, baseline, width, valueOptions = {}) => {
    pdf.setFont('helvetica', 'normal');
    setTextColor([107, 114, 128]);
    text(label, x, baseline);
    pdf.setFont('helvetica', 'bold');
    setTextColor([55, 65, 81]);
    text(value, x + width, baseline, valueOptions);
  };

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(18);
  setTextColor([31, 41, 55]);
  text(company?.name || 'Your Company', MARGIN, y + 6);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(BODY_FONT_SIZE);
  setTextColor([107, 114, 128]);
  let companyY = y + 11;
  if (company?.abn) {
    text(`ABN: ${company.abn}`, MARGIN, companyY);
    companyY += BODY_LINE_HEIGHT;
  }
  const companyAddress = pdf.splitTextToSize(company?.address || 'Company Address', 85);
  text(companyAddress, MARGIN, companyY);
  companyY += companyAddress.length * BODY_LINE_HEIGHT;
  text(company?.email || 'company@email.com', MARGIN, companyY);

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(25);
  setTextColor([156, 163, 175]);
  text('INVOICE', PAGE_WIDTH - MARGIN, y + 9, { align: 'right' });
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(BODY_FONT_SIZE);
  setTextColor([75, 85, 99]);
  text(`# ${invoiceData.invoice_number || 'INV-002'}`, PAGE_WIDTH - MARGIN, y + 16, { align: 'right' });
  setTextColor([107, 114, 128]);
  text(`Issued: ${formatDate(invoiceData.invoice_date)}`, PAGE_WIDTH - MARGIN, y + 21, { align: 'right' });
  text(`Due: ${formatDate(invoiceData.due_date)}`, PAGE_WIDTH - MARGIN, y + 26, { align: 'right' });
  y = Math.max(companyY, y + 28) + 10;

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(BODY_FONT_SIZE);
  setTextColor([107, 114, 128]);
  text('BILL TO', MARGIN, y);
  y += 6;

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(12);
  setTextColor([31, 41, 55]);
  text(client?.name || 'Client Name', MARGIN, y);
  y += 6;

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(BODY_FONT_SIZE);
  setTextColor([107, 114, 128]);
  if (client?.abn) {
    text(`ABN: ${client.abn}`, MARGIN, y);
    y += BODY_LINE_HEIGHT;
  }
  const clientAddress = pdf.splitTextToSize(client?.address || 'Client Address', logo ? 90 : CONTENT_WIDTH);
  text(clientAddress, MARGIN, y);
  y += clientAddress.length * BODY_LINE_HEIGHT;
  text(client?.email || 'client@email.com', MARGIN, y);
  if (logo) {
    const logoWidth = Math.min(88, 18 * logo.aspectRatio);
    const logoHeight = logoWidth / logo.aspectRatio;
    pdf.addImage(logo.data, logo.format, PAGE_WIDTH - MARGIN - logoWidth, y - 18, logoWidth, logoHeight);
  }
  y += 12;

  const columns = [
    { title: 'Date', width: 31, align: 'left' },
    { title: 'Description', width: 83, align: 'left' },
    { title: client?.email === '' ? 'Hours' : 'Days', width: 22, align: 'center' },
    { title: 'Price', width: 28, align: 'right' },
    { title: 'Total', width: 28, align: 'right' },
  ];
  const drawTableHeader = () => {
    pdf.setFillColor(243, 244, 246);
    pdf.rect(MARGIN, y, CONTENT_WIDTH, 9, 'F');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(BODY_FONT_SIZE);
    setTextColor([75, 85, 99]);
    let x = MARGIN;
    columns.forEach((column) => {
      const tx = column.align === 'right' ? x + column.width - 3 : column.align === 'center' ? x + column.width / 2 : x + 3;
      text(column.title, tx, y + 6, { align: column.align });
      x += column.width;
    });
    y += 9;
  };
  drawTableHeader();

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(BODY_FONT_SIZE);
  setTextColor([31, 41, 55]);
  for (const item of invoiceData.items) {
    const description = pdf.splitTextToSize(item.description || 'Item Description', columns[1].width - 6);
    let remainingLines = description;
    let isFirstChunk = true;
    while (remainingLines.length) {
      let availableLines = Math.floor((BOTTOM - y - 6) / BODY_LINE_HEIGHT);
      if (availableLines < 1) {
        addPage();
        drawTableHeader();
        availableLines = Math.floor((BOTTOM - y - 6) / BODY_LINE_HEIGHT);
      }
      const lines = remainingLines.splice(0, availableLines);
      const rowHeight = Math.max(11, lines.length * BODY_LINE_HEIGHT + 6);

      const values = [
        isFirstChunk ? formatDate(item.item_date) : '',
        lines,
        isFirstChunk ? String(item.quantity || 0) : '',
        isFirstChunk ? `$${formatAmount(item.price)}` : '',
        isFirstChunk ? `$${formatAmount(Number(item.quantity) * Number(item.price))}` : '',
      ];
      let x = MARGIN;
      values.forEach((value, index) => {
        const column = columns[index];
        const tx = column.align === 'right' ? x + column.width - 3 : column.align === 'center' ? x + column.width / 2 : x + 3;
        if (value !== '') text(value, tx, y + 5, { align: column.align });
        x += column.width;
      });
      pdf.setDrawColor(229, 231, 235);
      pdf.line(MARGIN, y + rowHeight, PAGE_WIDTH - MARGIN, y + rowHeight);
      y += rowHeight;
      isFirstChunk = false;
      if (remainingLines.length) {
        addPage();
        drawTableHeader();
      }
    }
  }

  const subtotal = invoiceData.items.reduce((sum, item) => sum + Number(item.quantity) * Number(item.price), 0);
  const tax = subtotal * (Number(invoiceData.tax_rate) / 100);
  const discount = Number(invoiceData.discount);
  const summaryLines = 2 + (Number(invoiceData.tax_rate) > 0 ? 1 : 0) + (discount > 0 ? 1 : 0);
  ensureSpace(summaryLines * 6 + 12);
  y += 7;

  const summaryX = PAGE_WIDTH - MARGIN - 65;
  const drawSummaryLine = (label, value, bold = false) => {
    pdf.setFont('helvetica', bold ? 'bold' : 'normal');
    pdf.setFontSize(bold ? 13.5 : BODY_FONT_SIZE);
    setTextColor(bold ? [31, 41, 55] : [75, 85, 99]);
    text(label, summaryX, y);
    text(value, PAGE_WIDTH - MARGIN, y, { align: 'right' });
    y += 6;
  };
  drawSummaryLine('Subtotal:', `$${formatAmount(subtotal)}`);
  if (Number(invoiceData.tax_rate) > 0) drawSummaryLine('GST:', `$${formatAmount(tax)}`);
  if (discount > 0) drawSummaryLine('Discount:', `-$${formatAmount(discount)}`);
  pdf.setDrawColor(209, 213, 219);
  pdf.line(summaryX, y - 3, PAGE_WIDTH - MARGIN, y - 3);
  drawSummaryLine('Total:', `$${formatAmount(subtotal + tax - discount)}`, true);

  ensureSpace(40);
  y += 4;
  pdf.setDrawColor(209, 213, 219);
  pdf.line(MARGIN, y, PAGE_WIDTH - MARGIN, y);
  y += 7;
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(BODY_FONT_SIZE);
  setTextColor([107, 114, 128]);
  text('PAYMENT DETAILS', MARGIN, y);
  y += 5;
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(BODY_FONT_SIZE);
  setTextColor([55, 65, 81]);
  [
    ['Bank:', 'Commonwealth Bank of Australia'],
    ['Account Name:', 'AUSSIE SPOTLESS PTY LTD'],
    ['BSB:', '063-994'],
    ['Account No:', '10391929'],
  ].forEach(([label, value]) => {
    drawLabel(label, value, MARGIN, y, 27);
    y += BODY_LINE_HEIGHT;
  });

  if (invoiceData.notes) {
    const notes = pdf.splitTextToSize(invoiceData.notes, CONTENT_WIDTH);
    ensureSpace(14);
    y += 7;
    pdf.setDrawColor(209, 213, 219);
    pdf.line(MARGIN, y - 3, PAGE_WIDTH - MARGIN, y - 3);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(BODY_FONT_SIZE);
    setTextColor([107, 114, 128]);
    text('NOTES', MARGIN, y + 2);
    y += 7;

    for (const line of notes) {
      ensureSpace(BODY_LINE_HEIGHT);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(BODY_FONT_SIZE);
      setTextColor([107, 114, 128]);
      text(line, MARGIN, y);
      y += BODY_LINE_HEIGHT;
    }
  }

  return { pdf, warning };
}
