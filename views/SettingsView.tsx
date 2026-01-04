
import React, { useState, useRef } from 'react';
import { Save, Shield, Settings as SettingsIcon, Upload, Image as ImageIcon, X, Download, Database } from 'lucide-react';
import { SystemSettings } from '../types';
import { STORAGE_KEYS } from '../constants';

interface SettingsViewProps {
  settings: SystemSettings;
  onUpdateSettings: (settings: SystemSettings) => void;
}

const SettingsView: React.FC<SettingsViewProps> = ({ settings, onUpdateSettings }) => {
  const [form, setForm] = useState(settings);
  const [saveStatus, setSaveStatus] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const backupInputRef = useRef<HTMLInputElement>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setForm(prev => ({ ...prev, gymLogo: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings(form);
    setSaveStatus(true);
    setTimeout(() => setSaveStatus(false), 3000);
  };

  const exportData = () => {
    const allData: any = {};
    Object.values(STORAGE_KEYS).forEach(key => {
      allData[key] = localStorage.getItem(key);
    });
    
    const blob = new Blob([JSON.stringify(allData)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AlzozFit_Backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target?.result as string);
          if (confirm('سيتم استبدال البيانات الحالية بالنسخة الاحتياطية، هل أنت متأكد؟')) {
            Object.keys(data).forEach(key => {
              if (data[key]) localStorage.setItem(key, data[key]);
            });
            alert('تم استرجاع البيانات بنجاح، سيتم إعادة تحميل النظام.');
            window.location.reload();
          }
        } catch (err) {
          alert('ملف النسخة الاحتياطية غير صالح');
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-8 pb-12 animate-in fade-in duration-500">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-4xl font-black text-white italic uppercase tracking-tighter">إعدادات <span className="text-yellow-500">النظام</span></h2>
          <p className="text-stone-500 font-bold">تخصيص الهوية والتحكم في صلاحيات الوصول</p>
        </div>
        <SettingsIcon size={32} className="text-stone-800" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 no-print">
         <button onClick={exportData} className="bg-stone-900 border border-stone-800 p-6 rounded-3xl flex items-center justify-between group hover:border-yellow-500 transition-all">
            <div className="text-right">
               <h4 className="text-white font-black italic">نسخ احتياطي</h4>
               <p className="text-stone-500 text-xs font-bold">تحميل نسخة من كل البيانات</p>
            </div>
            <Download className="text-yellow-500 group-hover:bounce" />
         </button>
         <button onClick={() => backupInputRef.current?.click()} className="bg-stone-900 border border-stone-800 p-6 rounded-3xl flex items-center justify-between group hover:border-blue-500 transition-all">
            <div className="text-right">
               <h4 className="text-white font-black italic">استرجاع البيانات</h4>
               <p className="text-stone-500 text-xs font-bold">رفع ملف نسخة احتياطية قديم</p>
            </div>
            <Database className="text-blue-500 group-hover:rotate-12 transition-transform" />
            <input type="file" ref={backupInputRef} className="hidden" accept=".json" onChange={importData} />
         </button>
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        <div className="bg-stone-900 border border-stone-800 p-10 rounded-[3rem] shadow-2xl relative overflow-hidden group">
          <h3 className="text-xl font-black text-white mb-10 flex items-center gap-3 italic">
            <ImageIcon size={24} className="text-yellow-500" /> هوية الصالة الرياضية
          </h3>
          <div className="flex flex-col md:flex-row gap-12 items-start">
            <div className="flex flex-col items-center gap-4">
              <div onClick={() => fileInputRef.current?.click()} className="w-48 h-48 bg-stone-950 rounded-3xl border-2 border-dashed border-stone-800 flex flex-col items-center justify-center cursor-pointer hover:border-yellow-500 transition-all overflow-hidden relative group">
                {form.gymLogo ? (
                  <>
                    <img src={form.gymLogo} alt="Logo" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"><Upload className="text-white" size={32} /></div>
                  </>
                ) : (
                  <div className="flex flex-col items-center text-stone-600 group-hover:text-yellow-500"><Upload size={40} className="mb-2" /><span className="text-xs font-bold uppercase">رفع اللوجو</span></div>
                )}
              </div>
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleLogoUpload} />
            </div>
            <div className="flex-1 space-y-8 w-full">
              <div className="space-y-3">
                <label className="text-stone-400 text-sm font-black mr-2 uppercase tracking-widest">اسم الصالة الرياضية</label>
                <input type="text" className="w-full bg-stone-950 border border-stone-800 rounded-2xl py-5 px-6 text-white focus:border-yellow-500 outline-none transition-all text-lg font-bold" value={form.gymName} onChange={(e) => setForm({...form, gymName: e.target.value})} />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-stone-900 border border-stone-800 p-10 rounded-[3rem] shadow-2xl relative overflow-hidden group">
          <h3 className="text-xl font-black text-white mb-10 flex items-center gap-3 italic">
            <Shield size={24} className="text-yellow-500" /> بيانات دخول المدير
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className="text-stone-400 text-sm font-black mr-2 uppercase tracking-widest text-right block">اسم المستخدم الجديد</label>
              <input type="text" className="w-full bg-stone-950 border border-stone-800 rounded-2xl py-5 px-6 text-white focus:border-yellow-500 outline-none transition-all font-bold" value={form.adminUsername} onChange={(e) => setForm({...form, adminUsername: e.target.value})} />
            </div>
            <div className="space-y-3">
              <label className="text-stone-400 text-sm font-black mr-2 uppercase tracking-widest text-right block">كلمة المرور الجديدة</label>
              <input type="password" className="w-full bg-stone-950 border border-stone-800 rounded-2xl py-5 px-6 text-white focus:border-yellow-500 outline-none transition-all font-bold" value={form.adminPasswordHash} onChange={(e) => setForm({...form, adminPasswordHash: e.target.value})} />
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-6 pt-4">
          <button type="submit" className="w-full max-w-sm bg-yellow-500 hover:bg-yellow-600 text-stone-950 font-black py-5 rounded-2xl shadow-2xl shadow-yellow-500/20 transition-all text-xl italic flex items-center justify-center gap-4 group">
            <Save size={24} className="group-hover:scale-125 transition-transform" /> حفظ كافة التغييرات
          </button>
          {saveStatus && <div className="bg-green-500/10 text-green-500 px-6 py-2 rounded-full font-black text-sm border border-green-500/20 animate-bounce">تم تحديث إعدادات النظام بنجاح!</div>}
        </div>
      </form>
    </div>
  );
};

export default SettingsView;
