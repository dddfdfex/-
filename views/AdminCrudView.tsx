
import React, { useState } from 'react';
import { Plus, Edit3, Trash2, X, Check } from 'lucide-react';
import { generateId } from '../utils/storage';

interface AdminCrudViewProps {
  title: string;
  items: any[];
  onUpdate: (items: any[]) => void;
  type: 'packages' | 'coaches' | 'employees' | 'products';
}

const AdminCrudView: React.FC<AdminCrudViewProps> = ({ title, items, onUpdate, type }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [formData, setFormData] = useState<any>({});

  const startAdd = () => {
    setIsAdding(true);
    setEditId(null);
    if (type === 'packages') setFormData({ name: '', durationInDays: 30, price: 0 });
    else if (type === 'employees') setFormData({ name: '', code: '' });
    else if (type === 'products') setFormData({ name: '', price: 0, stock: 0, category: 'supplements' });
    else setFormData({ name: '' });
  };

  const handleSave = () => {
    if (editId) {
      onUpdate(items.map(item => item.id === editId ? { ...formData, id: editId } : item));
    } else {
      onUpdate([...items, { ...formData, id: generateId() }]);
    }
    setIsAdding(false);
    setEditId(null);
  };

  const handleDelete = (id: string) => {
    if (confirm('هل أنت متأكد من الحذف؟')) {
      onUpdate(items.filter(item => item.id !== id));
    }
  };

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-black text-white italic uppercase tracking-tighter">
          {title.split(' ')[0]} <span className="text-yellow-500">{title.split(' ').slice(1).join(' ')}</span>
        </h2>
        <button 
          onClick={startAdd}
          className="bg-yellow-500 hover:bg-yellow-600 text-stone-950 font-black px-6 py-3 rounded-2xl flex items-center gap-2 italic transition-all shadow-lg shadow-yellow-500/10"
        >
          <Plus size={20} />
          إضافة جديد
        </button>
      </div>

      <div className="bg-stone-900/50 backdrop-blur-md border border-stone-800 rounded-[2.5rem] overflow-hidden shadow-2xl">
        <table className="w-full text-right">
          <thead className="bg-stone-900/80">
            <tr>
              {type === 'packages' && (
                <>
                  <th className="px-6 py-4 text-xs font-bold text-stone-500 uppercase tracking-widest">اسم الباقة</th>
                  <th className="px-6 py-4 text-xs font-bold text-stone-500 uppercase tracking-widest text-center">المدة (أيام)</th>
                  <th className="px-6 py-4 text-xs font-bold text-stone-500 uppercase tracking-widest text-left">السعر</th>
                </>
              )}
              {type === 'products' && (
                <>
                  <th className="px-6 py-4 text-xs font-bold text-stone-500 uppercase tracking-widest">المنتج</th>
                  <th className="px-6 py-4 text-xs font-bold text-stone-500 uppercase tracking-widest text-center">المخزون</th>
                  <th className="px-6 py-4 text-xs font-bold text-stone-500 uppercase tracking-widest text-center">التصنيف</th>
                  <th className="px-6 py-4 text-xs font-bold text-stone-500 uppercase tracking-widest text-left">السعر</th>
                </>
              )}
              {type === 'coaches' && (
                <th className="px-6 py-4 text-xs font-bold text-stone-500 uppercase tracking-widest">اسم الكابتن</th>
              )}
              {type === 'employees' && (
                <>
                  <th className="px-6 py-4 text-xs font-bold text-stone-500 uppercase tracking-widest">اسم الموظف</th>
                  <th className="px-6 py-4 text-xs font-bold text-stone-500 uppercase tracking-widest text-left">كود الدخول</th>
                </>
              )}
              <th className="px-6 py-4 text-xs font-bold text-stone-500 uppercase tracking-widest text-left">الإجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-800">
            {isAdding && (
              <tr className="bg-yellow-500/5 border-l-4 border-yellow-500 animate-in slide-in-from-right duration-300">
                {type === 'packages' && (
                  <>
                    <td className="px-6 py-4"><input className="bg-stone-950 border border-stone-800 rounded-xl px-4 py-2 text-white w-full focus:border-yellow-500 outline-none" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} placeholder="اسم الباقة" /></td>
                    <td className="px-6 py-4"><input type="number" className="bg-stone-950 border border-stone-800 rounded-xl px-4 py-2 text-white w-full text-center focus:border-yellow-500 outline-none" value={formData.durationInDays} onChange={(e) => setFormData({...formData, durationInDays: Number(e.target.value)})} /></td>
                    <td className="px-6 py-4"><input type="number" className="bg-stone-950 border border-stone-800 rounded-xl px-4 py-2 text-white w-full text-left focus:border-yellow-500 outline-none" value={formData.price} onChange={(e) => setFormData({...formData, price: Number(e.target.value)})} /></td>
                  </>
                )}
                {type === 'products' && (
                  <>
                    <td className="px-6 py-4"><input className="bg-stone-950 border border-stone-800 rounded-xl px-4 py-2 text-white w-full focus:border-yellow-500 outline-none" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} placeholder="اسم المنتج" /></td>
                    <td className="px-6 py-4"><input type="number" className="bg-stone-950 border border-stone-800 rounded-xl px-4 py-2 text-white w-full text-center focus:border-yellow-500 outline-none" value={formData.stock} onChange={(e) => setFormData({...formData, stock: Number(e.target.value)})} /></td>
                    <td className="px-6 py-4">
                      <select className="bg-stone-950 border border-stone-800 rounded-xl px-4 py-2 text-white w-full text-center focus:border-yellow-500 outline-none" value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})}>
                        <option value="supplements">مكملات</option>
                        <option value="accessories">إكسسوارات</option>
                      </select>
                    </td>
                    <td className="px-6 py-4"><input type="number" className="bg-stone-950 border border-stone-800 rounded-xl px-4 py-2 text-white w-full text-left focus:border-yellow-500 outline-none" value={formData.price} onChange={(e) => setFormData({...formData, price: Number(e.target.value)})} /></td>
                  </>
                )}
                {type === 'coaches' && (
                  <td className="px-6 py-4"><input className="bg-stone-950 border border-stone-800 rounded-xl px-4 py-2 text-white w-full focus:border-yellow-500 outline-none" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} placeholder="اسم الكابتن" /></td>
                )}
                {type === 'employees' && (
                  <>
                    <td className="px-6 py-4"><input className="bg-stone-950 border border-stone-800 rounded-xl px-4 py-2 text-white w-full focus:border-yellow-500 outline-none" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} placeholder="اسم الموظف" /></td>
                    <td className="px-6 py-4"><input className="bg-stone-950 border border-stone-800 rounded-xl px-4 py-2 text-white w-full text-left focus:border-yellow-500 outline-none" value={formData.code} onChange={(e) => setFormData({...formData, code: e.target.value})} placeholder="كود الدخول" /></td>
                  </>
                )}
                <td className="px-6 py-4">
                  <div className="flex gap-2 justify-end">
                    <button onClick={handleSave} className="p-2 bg-yellow-500 text-stone-950 rounded-lg hover:bg-yellow-600 transition-all"><Check size={18}/></button>
                    <button onClick={() => setIsAdding(false)} className="p-2 bg-stone-800 text-stone-400 rounded-lg hover:bg-stone-700 transition-all"><X size={18}/></button>
                  </div>
                </td>
              </tr>
            )}
            {items.map((item) => (
              <tr key={item.id} className="hover:bg-stone-800/30 transition-colors group">
                {type === 'packages' && (
                  <>
                    <td className="px-6 py-4 font-bold text-stone-100">{item.name}</td>
                    <td className="px-6 py-4 text-stone-400 text-center font-bold">{item.durationInDays} يوم</td>
                    <td className="px-6 py-4 text-yellow-500 font-black text-left italic">{item.price} ج.م</td>
                  </>
                )}
                {type === 'products' && (
                  <>
                    <td className="px-6 py-4 font-bold text-stone-100">{item.name}</td>
                    <td className="px-6 py-4 text-stone-400 text-center font-bold">
                      <span className={item.stock < 5 ? 'text-red-500' : ''}>{item.stock} قطعة</span>
                    </td>
                    <td className="px-6 py-4 text-stone-500 text-center font-bold">{item.category === 'supplements' ? 'مكملات' : 'إكسسوارات'}</td>
                    <td className="px-6 py-4 text-yellow-500 font-black text-left italic">{item.price} ج.م</td>
                  </>
                )}
                {type === 'coaches' && (
                  <td className="px-6 py-4 font-bold text-stone-100">{item.name}</td>
                )}
                {type === 'employees' && (
                  <>
                    <td className="px-6 py-4 font-bold text-stone-100">{item.name}</td>
                    <td className="px-6 py-4 font-mono text-stone-400 text-left font-black tracking-widest">{item.code}</td>
                  </>
                )}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 justify-end">
                    <button onClick={() => { setEditId(item.id); setFormData(item); setIsAdding(true); }} className="p-2 text-stone-500 hover:text-white transition-all bg-stone-800 rounded-lg"><Edit3 size={16} /></button>
                    <button onClick={() => handleDelete(item.id)} className="p-2 text-stone-500 hover:text-red-500 transition-all bg-stone-800 rounded-lg"><Trash2 size={16} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {items.length === 0 && !isAdding && (
              <tr>
                <td colSpan={5} className="py-12 text-center text-stone-600 font-bold italic">لا توجد سجلات حالياً</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminCrudView;
