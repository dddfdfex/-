
import React from 'react';
import { 
  Printer, 
  ShoppingCart, 
  Package, 
  Clock, 
  RotateCcw, 
  Users, 
  Activity, 
  AlertTriangle,
  UserCheck,
  TrendingUp,
  Receipt,
  UserSquare2,
  History
} from 'lucide-react';
import { Member, Attendance, Sale, Product, Coach, Package as PackageType, ShiftLog } from '../types';
import { formatCurrency, formatTime } from '../utils/storage';

interface ReportsViewProps {
  members: Member[];
  attendance: Attendance[];
  sales: Sale[];
  products: Product[];
  coaches: Coach[];
  packages: PackageType[];
  shifts: ShiftLog[];
}

const ReportSection = ({ title, icon: Icon, children, id, summary, colorClass = "bg-yellow-500" }: any) => (
  <div id={id} className="bg-stone-900 border border-stone-800 rounded-[2.5rem] overflow-hidden mb-10 shadow-2xl relative group print:border-stone-300 print:bg-white print:shadow-none">
    <div className={`absolute top-0 right-0 w-full h-1.5 ${colorClass} shadow-[0_0_15px_rgba(0,0,0,0.4)]`}></div>
    
    <div className="p-8 border-b border-stone-800 flex justify-between items-center bg-stone-900/80 backdrop-blur-md print:border-black">
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 ${colorClass} rounded-2xl flex items-center justify-center text-stone-950 shadow-lg group-hover:rotate-12 transition-transform duration-500`}>
          <Icon size={24} />
        </div>
        <div className="text-right">
          <h3 className="text-2xl font-black text-white italic tracking-tighter print:text-black">{title}</h3>
          <p className="text-stone-500 text-xs font-bold uppercase tracking-widest mt-0.5">{summary}</p>
        </div>
      </div>
      <button 
        onClick={() => {
          const content = document.getElementById(id);
          if (content) {
            const printWindow = window.open('', '_blank');
            printWindow?.document.write(`
              <html>
                <head>
                  <title>تقرير Alzoz Fit - ${title}</title>
                  <style>
                    @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap');
                    body { font-family: 'Cairo', sans-serif; direction: rtl; padding: 40px; background: #fff; }
                    .header { text-align: center; margin-bottom: 30px; border-bottom: 5px solid #000; padding-bottom: 20px; }
                    .header h1 { margin: 0; color: #000; font-weight: 900; font-size: 32px; }
                    table { width: 100%; border-collapse: collapse; margin-top: 20px; border: 2px solid #000; }
                    th { background-color: #000 !important; color: #fff !important; padding: 15px; text-align: right; border: 1px solid #000; }
                    td { border: 1px solid #eee; padding: 12px; text-align: right; font-weight: bold; }
                    .footer { margin-top: 50px; text-align: center; border-top: 2px solid #eee; padding-top: 20px; color: #aaa; font-size: 12px; }
                  </style>
                </head>
                <body>
                  <div class="header">
                    <h1>ALZOZ FIT SYSTEM</h1>
                    <h2>${title}</h2>
                    <p>تاريخ الاستخراج: ${new Date().toLocaleString('ar-EG')}</p>
                  </div>
                  ${content.querySelector('.table-container')?.innerHTML || content.innerHTML}
                  <div class="footer">Powered by Alzoz OS | النظام الذكي لإدارة الصالات الرياضية</div>
                </body>
              </html>
            `);
            printWindow?.document.close();
            setTimeout(() => { printWindow?.print(); printWindow?.close(); }, 500);
          }
        }}
        className="bg-stone-800 hover:bg-yellow-500 text-stone-400 hover:text-stone-950 p-3 rounded-xl transition-all no-print flex items-center gap-2 font-black italic border border-stone-700"
      >
        <Printer size={20} />
        <span className="text-sm">طباعة التقرير</span>
      </button>
    </div>
    <div className="p-8 table-container" dir="rtl">
      {children}
    </div>
  </div>
);

const ReportsView: React.FC<ReportsViewProps> = ({ members, attendance, sales, products, coaches, packages, shifts }) => {
  const today = new Date().toISOString().split('T')[0];
  const todaySales = sales.filter(s => s.status === 'completed' && s.timestamp.startsWith(today));
  const todayRevenue = todaySales.reduce((acc, s) => acc + s.totalPrice, 0);
  const todayAttendance = attendance.filter(a => a.timestamp.startsWith(today));

  return (
    <div className="flex flex-col gap-6 pb-20 animate-in fade-in duration-700">
      <div className="flex flex-col gap-2 mb-4 text-right">
        <h2 className="text-5xl font-black text-white italic uppercase tracking-tighter">مركز <span className="text-yellow-500">التقارير الذكي</span></h2>
        <p className="text-stone-500 text-lg font-bold italic">تحليل بيانات Alzoz Fit لحظة بلحظة</p>
      </div>

      <ReportSection title="سجل ورديات الموظفين" summary="مراقبة مواعيد حضور وانصراف فريق العمل" icon={History} id="shift-report" colorClass="bg-stone-600">
        <div className="overflow-x-auto rounded-3xl border border-stone-800">
          <table className="w-full text-right">
            <thead>
              <tr className="bg-stone-800 text-white">
                <th className="py-5 px-8 font-black">الموظف</th>
                <th className="py-5 px-8 font-black text-center">بداية الوردية</th>
                <th className="py-5 px-8 font-black text-center">نهاية الوردية</th>
                <th className="py-5 px-8 font-black text-left">التاريخ</th>
              </tr>
            </thead>
            <tbody>
              {shifts.slice().reverse().map((shift, idx) => (
                <tr key={shift.id} className={`${idx % 2 === 0 ? 'bg-stone-900/40' : 'bg-stone-800/20'}`}>
                  <td className="py-5 px-8 font-black text-white italic">{shift.userName} <span className="text-xs text-stone-600">#{shift.userCode}</span></td>
                  <td className="py-5 px-8 text-yellow-500 font-black text-center italic">{formatTime(shift.startTime)}</td>
                  <td className="py-5 px-8 text-stone-400 font-black text-center italic">{shift.endTime ? formatTime(shift.endTime) : 'قيد العمل...'}</td>
                  <td className="py-5 px-8 text-stone-500 font-bold text-left">{shift.date}</td>
                </tr>
              ))}
              {shifts.length === 0 && (
                <tr><td colSpan={4} className="py-12 text-center text-stone-600 font-bold italic">لا يوجد سجل ورديات حتى الآن</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </ReportSection>

      <ReportSection title="تقرير المبيعات اليومية" summary="كشف كامل بحركة المبيعات وصافي الدخل لليوم" icon={Receipt} id="sales-report" colorClass="bg-green-600">
        <div className="mb-8 grid grid-cols-1 md:grid-cols-3 gap-4 no-print">
          <div className="bg-stone-950 p-6 rounded-3xl border border-stone-800 flex flex-col items-center">
             <span className="text-stone-500 text-xs font-black uppercase mb-1">إجمالي دخل اليوم</span>
             <span className="text-3xl font-black text-green-500 italic">{formatCurrency(todayRevenue)}</span>
          </div>
          <div className="bg-stone-950 p-6 rounded-3xl border border-stone-800 flex flex-col items-center">
             <span className="text-stone-500 text-xs font-black uppercase mb-1">عدد الفواتير</span>
             <span className="text-3xl font-black text-white italic">{[...new Set(todaySales.map(s => s.serialNumber))].length}</span>
          </div>
          <div className="bg-stone-950 p-6 rounded-3xl border border-stone-800 flex flex-col items-center">
             <span className="text-stone-500 text-xs font-black uppercase mb-1">أصناف مباعة</span>
             <span className="text-3xl font-black text-yellow-500 italic">{todaySales.reduce((acc, s) => acc + s.quantity, 0)}</span>
          </div>
        </div>
        <div className="overflow-x-auto rounded-3xl border border-stone-800">
          <table className="w-full text-right">
            <thead>
              <tr className="bg-green-600 text-white">
                <th className="py-5 px-8 font-black">رقم الفاتورة</th>
                <th className="py-5 px-8 font-black">العميل</th>
                <th className="py-5 px-8 font-black text-center">الوقت</th>
                <th className="py-5 px-8 font-black text-left">الإجمالي</th>
              </tr>
            </thead>
            <tbody>
              {Array.from(new Set(todaySales.map(s => s.serialNumber))).reverse().map((serial, idx) => {
                const billItems = todaySales.filter(s => s.serialNumber === serial);
                const total = billItems.reduce((acc, s) => acc + s.totalPrice, 0);
                return (
                  <tr key={serial} className={`${idx % 2 === 0 ? 'bg-stone-900/40' : 'bg-stone-800/20'} border-b border-stone-800`}>
                    <td className="py-5 px-8 font-black text-green-500 italic">#{serial}</td>
                    <td className="py-5 px-8 font-bold text-white">{billItems[0]?.customerName}</td>
                    <td className="py-5 px-8 text-stone-500 font-bold text-center">{formatTime(billItems[0]?.timestamp)}</td>
                    <td className="py-5 px-8 text-yellow-500 font-black text-left italic">{formatCurrency(total)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </ReportSection>

      <ReportSection title="تقرير الحضور اليومي" summary="سجل دخول الأبطال اليوم بالدقيقة والثانية" icon={UserCheck} id="attendance-report" colorClass="bg-blue-600">
        <div className="overflow-x-auto rounded-3xl border border-stone-800">
          <table className="w-full text-right">
            <thead>
              <tr className="bg-blue-600 text-white">
                <th className="py-5 px-8 font-black">اسم البطل</th>
                <th className="py-5 px-8 font-black text-center">وقت الدخول</th>
                <th className="py-5 px-8 font-black text-left">الموظف</th>
              </tr>
            </thead>
            <tbody>
              {todayAttendance.slice().reverse().map((entry, idx) => (
                <tr key={entry.id} className={`${idx % 2 === 0 ? 'bg-stone-900/40' : 'bg-stone-800/20'}`}>
                  <td className="py-5 px-8 font-black text-white italic">{entry.memberName}</td>
                  <td className="py-5 px-8 text-blue-500 font-black text-center italic">{formatTime(entry.timestamp)}</td>
                  <td className="py-5 px-8 text-stone-300 font-bold text-left">{entry.receptionistName}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ReportSection>
    </div>
  );
};

export default ReportsView;
