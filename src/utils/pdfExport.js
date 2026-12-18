import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';

/**
 * Generates and downloads an official Certificate of Vending PDF
 */
export function downloadCertificatePdf(vendor, qrDataUrl) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();

  // Dark luxury official backdrop
  doc.setFillColor(12, 12, 14);
  doc.rect(0, 0, w, h, 'F');

  // Outer gold/orange border
  doc.setDrawColor(255, 106, 26);
  doc.setLineWidth(3);
  doc.roundedRect(24, 24, w - 48, h - 48, 18, 18, 'S');

  doc.setDrawColor(255, 255, 255);
  doc.setLineWidth(0.5);
  doc.roundedRect(34, 34, w - 68, h - 68, 12, 12, 'S');

  // Header badge
  doc.setFillColor(255, 106, 26);
  doc.roundedRect(60, 56, 210, 26, 13, 13, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('TOWN VENDING COMMITTEE • URBAN LOCAL BODY', 165, 73, { align: 'center' });

  doc.setFontSize(28);
  doc.setTextColor(255, 255, 255);
  doc.text('CERTIFICATE OF VENDING', 60, 122);

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(190, 190, 200);
  doc.text(
    'Issued under the Street Vendors (Protection of Livelihood and Regulation of Street Vending) Act, 2014',
    60,
    144
  );

  // Divider
  doc.setDrawColor(255, 106, 26);
  doc.setLineWidth(1.5);
  doc.line(60, 162, w - 60, 162);

  // Main details card
  doc.setFillColor(24, 24, 28);
  doc.roundedRect(60, 184, w - 310, 280, 14, 14, 'F');

  const rows = [
    ['Certificate Number', vendor.certificate_no || 'COV-PENDING'],
    ['Digital Vendor ID', vendor.vendor_uid],
    ['Vendor Full Name', vendor.full_name],
    ['Vending Type', `${String(vendor.vending_type || '').toUpperCase()} VENDOR`],
    ['Goods Category', vendor.goods_category],
    ['Designated Area & Location', `${vendor.area} — ${vendor.vending_location}`],
    ['Vending Zone', vendor.zone_name || `${vendor.area} Municipal Zone`],
    [
      'Validity Period',
      vendor.valid_from && vendor.valid_until
        ? `${new Date(vendor.valid_from).toLocaleDateString('en-IN')} to ${new Date(vendor.valid_until).toLocaleDateString('en-IN')}`
        : '2 Years from Approval',
    ],
  ];

  let y = 216;
  rows.forEach(([label, val]) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(255, 138, 61);
    doc.text(label.toUpperCase(), 82, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    doc.setTextColor(255, 255, 255);
    doc.text(String(val || '—'), 250, y, { maxWidth: 270 });
    y += 31;
  });

  // QR Box on Right
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(w - 225, 184, 165, 210, 14, 14, 'F');
  if (qrDataUrl) {
    doc.addImage(qrDataUrl, 'PNG', w - 210, 196, 135, 135);
  }
  doc.setTextColor(15, 15, 18);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('SCAN TO VERIFY', w - 142.5, 348, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(vendor.vendor_uid, w - 142.5, 365, { align: 'center' });

  // Verified stamp
  doc.setFillColor(61, 220, 151);
  doc.roundedRect(w - 225, 412, 165, 52, 12, 12, 'F');
  doc.setTextColor(10, 20, 14);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('OFFICIALLY VERIFIED', w - 142.5, 437, { align: 'center' });
  doc.setFontSize(8);
  doc.text('PROTECTED UNDER SEC 3(3)', w - 142.5, 452, { align: 'center' });

  // Footer signatures
  doc.setTextColor(170, 170, 180);
  doc.setFontSize(9);
  doc.text('Digitally Signed: Town Vending Committee (TVC) Commissioner', 60, h - 62);
  doc.text(`Generated on ${new Date().toLocaleDateString('en-IN')}`, w - 60, h - 62, { align: 'right' });

  doc.save(`Certificate-of-Vending-${vendor.vendor_uid}.pdf`);
}

/**
 * Generates and downloads a Digital Vendor ID Card PDF
 */
export function downloadIdCardPdf(vendor, qrDataUrl) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: [360, 225] });

  // Card Background
  doc.setFillColor(12, 12, 15);
  doc.rect(0, 0, 360, 225, 'F');

  // Accent header strip
  doc.setFillColor(255, 106, 26);
  doc.rect(0, 0, 360, 42, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('DIGITAL STREET VENDOR ID', 18, 22);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text('MUNICIPAL TOWN VENDING COMMITTEE', 18, 34);

  // Status pill
  const isApproved = vendor.status === 'approved';
  doc.setFillColor(isApproved ? 61 : 255, isApproved ? 220 : 193, isApproved ? 151 : 69);
  doc.roundedRect(268, 11, 78, 20, 10, 10, 'F');
  doc.setTextColor(10, 10, 12);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text(String(vendor.status).toUpperCase(), 307, 24, { align: 'center' });

  // Details
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(vendor.full_name, 18, 70);

  doc.setTextColor(255, 138, 61);
  doc.setFontSize(10);
  doc.text(vendor.vendor_uid, 18, 86);

  doc.setTextColor(210, 210, 220);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Type: ${vendor.vending_type?.toUpperCase()}`, 18, 110);
  doc.text(`Category: ${vendor.goods_category}`, 18, 126);
  doc.text(`Area: ${vendor.area}`, 18, 142);
  doc.text(`Location: ${vendor.vending_location}`, 18, 158, { maxWidth: 210 });
  doc.text(
    `Valid Until: ${vendor.valid_until ? new Date(vendor.valid_until).toLocaleDateString('en-IN') : 'Pending Approval'}`,
    18,
    194
  );

  // QR block
  if (qrDataUrl) {
    doc.setFillColor(255, 255, 255);
    doc.roundedRect(248, 64, 96, 114, 10, 10, 'F');
    doc.addImage(qrDataUrl, 'PNG', 256, 72, 80, 80);
    doc.setTextColor(15, 15, 18);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.text('SCAN TO VERIFY', 296, 166, { align: 'center' });
  }

  doc.save(`Vendor-ID-${vendor.vendor_uid}.pdf`);
}

/**
 * Generates and downloads a crisp PNG of the Digital Vendor ID Card via HTML5 Canvas
 */
export async function downloadIdCardPng(vendor, qrDataUrl) {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 560;
  const ctx = canvas.getContext('2d');

  // Obsidian gradient background
  const grad = ctx.createLinearGradient(0, 0, 960, 560);
  grad.addColorStop(0, '#121216');
  grad.addColorStop(1, '#221209');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 960, 560);

  // Orange header bar
  const barGrad = ctx.createLinearGradient(0, 0, 960, 0);
  barGrad.addColorStop(0, '#FF6A1A');
  barGrad.addColorStop(1, '#E84A00');
  ctx.fillStyle = barGrad;
  ctx.fillRect(0, 0, 960, 104);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 30px Inter, sans-serif';
  ctx.fillText('DIGITAL STREET VENDOR ID CARD', 44, 52);
  ctx.font = '18px Inter, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.fillText('STREET VENDOR DIGITAL REGISTRY & SUPPORT PORTAL', 44, 82);

  // Vendor details
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 38px Inter, sans-serif';
  ctx.fillText(vendor.full_name, 44, 185);

  ctx.fillStyle = '#FF8A3D';
  ctx.font = 'bold 24px monospace';
  ctx.fillText(vendor.vendor_uid, 44, 224);

  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  ctx.font = '22px Inter, sans-serif';
  ctx.fillText(`Type: ${String(vendor.vending_type).toUpperCase()} VENDOR`, 44, 285);
  ctx.fillText(`Goods: ${vendor.goods_category}`, 44, 325);
  ctx.fillText(`Area: ${vendor.area}`, 44, 365);
  ctx.fillText(`Location: ${vendor.vending_location}`, 44, 405);
  ctx.fillStyle = vendor.status === 'approved' ? '#3DDC97' : '#FFC145';
  ctx.font = 'bold 22px Inter, sans-serif';
  ctx.fillText(`STATUS: ${String(vendor.status).toUpperCase()}`, 44, 470);

  if (qrDataUrl) {
    const img = new Image();
    img.src = qrDataUrl;
    await new Promise((resolve) => {
      img.onload = resolve;
      img.onerror = resolve;
    });
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(650, 146, 260, 310, 24);
    ctx.fill();
    ctx.drawImage(img, 670, 166, 220, 220);
    ctx.fillStyle = '#0A0A0A';
    ctx.font = 'bold 18px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SCAN TO VERIFY', 780, 424);
  }

  const link = document.createElement('a');
  link.download = `Vendor-ID-${vendor.vendor_uid}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

/**
 * Exports vendor database rows to Excel (.xlsx)
 */
export function exportVendorsToExcel(rows) {
  const formatted = rows.map((v) => ({
    'Vendor UID': v.vendor_uid,
    'Certificate No': v.certificate_no || 'Pending',
    'Full Name': v.full_name,
    Phone: v.phone,
    Age: v.age,
    Gender: v.gender,
    'Vending Type': v.vending_type,
    Category: v.goods_category,
    Area: v.area,
    Location: v.vending_location,
    'Years Vending': v.years_of_vending,
    Status: v.status,
    'UPI ID': v.upi_id || '',
    'Submitted At': v.submitted_at ? new Date(v.submitted_at).toLocaleDateString('en-IN') : '',
  }));

  const worksheet = XLSX.utils.json_to_sheet(formatted);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Vendors');
  XLSX.writeFile(workbook, `Street-Vendors-Registry-${new Date().toISOString().slice(0, 10)}.xlsx`);
}

/**
 * Exports vendor database rows to PDF summary report
 */
export function exportVendorsToPdf(rows) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  doc.setFillColor(12, 12, 15);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), doc.internal.pageSize.getHeight(), 'F');

  doc.setTextColor(255, 106, 26);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('STREET VENDOR DIGITAL REGISTRY — OFFICIAL REPORT', 40, 46);

  doc.setTextColor(200, 200, 210);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Total Records: ${rows.length}   |   Generated: ${new Date().toLocaleString('en-IN')}`, 40, 66);

  let y = 96;
  doc.setFillColor(255, 106, 26);
  doc.rect(40, y - 14, 760, 22, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('VENDOR ID', 48, y);
  doc.text('NAME', 148, y);
  doc.text('AREA', 288, y);
  doc.text('CATEGORY', 398, y);
  doc.text('TYPE', 540, y);
  doc.text('STATUS', 625, y);
  doc.text('PHONE', 710, y);

  y += 22;
  doc.setFont('helvetica', 'normal');
  rows.slice(0, 35).forEach((v, idx) => {
    if (y > 545) {
      doc.addPage();
      doc.setFillColor(12, 12, 15);
      doc.rect(0, 0, doc.internal.pageSize.getWidth(), doc.internal.pageSize.getHeight(), 'F');
      y = 48;
    }
    if (idx % 2 === 0) {
      doc.setFillColor(24, 24, 28);
      doc.rect(40, y - 13, 760, 20, 'F');
    }
    doc.setTextColor(240, 240, 245);
    doc.text(String(v.vendor_uid || ''), 48, y);
    doc.text(String(v.full_name || '').slice(0, 22), 148, y);
    doc.text(String(v.area || '').slice(0, 16), 288, y);
    doc.text(String(v.goods_category || '').slice(0, 22), 398, y);
    doc.text(String(v.vending_type || ''), 540, y);
    doc.text(String(v.status || '').toUpperCase(), 625, y);
    doc.text(String(v.phone || ''), 710, y);
    y += 20;
  });

  doc.save(`Vendor-Registry-Report-${new Date().toISOString().slice(0, 10)}.pdf`);
}
