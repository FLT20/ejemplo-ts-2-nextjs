import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CartItem, CheckoutData } from "@/types";

export function generateReceiptPDF(
  items: CartItem[],
  subtotal: number,
  tax: number,
  total: number,
  checkout: CheckoutData
) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Colors
  const primaryColor: [number, number, number] = [37, 99, 235]; // Blue
  const darkColor: [number, number, number] = [15, 23, 42]; // Slate-900
  const grayColor: [number, number, number] = [100, 116, 139]; // Slate-500
  const lightBg: [number, number, number] = [241, 245, 249]; // Slate-100

  // Header background
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, pageWidth, 45, 'F');

  // Store name
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(28);
  doc.setFont('helvetica', 'bold');
  doc.text('MI TIENDA FLT', pageWidth / 2, 22, { align: 'center' });

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text('RECIBO DE COMPRA', pageWidth / 2, 33, { align: 'center' });

  // Receipt number and date
  const receiptNum = `REC-${Date.now().toString().slice(-8)}`;
  const dateStr = new Date().toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  doc.setTextColor(...darkColor);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');

  // Receipt info box
  doc.setFillColor(...lightBg);
  doc.roundedRect(14, 52, pageWidth - 28, 18, 3, 3, 'F');
  doc.setTextColor(...grayColor);
  doc.text(`No. de Recibo: ${receiptNum}`, 20, 62);
  doc.text(`Fecha: ${dateStr}`, pageWidth - 20, 62, { align: 'right' });

  // Customer information section
  let y = 82;

  doc.setFillColor(...primaryColor);
  doc.rect(14, y - 6, 4, 18, 'F');

  doc.setTextColor(...darkColor);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('DATOS DEL CLIENTE', 24, y);
  y += 10;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...grayColor);

  const customerInfo = [
    ['Cliente:', checkout.name],
    ['Telefono:', checkout.phone],
    ['Email:', checkout.email],
    ['Direccion:', `${checkout.street}, ${checkout.city}`],
    ['Estado:', checkout.state],
    ['Codigo Postal:', checkout.postalCode],
  ];

  customerInfo.forEach(([label, value]) => {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...darkColor);
    doc.text(label, 24, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...grayColor);
    doc.text(value || 'N/A', 65, y);
    y += 7;
  });

  if (checkout.notes) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...darkColor);
    doc.text('Notas:', 24, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...grayColor);
    doc.text(checkout.notes, 65, y);
    y += 7;
  }

  y += 8;

  // Products table
  doc.setFillColor(...primaryColor);
  doc.rect(14, y - 6, 4, 12, 'F');

  doc.setTextColor(...darkColor);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('PRODUCTOS', 24, y);
  y += 8;

  const tableData = items.map(item => {
    const unitPrice = item.product.price;
    const itemSubtotal = unitPrice * item.quantity;
    const itemTax = itemSubtotal * item.product.taxRate;
    const itemTotal = itemSubtotal + itemTax;
    return [
      item.product.name,
      item.quantity.toString(),
      `$${unitPrice.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`,
      `${(item.product.taxRate * 100).toFixed(0)}%`,
      `$${itemTax.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`,
      `$${itemTotal.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`,
    ];
  });

  autoTable(doc, {
    startY: y,
    head: [['Producto', 'Cant.', 'Precio Unit.', 'IVA', 'Impuesto', 'Total']],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: primaryColor,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
      halign: 'center',
    },
    bodyStyles: {
      fontSize: 9,
      textColor: darkColor,
    },
    columnStyles: {
      0: { cellWidth: 55 },
      1: { halign: 'center', cellWidth: 18 },
      2: { halign: 'right', cellWidth: 28 },
      3: { halign: 'center', cellWidth: 18 },
      4: { halign: 'right', cellWidth: 28 },
      5: { halign: 'right', cellWidth: 30 },
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    margin: { left: 14, right: 14 },
  });

  // Totals section
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const finalY = (doc as any).lastAutoTable.finalY + 10;

  // Totals box
  const boxWidth = 80;
  const boxX = pageWidth - 14 - boxWidth;

  doc.setFillColor(...lightBg);
  doc.roundedRect(boxX, finalY, boxWidth, 38, 3, 3, 'F');

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...grayColor);
  doc.text('Subtotal:', boxX + 5, finalY + 10);
  doc.text(`$${subtotal.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`, boxX + boxWidth - 5, finalY + 10, { align: 'right' });

  doc.text('IVA (16%):', boxX + 5, finalY + 19);
  doc.text(`$${tax.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`, boxX + boxWidth - 5, finalY + 19, { align: 'right' });

  // Divider line
  doc.setDrawColor(...primaryColor);
  doc.setLineWidth(0.5);
  doc.line(boxX + 5, finalY + 23, boxX + boxWidth - 5, finalY + 23);

  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...primaryColor);
  doc.text('TOTAL:', boxX + 5, finalY + 33);
  doc.text(`$${total.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`, boxX + boxWidth - 5, finalY + 33, { align: 'right' });

  // Footer notice
  const footerY = finalY + 55;
  doc.setFillColor(...lightBg);
  doc.roundedRect(14, footerY, pageWidth - 28, 20, 3, 3, 'F');

  doc.setFontSize(9);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(...grayColor);
  doc.text(
    'Este es un recibo de prueba generado automaticamente. No representa una transaccion real.',
    pageWidth / 2,
    footerY + 8,
    { align: 'center' }
  );
  doc.text(
    'Mi Tienda FLT - Todos los derechos reservados ' + new Date().getFullYear(),
    pageWidth / 2,
    footerY + 15,
    { align: 'center' }
  );

  // Open in new tab
  const pdfBlob = doc.output('blob');
  const pdfUrl = URL.createObjectURL(pdfBlob);
  window.open(pdfUrl, '_blank');
}
