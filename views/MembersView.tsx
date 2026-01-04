
import React, { useState, useRef } from 'react';
import { Plus, Search, Filter, UserPlus, Printer, Trash2, Edit3, X, Camera, Upload, Hash } from 'lucide-react';
import { Member, Package, Coach } from '../types';
import { generateId } from '../utils/storage';
import MemberCard from '../components/MemberCard';

interface MembersViewProps {
  members: Member[];
  packages: Package[];
  coaches: Coach[];
  gymName: string;
  onUpdateMembers: (members: Member[]) => void;
}

const MembersView: React.FC<MembersViewProps> = ({ members, packages, coaches, gymName, onUpdateMembers }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState<Partial<Member>>({
    fullName: '',
    phone: '',
    age: 20,
    gender: 'Male',
    barcode: '',
    packageId: packages[0]?.id || '',
    coachId: coaches[0]?.id || '',
    photoUrl: 'https://ui-avatars.com/api/?background=1c1917&color=eab308&size=512&bold=true'
  });

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, photoUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    const pkg = packages.find(p => p.id === formData.packageId);
    const joinDate = new Date();
    const expiryDate = new Date();
    if (pkg) expiryDate.setDate(joinDate.getDate() + pkg.durationInDays);

    // استخدام الكود اليدوي إذا تم إدخاله، وإلا توليد كود عشوائي
    const finalBarcode = formData.barcode?.trim() || Math.floor(10000000 + Math.random() * 90000000).toString();

    const newMember: Member = {
      id: generateId(),
      fullName: formData.fullName || '',
      barcode: finalBarcode,
      phone: formData.phone || '',
      age: formData.age || 20,
      gender: (formData.gender as any) || 'Male',
      packageId: formData.packageId || '',
      coachId: formData.coachId || '',
      photoUrl: formData.photoUrl || '',
      joinDate: joinDate.toISOString(),
      expiryDate: expiryDate.toISOString(),
      status: 'active'
    };

    onUpdateMembers([...members, newMember]);
    setShowAddModal(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      fullName: '',
      phone: '',
      age: 20,
      gender: 'Male',
      barcode: '',
      packageId: packages[0]?.id || '',
      coachId: coaches[0]?.id || '',
      photoUrl: 'https://ui-avatars.com/api/?background=1c1917&color=eab308&size=512&bold=true'
    });
  };

  const deleteMember = (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذا المشترك نهائياً؟')) {
      onUpdateMembers(members.filter(m => m.id !== id));
    }
  };

  const filteredMembers = members.filter(m => 
    m.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    m.barcode.includes(searchTerm) || 
    m.phone.includes(searchTerm)
  );

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-4xl font-black text-white italic uppercase tracking-tighter">إدارة <span className="text-yellow-500">المشتركين</span></h2>
          <p className="text-stone-500 font-bold">قاعدة بيانات النادي: {members.length} عضو</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-yellow-500 hover:bg-yellow-600 text-stone-950 font-black px-8 py-4 rounded-2xl shadow-2xl shadow-yellow-500/20 transition-all flex items-center gap-3 italic uppercase tracking-tighter"
        >
          <UserPlus size={20} />
          إضافة بطل جديد
        </button>
      </div>

      <div className="flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute right-5 top-1/2 -translate-y-1/2 text-stone-600" size={20} />
          <input 
            type="text" 
            placeholder="البحث بالاسم أو رقم الهاتف أو كود العضوية..."
            className="w-full bg-stone-900 border border-stone-800 rounded-2xl py-5 pr-14 pl-6 text-white focus:border-yellow-500 outline-none transition-all shadow-xl"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-stone-900/50 backdrop-blur-md border border-stone-800 rounded-[2.5rem] overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="bg-stone-900/80">
              <tr>
                <th className="px-8 py-5 text-xs font-bold text-stone-500 uppercase tracking-widest text-right">المشترك</th>
                <th className="px-8 py-5 text-xs font-bold text-stone-500 uppercase tracking-widest text-center">كود العضوية</th>
                <th className="px-8 py-5 text-xs font-bold text-stone-500 uppercase tracking-widest text-center">الباقة الحالية</th>
                <th className="px-8 py-5 text-xs font-bold text-stone-500 uppercase tracking-widest text-center">الحالة</th>
                <th className="px-8 py-5 text-xs font-bold text-stone-500 uppercase tracking-widest text-left">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-800">
              {filteredMembers.map((member) => {
                const pkg = packages.find(p => p.id === member.packageId);
                const isExpired = new Date(member.expiryDate) < new Date();
                return (
                  <tr key={member.id} className="hover:bg-stone-800/30 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-stone-800 overflow-hidden border-2 border-stone-700 group-hover:border-yellow-500 transition-all shadow-lg">
                          <img src={member.photoUrl} alt={member.fullName} className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <div className="font-black text-white text-lg italic tracking-tight uppercase leading-none mb-1">{member.fullName}</div>
                          <div className="text-xs text-stone-500 font-bold tracking-widest">{member.phone}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5 font-mono text-stone-300 font-black tracking-widest text-center">#{member.barcode}</td>
                    <td className="px-8 py-5 text-center">
                      <div className="text-stone-300 font-black italic">{pkg?.name || 'غير محدد'}</div>
                      <div className="text-[10px] text-stone-600 font-bold uppercase mt-1">تنتهي: {new Date(member.expiryDate).toLocaleDateString('ar-EG')}</div>
                    </td>
                    <td className="px-8 py-5 text-center">
                      <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm ${
                        isExpired ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20'
                      }`}>
                        {isExpired ? 'منتهي الصلاحية' : 'عضو نشط'}
                      </span>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3 justify-end">
                        <button onClick={() => setSelectedMember(member)} className="p-3 text-stone-400 hover:text-yellow-500 bg-stone-800 rounded-xl transition-all shadow-md group-hover:bg-stone-700"><Printer size={18} /></button>
                        <button onClick={() => deleteMember(member.id)} className="p-3 text-stone-400 hover:text-red-500 bg-stone-800 rounded-xl transition-all shadow-md group-hover:bg-stone-700"><Trash2 size={18} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Add Member */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 backdrop-blur-xl bg-black/80 overflow-y-auto">
          <div className="w-full max-w-4xl bg-[#141211] border border-stone-800 rounded-[3rem] shadow-[0_0_100px_rgba(0,0,0,0.5)] p-12 relative animate-in zoom-in duration-300">
             <button onClick={() => setShowAddModal(false)} className="absolute top-10 left-10 text-stone-500 hover:text-white transition-all"><X size={32} /></button>
             <h2 className="text-4xl font-black text-white italic mb-10 text-center uppercase tracking-tighter">انضمام <span className="text-yellow-500">بطل جديد</span></h2>
             
             <form onSubmit={handleAddMember} className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <div className="space-y-8">
                  {/* Photo Section */}
                  <div className="flex flex-col items-center gap-4">
                     <div className="w-40 h-40 bg-stone-900 rounded-[2.5rem] border-2 border-stone-800 overflow-hidden relative group cursor-pointer shadow-2xl" onClick={() => fileInputRef.current?.click()}>
                        <img src={formData.photoUrl} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                           <Camera className="text-yellow-500" size={32} />
                        </div>
                     </div>
                     <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                     <p className="text-[10px] text-stone-500 font-black uppercase tracking-widest">رفع صورة العضوية</p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-stone-400 text-xs font-black mr-2 uppercase tracking-[0.2em]">الاسم الرباعي</label>
                    <input required type="text" className="w-full bg-stone-950 border border-stone-800 rounded-2xl py-4 px-6 text-white focus:border-yellow-500 outline-none font-bold" value={formData.fullName} onChange={(e) => setFormData({...formData, fullName: e.target.value})} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-stone-400 text-xs font-black mr-2 uppercase tracking-[0.2em]">رقم الهاتف</label>
                      <input required type="text" className="w-full bg-stone-950 border border-stone-800 rounded-2xl py-4 px-6 text-white focus:border-yellow-500 outline-none font-bold" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                      <label className="text-stone-400 text-xs font-black mr-2 uppercase tracking-[0.2em]">العمر</label>
                      <input type="number" className="w-full bg-stone-950 border border-stone-800 rounded-2xl py-4 px-6 text-white focus:border-yellow-500 outline-none font-bold" value={formData.age} onChange={(e) => setFormData({...formData, age: Number(e.target.value)})} />
                    </div>
                  </div>
                </div>

                <div className="space-y-8 flex flex-col justify-center">
                  <div className="space-y-2">
                    <label className="text-stone-400 text-xs font-black mr-2 uppercase tracking-[0.2em]">كود العضوية (اختياري)</label>
                    <div className="relative">
                      <Hash className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-600" size={16} />
                      <input 
                        type="text" 
                        placeholder="اتركه فارغاً للتوليد التلقائي"
                        className="w-full bg-stone-950 border border-stone-800 rounded-2xl py-4 pr-12 pl-6 text-white focus:border-yellow-500 outline-none font-bold placeholder:text-stone-700" 
                        value={formData.barcode} 
                        onChange={(e) => setFormData({...formData, barcode: e.target.value})} 
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-stone-400 text-xs font-black mr-2 uppercase tracking-[0.2em]">الباقة المختارة</label>
                    <select className="w-full bg-stone-950 border border-stone-800 rounded-2xl py-4 px-6 text-white focus:border-yellow-500 outline-none font-bold" value={formData.packageId} onChange={(e) => setFormData({...formData, packageId: e.target.value})}>
                      {packages.map(p => <option key={p.id} value={p.id}>{p.name} - {p.price} ج.م</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-stone-400 text-xs font-black mr-2 uppercase tracking-[0.2em]">المدرب</label>
                    <select className="w-full bg-stone-950 border border-stone-800 rounded-2xl py-4 px-6 text-white focus:border-yellow-500 outline-none font-bold" value={formData.coachId} onChange={(e) => setFormData({...formData, coachId: e.target.value})}>
                      {coaches.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-stone-400 text-xs font-black mr-2 uppercase tracking-[0.2em]">الجنس</label>
                    <div className="flex bg-stone-950 rounded-2xl p-1 border border-stone-800">
                      <button type="button" onClick={() => setFormData({...formData, gender: 'Male'})} className={`flex-1 py-3 rounded-xl font-black uppercase transition-all ${formData.gender === 'Male' ? 'bg-yellow-500 text-stone-950' : 'text-stone-600'}`}>ذكر</button>
                      <button type="button" onClick={() => setFormData({...formData, gender: 'Female'})} className={`flex-1 py-3 rounded-xl font-black uppercase transition-all ${formData.gender === 'Female' ? 'bg-pink-600 text-white' : 'text-stone-600'}`}>أنثى</button>
                    </div>
                  </div>
                  
                  <button type="submit" className="w-full bg-yellow-500 hover:bg-yellow-600 text-stone-950 font-black py-5 rounded-2xl shadow-2xl shadow-yellow-500/30 transition-all text-xl italic mt-4 uppercase tracking-tighter">تأكيد التسجيل والاشتراك</button>
                </div>
             </form>
          </div>
        </div>
      )}

      {/* Member Card Modal */}
      {selectedMember && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 backdrop-blur-3xl bg-black/90">
          <div className="bg-[#141211] border border-stone-800 rounded-[3rem] p-12 flex flex-col items-center gap-10 shadow-2xl no-print animate-in zoom-in duration-300">
            <h3 className="text-3xl font-black text-white italic uppercase tracking-tighter">معاينة بطاقة <span className="text-yellow-500">العضوية</span></h3>
            <MemberCard member={selectedMember} pkg={packages.find(p => p.id === selectedMember.packageId)} gymName={gymName} />
            <div className="flex gap-6 w-full">
              <button onClick={() => window.print()} className="flex-1 bg-yellow-500 text-stone-950 py-5 rounded-2xl font-black italic flex items-center justify-center gap-3 shadow-xl hover:bg-yellow-600 transition-all">
                <Printer size={24} /> طباعة البطاقة
              </button>
              <button onClick={() => setSelectedMember(null)} className="px-10 bg-stone-800 text-white rounded-2xl font-bold hover:bg-stone-700 transition-all">إلغاء</button>
            </div>
          </div>
          {/* Print Section */}
          <div className="hidden print:block print:fixed print:inset-0 print:z-[100] print:bg-white print:m-0">
             <div className="flex items-center justify-center h-screen">
                <MemberCard member={selectedMember} pkg={packages.find(p => p.id === selectedMember.packageId)} gymName={gymName} />
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MembersView;
