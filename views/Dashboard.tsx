
import React from 'react';
import { Users, CreditCard, TrendingUp, CalendarCheck } from 'lucide-react';
import { Member, Attendance, Sale } from '../types';
import { formatCurrency } from '../utils/storage';

interface DashboardProps {
  members: Member[];
  attendance: Attendance[];
  sales: Sale[];
}

const StatCard = ({ icon: Icon, title, value, subtext, color }: any) => (
  <div className="bg-stone-900/50 backdrop-blur-md border border-stone-800 p-6 rounded-3xl hover:border-stone-700 transition-all group overflow-hidden relative">
    <div className={`absolute top-0 left-0 w-2 h-full ${color}`}></div>
    <div className="flex justify-between items-start mb-4">
      <div className={`p-4 rounded-2xl ${color.replace('bg-', 'bg-')}/10 ${color.replace('bg-', 'text-')}`}>
        <Icon size={28} />
      </div>
      <div className="flex flex-col items-end">
        <span className="text-stone-500 text-sm font-bold uppercase tracking-wider">{title}</span>
        <h3 className="text-3xl font-black text-white mt-1 italic tracking-tighter">{value}</h3>
      </div>
    </div>
    <div className="flex items-center gap-2 text-stone-400 text-sm font-medium">
      <TrendingUp size={14} className="text-green-500" />
      <span>{subtext}</span>
    </div>
  </div>
);

const Dashboard: React.FC<DashboardProps> = ({ members, attendance, sales }) => {
  const activeMembers = members.filter(m => m.status === 'active').length;
  const todayAttendance = attendance.filter(a => {
    const today = new Date().toISOString().split('T')[0];
    return a.timestamp.startsWith(today);
  }).length;
  
  const totalSalesValue = sales.reduce((acc, sale) => acc + sale.totalPrice, 0);

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-700">
      <div className="flex flex-col gap-2">
        <h2 className="text-4xl font-black text-white italic uppercase tracking-tighter">الإحصائيات <span className="text-yellow-500">الرئيسية</span></h2>
        <p className="text-stone-500 text-lg">نظرة عامة على نشاط الصالة الرياضية اليوم</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          icon={Users} 
          title="إجمالي المشتركين" 
          value={members.length} 
          subtext={`${activeMembers} مشترك نشط حالياً`}
          color="bg-blue-600" 
        />
        <StatCard 
          icon={CalendarCheck} 
          title="حضور اليوم" 
          value={todayAttendance} 
          subtext="إجمالي الحركات اليومية"
          color="bg-yellow-500" 
        />
        <StatCard 
          icon={CreditCard} 
          title="إجمالي المبيعات" 
          value={formatCurrency(totalSalesValue)} 
          subtext="منذ بداية تشغيل النظام"
          color="bg-green-600" 
        />
        <StatCard 
          icon={TrendingUp} 
          title="معدل النمو" 
          value="+12%" 
          subtext="مقارنة بالشهر الماضي"
          color="bg-amber-500" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Attendance */}
        <div className="bg-stone-900/50 backdrop-blur-md border border-stone-800 rounded-3xl overflow-hidden shadow-2xl">
          <div className="p-6 border-b border-stone-800 flex justify-between items-center bg-black/10">
            <h3 className="text-xl font-bold text-white italic">آخر حركات <span className="text-yellow-500">الحضور</span></h3>
            <span className="text-xs bg-yellow-500/10 text-yellow-500 px-3 py-1 rounded-full font-black uppercase tracking-widest">Live</span>
          </div>
          <div className="divide-y divide-stone-800">
            {attendance.slice(-5).reverse().map((entry) => (
              <div key={entry.id} className="p-5 flex items-center justify-between hover:bg-stone-800/50 transition-colors group">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-stone-800 rounded-xl flex items-center justify-center text-yellow-500 font-black border border-stone-700 shadow-lg italic">
                    {entry.memberName.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-lg">{entry.memberName}</h4>
                    <p className="text-xs text-stone-500 font-bold">{new Date(entry.timestamp).toLocaleTimeString('ar-EG')}</p>
                  </div>
                </div>
                <div className="text-yellow-500 font-black italic text-sm bg-yellow-500/5 px-3 py-1 rounded-lg">دخل الصالة</div>
              </div>
            ))}
            {attendance.length === 0 && (
              <div className="p-12 text-center text-stone-600 font-bold italic">لا يوجد سجلات حضور حتى الآن</div>
            )}
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-stone-900/50 backdrop-blur-md border border-stone-800 rounded-3xl overflow-hidden shadow-2xl">
          <div className="p-6 border-b border-stone-800 bg-black/10">
            <h3 className="text-xl font-bold text-white italic">أفضل <span className="text-yellow-500">المنتجات</span> مبيعاً</h3>
          </div>
          <div className="p-8 space-y-6">
            {sales.length > 0 ? (
               <div className="space-y-6">
                 {[...new Set(sales.map(s => s.productName))].slice(0, 4).map((name) => {
                   const count = sales.filter(s => s.productName === name).length;
                   return (
                    <div key={name} className="flex flex-col gap-3">
                      <div className="flex justify-between items-center text-sm">
                        <span className="font-black text-stone-200 uppercase">{name}</span>
                        <span className="text-yellow-500 font-black italic">{count} مبيعة</span>
                      </div>
                      <div className="h-2 w-full bg-stone-800 rounded-full overflow-hidden border border-stone-700">
                        <div className="h-full bg-yellow-500 rounded-full shadow-[0_0_10px_rgba(234,179,8,0.5)]" style={{ width: `${Math.min(count * 15, 100)}%` }}></div>
                      </div>
                    </div>
                   );
                 })}
               </div>
            ) : (
              <div className="text-center py-12 text-stone-600 font-bold italic">لا توجد بيانات مبيعات حالياً</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
