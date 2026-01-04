
import React, { useState, useEffect } from 'react';
import { ShoppingBag, Search, Plus, Minus, Trash2, CheckCircle2, Package, User, RotateCcw, Hash, ShieldAlert, Printer } from 'lucide-react';
import { Product, Sale, User as UserType } from '../types';
import { generateId, formatCurrency } from '../utils/storage';

interface POSViewProps {
  products: Product[];
  sales: Sale[];
  currentUser: UserType;
  invoiceCounter: number;
  gymName: string;
  onUpdateProducts: (products: Product[]) => void;
  onUpdateSales: (sales: Sale[]) => void;
  onIncrementCounter: () => number;
  onRefund: (serialNumber: string) => void;
}

const POSView: React.FC<POSViewProps> = ({ 
  products, 
  sales, 
  currentUser, 
  invoiceCounter,
  gymName,
  onUpdateProducts, 
  onUpdateSales,
  onIncrementCounter,
  onRefund
}) => {
  const [activeTab, setActiveTab] = useState<'sell' | 'refund'>('sell');
  const [searchTerm, setSearchTerm] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [refundSerial, setRefundSerial] = useState('');
  const [cart, setCart] = useState<{ product: Product, quantity: number }[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [lastSerial, setLastSerial] = useState('');
  const [isPrinting, setIsPrinting] = useState(false);

  // مراقبة نجاح العملية لتشغيل الطباعة
  useEffect(() => {
    if (showSuccess && lastSerial) {
      const timer = setTimeout(() => {
        window.print();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [showSuccess, lastSerial]);

  const addToCart = (product: Product) => {
    if (product.stock <= 0) return;
    const existing = cart.find(item => item.product.id === product.id);
    if (existing) {
      if (existing.quantity >= product.stock) return;
      setCart(cart.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(cart.map(item => {
      if (item.product.id === id) {
        const newQty = Math.max(1, Math.min(item.product.stock, item.quantity + delta));
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const checkout = () => {
    if (cart.length === 0) return;

    const nextInvoiceNum = onIncrementCounter();
    const serial = nextInvoiceNum.toString().padStart(3, '0');
    setLastSerial(serial);
    
    const newSales: Sale[] = cart.map((item) => ({
      id: generateId(),
      serialNumber: serial,
      productId: item.product.id,
      productName: item.product.name,
      customerName: customerName.trim() || 'عميل نقدي',
      quantity: item.quantity,
      totalPrice: item.product.price * item.quantity,
      timestamp: new Date().toISOString(),
      receptionistName: currentUser?.name || 'مدير النظام',
      receptionistCode: currentUser?.code || 'ADMIN',
      status: 'completed'
    }));

    const updatedProducts = products.map(p => {
      const soldItem = cart.find(item => item.product.id === p.id);
      return soldItem ? { ...p, stock: p.stock - soldItem.quantity } : p;
    });

    onUpdateProducts(updatedProducts);
    onUpdateSales([...sales, ...newSales]);
    setCustomerName(customerName.trim() || 'عميل نقدي'); // تثبيت الاسم للطباعة
    setShowSuccess(true);
    // تفريغ السلة بعد عرض النجاح
    setTimeout(() => {
      setCart([]);
    }, 100);
  };

  const total = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const isAdmin = currentUser?.role === 'admin';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[calc(100vh-14rem)] animate-in slide-in-from-bottom-10 duration-500">
      <div className="lg:col-span-2 flex flex-col gap-6 text-right no-print" dir="rtl">
        {/* Header Tabs */}
        <div className="flex bg-stone-900/50 p-2 rounded-3xl border border-stone-800">
           <button onClick={() => setActiveTab('sell')} className={`flex-1 py-3 rounded-2xl font-black italic transition-all flex items-center justify-center gap-2 ${activeTab === 'sell' ? 'bg-yellow-500 text-stone-950 shadow-xl' : 'text-stone-500 hover:text-stone-300'}`}>
             <ShoppingBag size={20}/> نقطة البيع (POS)
           </button>
           <button onClick={() => setActiveTab('refund')} className={`flex-1 py-3 rounded-2xl font-black italic transition-all flex items-center justify-center gap-2 ${activeTab === 'refund' ? 'bg-red-600 text-white shadow-xl' : 'text-stone-500 hover:text-stone-300'}`}>
             <RotateCcw size={20}/> استرداد فاتورة
           </button>
        </div>

        {activeTab === 'sell' ? (
          <>
            <div className="relative">
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-600" size={18} />
              <input type="text" placeholder="ابحث عن مكمل أو أداة رياضة..." className="w-full bg-stone-900 border border-stone-800 rounded-2xl py-4 pr-12 pl-4 text-white focus:border-yellow-500 outline-none text-right" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 overflow-y-auto pb-4">
              {filteredProducts.map((product) => (
                <div key={product.id} onClick={() => addToCart(product)} className={`bg-stone-900 border border-stone-800 p-6 rounded-[2rem] hover:border-yellow-500 transition-all cursor-pointer flex flex-col justify-between min-h-[140px] relative group ${product.stock <= 0 ? 'opacity-40 cursor-not-allowed' : ''}`}>
                  <div className={`absolute top-0 left-0 px-4 py-1 rounded-br-2xl text-[10px] font-black ${product.stock < 5 ? 'bg-red-600 text-white animate-pulse' : 'bg-yellow-500/10 text-yellow-500'}`}>مخزن: {product.stock}</div>
                  <div className="mt-4 text-right">
                    <h3 className="font-black text-white text-xl leading-tight italic uppercase">{product.name}</h3>
                    <span className="text-[10px] text-stone-600 font-bold mt-1 block tracking-widest">{product.category === 'supplements' ? 'مكمل غذائي' : 'إكسسوار'}</span>
                  </div>
                  <div className="flex justify-between items-end mt-4">
                    <p className="text-yellow-500 font-black text-2xl italic">{formatCurrency(product.price)}</p>
                    <div className="bg-stone-950 p-2 rounded-xl text-stone-600 group-hover:text-yellow-500"><Plus size={20} /></div>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="bg-stone-900 border border-stone-800 p-12 rounded-[3rem] flex flex-col items-center justify-center text-center shadow-2xl animate-in zoom-in duration-500">
            <div className="w-20 h-20 bg-red-600/10 text-red-600 rounded-2xl flex items-center justify-center mb-6"><RotateCcw size={40}/></div>
            <h3 className="text-3xl font-black text-white italic mb-2 uppercase">استرداد <span className="text-red-600">الفواتير</span></h3>
            <p className="text-stone-500 font-bold mb-10 max-w-sm">أدخل رقم الفاتورة (مثلاً: 001) لإلغاء المبيعة وإعادة الكمية للمخزن.</p>
            {!isAdmin ? (
               <div className="bg-stone-950 border border-red-900/50 p-6 rounded-2xl flex items-center gap-4 text-red-500 max-w-sm">
                  <ShieldAlert size={24} /> <p className="font-bold text-sm">ميزة الاسترداد متاحة فقط لمدير النظام Alzoz Fit.</p>
               </div>
            ) : (
              <div className="w-full max-w-sm space-y-4">
                <input type="text" placeholder="رقم الفاتورة..." className="w-full bg-stone-950 border border-stone-800 rounded-2xl py-4 px-6 text-white focus:border-red-600 outline-none text-center text-2xl font-black" value={refundSerial} onChange={(e) => setRefundSerial(e.target.value)} />
                <button onClick={() => { onRefund(refundSerial); setRefundSerial(''); }} className="w-full bg-red-600 hover:bg-red-700 text-white font-black py-4 rounded-2xl transition-all text-lg italic">تأكيد الاسترداد المالي</button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="bg-[#141211] border border-stone-800 rounded-[3rem] flex flex-col overflow-hidden shadow-2xl relative no-print">
         <div className="p-8 border-b border-stone-800 flex justify-between items-center bg-black/20" dir="rtl">
            <h3 className="text-xl font-black text-white italic">سلة <span className="text-yellow-500">المبيعات</span></h3>
            <ShoppingBag size={24} className="text-yellow-500" />
         </div>
         <div className="p-6 border-b border-stone-800 bg-stone-900/30" dir="rtl">
            <div className="relative">
              <User className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-600" size={18} />
              <input type="text" placeholder="اسم العميل (اختياري)" className="w-full bg-stone-950 border border-stone-800 rounded-2xl py-3 pr-12 pl-4 text-white focus:border-yellow-500 outline-none text-sm font-bold text-right" value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
            </div>
         </div>
         <div className="flex-1 overflow-y-auto p-8 space-y-4" dir="rtl">
            {cart.map((item) => (
              <div key={item.product.id} className="bg-stone-900/40 border border-stone-800 p-5 rounded-2xl flex items-center justify-between group">
                <div className="flex-1 text-right">
                  <h4 className="font-bold text-white text-sm">{item.product.name}</h4>
                  <p className="text-xs text-yellow-500 font-black mt-1 italic">{formatCurrency(item.product.price)}</p>
                </div>
                <div className="flex items-center gap-4">
                   <div className="flex items-center bg-stone-950 rounded-xl border border-stone-800 overflow-hidden">
                      <button onClick={() => updateQuantity(item.product.id, -1)} className="p-2 hover:bg-stone-800 text-stone-500"><Minus size={14}/></button>
                      <span className="px-4 font-black text-white text-sm">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.product.id, 1)} className="p-2 hover:bg-stone-800 text-stone-500"><Plus size={14}/></button>
                   </div>
                   <button onClick={() => setCart(cart.filter(i => i.product.id !== item.product.id))} className="text-stone-700 hover:text-red-600"><Trash2 size={20}/></button>
                </div>
              </div>
            ))}
            {cart.length === 0 && <div className="text-center py-20 text-stone-700 italic font-bold">السلة فارغة، اختر منتجاتك الآن</div>}
         </div>
         <div className="p-10 bg-black/40 border-t border-stone-800 space-y-8" dir="rtl">
            <div className="flex justify-between items-center">
               <span className="text-stone-500 font-bold uppercase tracking-widest">إجمالي الحساب</span>
               <span className="text-4xl font-black text-white italic tracking-tighter">{formatCurrency(total)}</span>
            </div>
            <button disabled={cart.length === 0} onClick={checkout} className="w-full bg-yellow-500 disabled:opacity-20 hover:bg-yellow-600 text-stone-950 font-black py-5 rounded-2xl shadow-2xl transition-all text-xl italic">تأكيد العملية وطباعة</button>
         </div>

         {showSuccess && (
           <div className="absolute inset-0 z-20 bg-[#0c0a09] flex flex-col items-center justify-center p-10 text-center animate-in fade-in duration-500">
              <div className="w-24 h-24 bg-yellow-500 rounded-full flex items-center justify-center mb-8 shadow-2xl">
                <CheckCircle2 size={48} className="text-stone-950" />
              </div>
              <h3 className="text-3xl font-black text-white mb-2 uppercase italic tracking-tighter">تمت العملية <span className="text-yellow-500">بنجاح</span></h3>
              <p className="text-yellow-500 text-5xl font-black italic mb-6 tracking-widest">#{lastSerial}</p>
              <p className="text-stone-400 font-bold mb-10 leading-relaxed italic">جاري تحضير الفاتورة للطباعة...</p>
              <button onClick={() => { setShowSuccess(false); setLastSerial(''); setCustomerName(''); }} className="bg-stone-800 text-white px-10 py-4 rounded-2xl font-black italic hover:bg-stone-700 transition-all">العودة للمتجر</button>
           </div>
         )}
      </div>

      {/* نموذج الفاتورة المخفي عن الشاشة والظاهر في الطباعة */}
      <div className="hidden print:block print:w-full print:bg-white print:text-black print:p-10 font-sans" dir="rtl">
         <div className="border-b-4 border-black pb-6 mb-6 text-center">
            <h1 className="text-5xl font-black uppercase tracking-tighter italic mb-2">{gymName}</h1>
            <p className="text-sm font-black uppercase tracking-widest">Sport Supplements & Accessories Center</p>
         </div>

         <div className="flex justify-between items-start mb-8 text-sm">
            <div>
               <p className="font-black text-stone-500 uppercase tracking-widest mb-1">فاتورة رقم</p>
               <h2 className="text-4xl font-black italic">#{lastSerial}</h2>
            </div>
            <div className="text-left">
               <p className="font-bold">التاريخ: {new Date().toLocaleDateString('ar-EG')}</p>
               <p className="font-bold">الوقت: {new Date().toLocaleTimeString('ar-EG')}</p>
            </div>
         </div>

         <div className="grid grid-cols-2 gap-8 mb-10 p-6 bg-stone-100 rounded-2xl">
            <div>
               <p className="text-xs font-black text-stone-500 uppercase mb-1">العميل البطل</p>
               <h3 className="text-xl font-black italic">{customerName || 'عميل نقدي'}</h3>
            </div>
            <div className="text-left">
               <p className="text-xs font-black text-stone-500 uppercase mb-1">الموظف المسئول</p>
               <h3 className="text-lg font-black italic">{currentUser?.name} <span className="text-sm opacity-50">#{currentUser?.code || 'ADMIN'}</span></h3>
            </div>
         </div>

         <table className="w-full text-right border-collapse mb-10">
            <thead>
               <tr className="border-b-2 border-black">
                  <th className="py-4 font-black uppercase text-xs">الصنف</th>
                  <th className="py-4 font-black uppercase text-xs text-center">الكمية</th>
                  <th className="py-4 font-black uppercase text-xs text-center">السعر</th>
                  <th className="py-4 font-black uppercase text-xs text-left">الإجمالي</th>
               </tr>
            </thead>
            <tbody>
               {/* بما أن السلة قد تفرغ لحظياً، نعتمد على بيانات المبيعات المسجلة حديثاً */}
               {sales.filter(s => s.serialNumber === lastSerial).map((sale) => (
                  <tr key={sale.id} className="border-b border-stone-200">
                     <td className="py-4 font-bold">{sale.productName}</td>
                     <td className="py-4 font-black text-center">{sale.quantity}</td>
                     <td className="py-4 font-bold text-center">{formatCurrency(sale.totalPrice / sale.quantity)}</td>
                     <td className="py-4 font-black text-left">{formatCurrency(sale.totalPrice)}</td>
                  </tr>
               ))}
            </tbody>
            <tfoot>
               <tr>
                  <td colSpan={3} className="pt-10 text-right font-black text-2xl uppercase italic">إجمالي الحساب</td>
                  <td className="pt-10 text-left font-black text-3xl italic tracking-tighter">{formatCurrency(sales.filter(s => s.serialNumber === lastSerial).reduce((a,b)=>a+b.totalPrice, 0))}</td>
               </tr>
            </tfoot>
         </table>

         <div className="text-center pt-10 border-t border-stone-300 mt-20">
            <h4 className="text-2xl font-black italic mb-2">مرحباً بك في {gymName}</h4>
            <p className="font-bold text-stone-600">بطل اليوم هو أسطورة الغد. نتمنى لك تمرينًا رائعًا!</p>
            <div className="mt-20 opacity-30">
               <p className="text-[10px] font-black tracking-[0.4em] uppercase">Powered by Alzoz OS - Gym Systems</p>
            </div>
         </div>
      </div>
    </div>
  );
};

export default POSView;
