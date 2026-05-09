import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { format } from 'date-fns';
import { formatCurrency } from './finance';

export const generateContractPDF = (contract: any, customer: any, collateral: any) => {
  const doc = new jsPDF();
  
  // Add font support for Vietnamese if possible, but standard fonts might struggle.
  // We'll use standard fonts and hope for the best, or suggest the user to use a specific font.
  // For now, let's use standard Helvetica.
  
  doc.setFontSize(20);
  doc.text('HỢP ĐỒNG CẦM ĐỒ', 105, 20, { align: 'center' });
  
  doc.setFontSize(12);
  doc.text(`Số hợp đồng: ${contract.id.slice(0, 8).toUpperCase()}`, 20, 35);
  doc.text(`Ngày lập: ${format(new Date(contract.created_at), 'dd/MM/yyyy')}`, 20, 42);
  
  doc.setFont('helvetica', 'bold');
  doc.text('BÊN NHẬN CẦM (TIỆM CẦM ĐỒ):', 20, 55);
  doc.setFont('helvetica', 'normal');
  doc.text('Địa chỉ: ................................................................................', 20, 62);
  doc.text('Điện thoại: .............................................................................', 20, 69);
  
  doc.setFont('helvetica', 'bold');
  doc.text('BÊN CẦM (KHÁCH HÀNG):', 20, 82);
  doc.setFont('helvetica', 'normal');
  doc.text(`Họ tên: ${customer.name}`, 20, 89);
  doc.text(`Số CCCD: ${customer.cccd || '....................'}`, 20, 96);
  doc.text(`Điện thoại: ${customer.phone || '....................'}`, 20, 103);
  
  doc.setFont('helvetica', 'bold');
  doc.text('NỘI DUNG THỎA THUẬN:', 20, 116);
  doc.setFont('helvetica', 'normal');
  doc.text(`Tài sản cầm cố: ${collateral.name} (${collateral.brand} ${collateral.model})`, 20, 123);
  doc.text(`Số tiền cầm: ${formatCurrency(contract.principal_amount)}`, 20, 130);
  doc.text(`Lãi suất: ${contract.interest_rate}% / ${contract.interest_type === 'daily' ? 'ngày' : 'tháng'}`, 20, 137);
  doc.text(`Ngày bắt đầu: ${format(new Date(contract.start_date), 'dd/MM/yyyy')}`, 20, 144);
  doc.text(`Ngày hết hạn: ${format(new Date(contract.due_date), 'dd/MM/yyyy')}`, 20, 151);
  
  doc.text('ĐIỀU KHOẢN:', 20, 164);
  const terms = [
    '1. Bên cầm cam kết tài sản thuộc quyền sở hữu hợp pháp.',
    '2. Quá hạn 03 ngày không đóng lãi hoặc chuộc đồ, tiệm có quyền thanh lý.',
    '3. Tiệm có trách nhiệm bảo quản tài sản của khách hàng.',
  ];
  terms.forEach((term, index) => {
    doc.text(term, 25, 171 + (index * 7));
  });
  
  doc.text('ĐẠI DIỆN TIỆM', 50, 210, { align: 'center' });
  doc.text('(Ký và ghi rõ họ tên)', 50, 217, { align: 'center' });
  
  doc.text('NGƯỜI CẦM ĐỒ', 150, 210, { align: 'center' });
  doc.text('(Ký và ghi rõ họ tên)', 150, 217, { align: 'center' });
  
  doc.save(`HopDong_${customer.name}_${format(new Date(), 'yyyyMMdd')}.pdf`);
};
