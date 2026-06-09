const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

/**
 * Generate a PDF invoice for a bill.
 * @param {object} bill - The Mongoose Bill document (populated with student details).
 * @returns {Promise<string>} File path relative to public directory.
 */
const generateInvoicePdf = (bill) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      
      const invoicesDir = path.join(__dirname, '..', '..', 'public', 'invoices');
      if (!fs.existsSync(invoicesDir)) {
        fs.mkdirSync(invoicesDir, { recursive: true });
      }

      const filename = `invoice_${bill._id}.pdf`;
      const filePath = path.join(invoicesDir, filename);
      const writeStream = fs.createWriteStream(filePath);

      doc.pipe(writeStream);

      // --- Brand Header ---
      doc.fillColor('#059669') // Emerald Green
         .fontSize(22)
         .text('ServeU', { align: 'left' });
      
      doc.fillColor('#6b7280') // Gray text
         .fontSize(9)
         .text('AI-Powered Mess Management & Waste Reduction', { align: 'left' })
         .moveDown(2);

      doc.strokeColor('#e5e7eb')
         .lineWidth(1)
         .moveTo(50, 95)
         .lineTo(550, 95)
         .stroke();

      // --- Invoice Details ---
      doc.moveDown(1.5);
      doc.fillColor('#111827')
         .fontSize(16)
         .text('INVOICE', { bold: true })
         .moveDown(0.5);

      const billDate = new Date(bill.createdAt).toLocaleDateString();
      const dueDate = new Date(bill.endDate).toLocaleDateString();
      
      const student = bill.studentId;
      
      doc.fontSize(10).fillColor('#374151');
      
      // Grid positioning
      doc.text(`Invoice ID: INV-${bill._id.toString().substring(0, 8).toUpperCase()}`, 50, 140);
      doc.text(`Billing Period: ${bill.billingPeriod}`, 50, 155);
      doc.text(`Date of Issue: ${billDate}`, 50, 170);

      doc.text(`Student Name: ${student.name}`, 300, 140);
      doc.text(`Roll No: ${student.studentDetails?.rollNo || 'N/A'}`, 300, 155);
      doc.text(`Room/Hostel: ${student.studentDetails?.roomNo || 'N/A'}, ${student.studentDetails?.hostelName || 'N/A'}`, 300, 170);

      doc.moveDown(3);

      // --- Table Headers ---
      const tableTop = 210;
      doc.fillColor('#059669')
         .fontSize(10)
         .text('Description', 50, tableTop, { bold: true })
         .text('Qty / Days', 250, tableTop, { align: 'right', bold: true })
         .text('Unit Rate', 380, tableTop, { align: 'right', bold: true })
         .text('Amount', 480, tableTop, { align: 'right', bold: true });

      doc.strokeColor('#059669')
         .lineWidth(1.5)
         .moveTo(50, tableTop + 15)
         .lineTo(550, tableTop + 15)
         .stroke();

      // --- Table Body ---
      let y = tableTop + 25;
      
      // Base mess fee
      doc.fillColor('#374151')
         .text(`Mess Charges (${bill.totalDays} Total Days - ${bill.totalDays - bill.consumedDays} Leaves)`, 50, y)
         .text(`${bill.consumedDays} days`, 250, y, { align: 'right' })
         .text(`INR ${bill.dailyRate.toFixed(2)}`, 380, y, { align: 'right' })
         .text(`INR ${bill.baseAmount.toFixed(2)}`, 480, y, { align: 'right' });

      // Late fee (if applicable)
      if (bill.lateFee > 0) {
        y += 20;
        doc.text('Late Payment Penalty Fee', 50, y)
           .text('1', 250, y, { align: 'right' })
           .text(`INR ${bill.lateFee.toFixed(2)}`, 380, y, { align: 'right' })
           .text(`INR ${bill.lateFee.toFixed(2)}`, 480, y, { align: 'right' });
      }

      doc.strokeColor('#e5e7eb')
         .lineWidth(1)
         .moveTo(50, y + 15)
         .lineTo(550, y + 15)
         .stroke();

      // --- Summary ---
      y += 25;
      doc.fontSize(12).fillColor('#111827')
         .text('Total Amount Due:', 300, y, { bold: true })
         .text(`INR ${bill.totalAmount.toFixed(2)}`, 480, y, { align: 'right', bold: true });

      y += 20;
      const statusColor = bill.status === 'paid' ? '#059669' : bill.status === 'overdue' ? '#dc2626' : '#d97706';
      doc.fontSize(10).fillColor('#374151')
         .text('Payment Status:', 300, y)
         .fillColor(statusColor)
         .text(bill.status.toUpperCase(), 480, y, { align: 'right', bold: true });

      // If paid, show payment details
      if (bill.status === 'paid' && bill.paymentDetails?.paymentId) {
        y += 15;
        doc.fontSize(8).fillColor('#6b7280')
           .text(`Paid via Razorpay Ref: ${bill.paymentDetails.paymentId}`, 300, y, { align: 'right' });
      }

      // --- Footer ---
      doc.fontSize(8)
         .fillColor('#9ca3af')
         .text('Thank you for using ServeU. This is a computer-generated invoice and does not require a physical signature.', 50, 700, { align: 'center', width: 500 });

      doc.end();

      writeStream.on('finish', () => {
        resolve(`/public/invoices/${filename}`);
      });

      writeStream.on('error', (err) => {
        reject(err);
      });
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = { generateInvoicePdf };
