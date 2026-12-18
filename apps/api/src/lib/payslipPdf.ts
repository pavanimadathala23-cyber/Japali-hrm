import PDFDocument from 'pdfkit';

export async function generatePayslipPdfBuffer(params: {
  companyName: string;
  employeeCode: string;
  employeeName: string;
  designation: string;
  year: number;
  month: number;
  grossFixed: number;
  overtimePay: number;
  bonus: number;
  attendanceDeduction: number;
  totalEarnings: number;
  totalDeductions: number;
  netPay: number;
}): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 50, compress: true });
    const chunks: Buffer[] = [];

    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.fontSize(20).fillColor('#9E0B0F').text(`${params.companyName} — Salary Slip`);
    doc.moveDown(0.5);
    doc.fontSize(11).fillColor('#2A1210').text(`Period: ${params.year}-${String(params.month).padStart(2, '0')}`);
    doc.text(`Employee: ${params.employeeName} (${params.employeeCode})`);
    doc.text(`Designation: ${params.designation}`);
    doc.moveDown(1);

    doc.fontSize(12).fillColor('#9E0B0F').text('Earnings');
    doc.fontSize(11).fillColor('#2A1210');
    doc.text(`Fixed Gross (Basic + HRA + Allowances): INR ${params.grossFixed.toFixed(2)}`);
    doc.text(`Overtime Pay: INR ${params.overtimePay.toFixed(2)}`);
    doc.text(`Bonus / Incentives: INR ${params.bonus.toFixed(2)}`);
    doc.text(`Total Earnings: INR ${params.totalEarnings.toFixed(2)}`);
    doc.moveDown(0.8);

    doc.fontSize(12).fillColor('#9E0B0F').text('Deductions');
    doc.fontSize(11).fillColor('#2A1210');
    doc.text(`Attendance / Unpaid Leave Deduction: INR ${params.attendanceDeduction.toFixed(2)}`);
    doc.text(`Total Deductions: INR ${params.totalDeductions.toFixed(2)}`);
    doc.moveDown(1);

    doc.fontSize(14).fillColor('#9E0B0F').text(`Net Pay: INR ${params.netPay.toFixed(2)}`);
    doc.end();
  });
}
