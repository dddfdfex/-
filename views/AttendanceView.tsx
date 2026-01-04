
import React, { useState, useRef, useEffect } from 'react';
import { Scan, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Member, Attendance, User as UserType } from '../types';
import { generateId } from '../utils/storage';

interface AttendanceViewProps {
  members: Member[];
  onAddAttendance: (attendance: Attendance) => void;
  attendanceHistory: Attendance[];
  currentUser: UserType;
}

const AttendanceView: React.FC<AttendanceViewProps> = ({ members, onAddAttendance, attendanceHistory, currentUser }) => {
  const [barcode, setBarcode] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!barcode.trim()) return;

    const member = members.find(m => m.barcode === barcode);
    if (member) {
      if (member.status === 'inactive') {
        setMessage({ type: 'error', text: `عذراً، عضوية ${member.fullName} منتهية الصلاحية!` });
      } else {
        const newAttendance: Attendance = {
          id: generateId(),
          memberId: member.id,
          memberName: member.fullName,
          timestamp: new Date().toISOString(),
          receptionistName: currentUser.name,
          receptionistCode: currentUser.code || 'ADMIN'
        };
        onAddAttendance(newAttendance);
        setMessage({ type: 'success', text: `تم تسجيل حضور ${member.fullName} بنجاح` });
      }
    } else {
      setMessage({ type: 'error', text: 'رقم الباركود غير صحيح أو المشترك غير موجود' });
    }

    setBarcode('');
    setTimeout(() => setMessage(null), 5000);
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-8 animate-in fade-in duration-500">
      <div className="bg-stone-900 border border-stone-800 p-16 rounded-[4rem] text-center shadow-[0_0_80px_rgba(0,0,0,0.4)] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-full h-1 bg-gradient-to-r from-transparent via-yellow-500 to-transparent animate-pulse shadow-[0_0_15px_rgba(234,179,8,0.5)]"></div>

        <div className="w-28 h-28 bg-stone-950 rounded-[2.5rem] flex items-center justify-center mx-auto mb-10 border border-stone-800 text-yellow-500 shadow-2xl group">
          <Scan size={56} className="animate-pulse group-hover:scale-110 transition-transform" />
        </div>

        <h2 className="text-4xl font-black text-white mb-4 italic uppercase tracking-tighter">تسجيل <span className="text-yellow-500">حضور الأبطال</span></h2>
        <p className="text-stone-500 text-lg mb-12 max-w-md mx-auto font-bold">الموظف الحالي: {currentUser.name}</p>

        <form onSubmit={handleSubmit} className="relative max-w-md mx-auto">
          <input
            ref={inputRef}
            type="text"
            value={barcode}
            onChange={(e) => setBarcode(e.target.value)}
            placeholder="أدخل الكود هنا..."
            className="w-full bg-stone-950 border-2 border-stone-800 rounded-[2rem] py-8 px-10 text-4xl font-black text-white text-center focus:border-yellow-500 focus:outline-none transition-all placeholder:text-stone-800 shadow-inner italic tracking-widest"
            autoFocus
          />
        </form>

        {message && (
          <div className={`mt-12 p-8 rounded-3xl flex items-center justify-center gap-6 animate-bounce shadow-2xl ${
            message.type === 'success' ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'
          }`}>
            <span className="text-2xl font-black italic uppercase tracking-tight">{message.text}</span>
          </div>
        )}
      </div>

      <div className="bg-stone-900/50 backdrop-blur-md border border-stone-800 rounded-[3rem] overflow-hidden shadow-2xl">
        <div className="p-8 border-b border-stone-800 flex justify-between items-center bg-black/10">
          <h3 className="text-xl font-bold text-white italic">سجل الحضور <span className="text-yellow-500">اليومي</span></h3>
          <span className="text-xs text-stone-500 font-black uppercase tracking-[0.2em] bg-stone-800 px-4 py-2 rounded-full">{attendanceHistory.length} بطل</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="bg-stone-900">
              <tr>
                <th className="px-10 py-5 text-xs font-black text-stone-600 uppercase tracking-widest text-right">الاسم</th>
                <th className="px-10 py-5 text-xs font-black text-stone-600 uppercase tracking-widest text-center">الموظف المسئول</th>
                <th className="px-10 py-5 text-xs font-black text-stone-600 uppercase tracking-widest text-left">التوقيت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-800">
              {attendanceHistory.slice().reverse().map((entry) => (
                <tr key={entry.id} className="hover:bg-stone-800/40 transition-all group text-right">
                  <td className="px-10 py-6 font-black text-white italic text-lg uppercase group-hover:text-yellow-500">{entry.memberName}</td>
                  <td className="px-10 py-6 text-stone-500 text-center font-bold">
                    {entry.receptionistName} <span className="text-[10px] bg-stone-800 px-2 py-1 rounded text-stone-400">#{entry.receptionistCode}</span>
                  </td>
                  <td className="px-10 py-6 text-yellow-500 font-black text-left italic tracking-widest">{new Date(entry.timestamp).toLocaleTimeString('ar-EG')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AttendanceView;
