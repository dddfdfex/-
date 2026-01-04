
import React, { useState, useEffect } from 'react';
import { STORAGE_KEYS, DEFAULT_ADMIN } from './constants';
import { getFromStorage, saveToStorage, generateId } from './utils/storage';
import { Member, Package, Coach, Attendance, Product, Sale, User, SystemSettings, ShiftLog } from './types';
import Layout from './components/Layout';
import Dashboard from './views/Dashboard';
import AttendanceView from './views/AttendanceView';
import MembersView from './views/MembersView';
import POSView from './views/POSView';
import ReportsView from './views/ReportsView';
import SettingsView from './views/SettingsView';
import AdminCrudView from './views/AdminCrudView';
import SplashScreen from './components/SplashScreen';
import { ShieldCheck, UserCircle, Key, LogIn } from 'lucide-react';

const App: React.FC = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [activeView, setActiveView] = useState('dashboard');
  const [user, setUser] = useState<User | null>(getFromStorage(STORAGE_KEYS.SESSION, null));
  const [currentShiftId, setCurrentShiftId] = useState<string | null>(null);
  
  const [members, setMembers] = useState<Member[]>(getFromStorage(STORAGE_KEYS.MEMBERS, []));
  const [packages, setPackages] = useState<Package[]>(getFromStorage(STORAGE_KEYS.PACKAGES, [
    { id: '1', name: 'اشتراك شهر واحد', durationInDays: 30, price: 400 },
    { id: '2', name: 'اشتراك 3 شهور', durationInDays: 90, price: 1000 },
    { id: '3', name: 'باكيج الأبطال السنوي', durationInDays: 365, price: 3500 }
  ]));
  const [coaches, setCoaches] = useState<Coach[]>(getFromStorage(STORAGE_KEYS.COACHES, [
    { id: '1', name: 'كابتن عبد العزيز (زوز)' },
    { id: '2', name: 'كابتن محمد صلاح' }
  ]));
  const [employees, setEmployees] = useState<User[]>(getFromStorage(STORAGE_KEYS.EMPLOYEES, [
    { id: 'emp1', name: 'موظف الاستقبال 1', code: '1234', role: 'reception', username: '' }
  ]));
  const [products, setProducts] = useState<Product[]>(getFromStorage(STORAGE_KEYS.PRODUCTS, []));
  const [sales, setSales] = useState<Sale[]>(getFromStorage(STORAGE_KEYS.SALES, []));
  const [attendance, setAttendance] = useState<Attendance[]>(getFromStorage(STORAGE_KEYS.ATTENDANCE, []));
  const [shifts, setShifts] = useState<ShiftLog[]>(getFromStorage(STORAGE_KEYS.SHIFTS, []));
  const [invoiceCounter, setInvoiceCounter] = useState<number>(getFromStorage(STORAGE_KEYS.INVOICE_COUNTER, 0));
  const [settings, setSettings] = useState<SystemSettings>(getFromStorage(STORAGE_KEYS.SETTINGS, {
    gymName: 'Alzoz Fit',
    gymLogo: '',
    adminUsername: DEFAULT_ADMIN.username,
    adminPasswordHash: DEFAULT_ADMIN.password
  }));

  const [loginTab, setLoginTab] = useState<'admin' | 'reception'>('admin');
  const [loginForm, setLoginForm] = useState({ username: '', password: '', employeeCode: '' });
  const [loginError, setLoginError] = useState('');

  useEffect(() => { saveToStorage(STORAGE_KEYS.MEMBERS, members); }, [members]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.ATTENDANCE, attendance); }, [attendance]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.SALES, sales); }, [sales]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.PRODUCTS, products); }, [products]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.PACKAGES, packages); }, [packages]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.COACHES, coaches); }, [coaches]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.EMPLOYEES, employees); }, [employees]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.SETTINGS, settings); }, [settings]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.SHIFTS, shifts); }, [shifts]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.INVOICE_COUNTER, invoiceCounter); }, [invoiceCounter]);
  useEffect(() => { 
    if (user) saveToStorage(STORAGE_KEYS.SESSION, user);
    else localStorage.removeItem(STORAGE_KEYS.SESSION);
  }, [user]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    let loggedUser: User | null = null;

    if (loginTab === 'admin') {
      if (loginForm.username === settings.adminUsername && loginForm.password === settings.adminPasswordHash) {
        loggedUser = { id: 'admin', username: settings.adminUsername, role: 'admin', name: 'المدير العام', code: 'ADMIN' };
      } else {
        setLoginError('بيانات الدخول غير صحيحة');
      }
    } else {
      const emp = employees.find(e => e.code === loginForm.employeeCode);
      if (emp) {
        loggedUser = { ...emp, role: 'reception' };
      } else {
        setLoginError('كود الموظف غير صحيح');
      }
    }

    if (loggedUser) {
      setUser(loggedUser);
      // تسجيل بدء الوردية للموظفين فقط
      if (loggedUser.role === 'reception') {
        const newShift: ShiftLog = {
          id: generateId(),
          userId: loggedUser.id,
          userName: loggedUser.name,
          userCode: loggedUser.code || '----',
          startTime: new Date().toISOString(),
          date: new Date().toISOString().split('T')[0]
        };
        setShifts([...shifts, newShift]);
        setCurrentShiftId(newShift.id);
      }
      setLoginForm({ username: '', password: '', employeeCode: '' });
    }
  };

  const handleLogout = () => {
    if (confirm('هل تريد تسجيل الخروج من النظام؟')) {
      // إغلاق الوردية الحالية إذا كانت موجودة
      if (currentShiftId) {
        setShifts(shifts.map(s => s.id === currentShiftId ? { ...s, endTime: new Date().toISOString() } : s));
      }
      setUser(null);
      setCurrentShiftId(null);
      setActiveView('dashboard');
    }
  };

  if (showSplash) {
    return <SplashScreen onComplete={() => setShowSplash(false)} />;
  }

  if (!user) {
    return (
      <div className="h-screen flex items-center justify-center p-6 bg-stone-950/40" dir="rtl">
        <div className="w-full max-w-lg bg-stone-900 border border-stone-800 rounded-[3rem] shadow-[0_0_100px_rgba(0,0,0,0.5)] overflow-hidden relative">
          <div className="absolute top-0 right-0 w-full h-2 bg-yellow-500 shadow-[0_0_15px_rgba(234,179,8,0.5)]"></div>
          
          <div className="p-12 pb-6 text-center">
             <div className="w-20 h-20 bg-stone-950 rounded-3xl border border-stone-800 flex items-center justify-center mx-auto mb-6 shadow-2xl">
                <ShieldCheck size={40} className="text-yellow-500" />
             </div>
             <h2 className="text-4xl font-black text-white italic mb-2 uppercase tracking-tighter">بوابة <span className="text-yellow-500">الدخول</span></h2>
             <p className="text-stone-500 font-bold uppercase text-xs tracking-widest italic">Alzoz Fit Management Hub</p>
          </div>

          <div className="px-12 py-6">
             <div className="flex bg-stone-950 rounded-2xl p-1 mb-10 border border-stone-800">
                <button onClick={() => setLoginTab('admin')} className={`flex-1 py-4 rounded-xl font-black italic transition-all ${loginTab === 'admin' ? 'bg-yellow-500 text-stone-950 shadow-lg' : 'text-stone-600 hover:text-stone-400'}`}>إدارة النظام</button>
                <button onClick={() => setLoginTab('reception')} className={`flex-1 py-4 rounded-xl font-black italic transition-all ${loginTab === 'reception' ? 'bg-yellow-500 text-stone-950 shadow-lg' : 'text-stone-600 hover:text-stone-400'}`}>موظف الاستقبال</button>
             </div>

             <form onSubmit={handleLogin} className="space-y-8 pb-10">
                {loginTab === 'admin' ? (
                  <>
                    <div className="relative group">
                      <UserCircle className="absolute right-5 top-1/2 -translate-y-1/2 text-stone-600 group-focus-within:text-yellow-500 transition-colors" size={24} />
                      <input type="text" placeholder="اسم المستخدم" className="w-full bg-stone-950 border border-stone-800 rounded-2xl py-5 pr-14 pl-6 text-white focus:border-yellow-500 outline-none text-right font-bold transition-all" value={loginForm.username} onChange={(e) => setLoginForm({...loginForm, username: e.target.value})} />
                    </div>
                    <div className="relative group">
                      <Key className="absolute right-5 top-1/2 -translate-y-1/2 text-stone-600 group-focus-within:text-yellow-500 transition-colors" size={24} />
                      <input type="password" placeholder="كلمة المرور" className="w-full bg-stone-950 border border-stone-800 rounded-2xl py-5 pr-14 pl-6 text-white focus:border-yellow-500 outline-none text-right font-bold transition-all" value={loginForm.password} onChange={(e) => setLoginForm({...loginForm, password: e.target.value})} />
                    </div>
                  </>
                ) : (
                  <div className="space-y-4">
                    <p className="text-center text-xs text-stone-500 font-black uppercase tracking-widest">أدخل كود الموظف المكون من 4 أرقام</p>
                    <input type="text" placeholder="0000" className="w-full bg-stone-950 border-2 border-stone-800 rounded-[2rem] py-8 px-6 text-white text-center text-6xl font-black tracking-[0.5em] focus:border-yellow-500 outline-none shadow-inner" value={loginForm.employeeCode} onChange={(e) => setLoginForm({...loginForm, employeeCode: e.target.value})} maxLength={4} />
                  </div>
                )}
                {loginError && <p className="text-red-500 text-center font-black italic">{loginError}</p>}
                <button type="submit" className="w-full bg-yellow-500 hover:bg-yellow-600 text-stone-950 font-black py-6 rounded-2xl shadow-2xl transition-all text-2xl italic flex items-center justify-center gap-4 group">تأكيد الدخول <LogIn className="group-hover:translate-x-2 transition-transform" /></button>
             </form>
          </div>
        </div>
      </div>
    );
  }

  const renderView = () => {
    switch (activeView) {
      case 'dashboard': return <Dashboard members={members} attendance={attendance} sales={sales.filter(s => s.status === 'completed')} />;
      case 'attendance': return <AttendanceView members={members} currentUser={user} attendanceHistory={attendance} onAddAttendance={(entry) => setAttendance([...attendance, entry])} />;
      case 'members': return <MembersView members={members} packages={packages} coaches={coaches} gymName={settings.gymName} onUpdateMembers={setMembers} />;
      case 'pos': return (
        <POSView 
          products={products} sales={sales} currentUser={user} invoiceCounter={invoiceCounter} gymName={settings.gymName}
          onUpdateProducts={setProducts} onUpdateSales={setSales}
          onIncrementCounter={() => { const next = invoiceCounter + 1; setInvoiceCounter(next); return next; }}
          onRefund={(serial) => {
            const paddedSerial = serial.trim().padStart(3, '0');
            const targetSales = sales.filter(s => s.serialNumber === paddedSerial && s.status === 'completed');
            if (targetSales.length === 0) return alert('الفاتورة غير موجودة');
            if (confirm(`استرداد الفاتورة #${paddedSerial}؟`)) {
              setProducts(products.map(p => { const sold = targetSales.find(s => s.productId === p.id); return sold ? { ...p, stock: p.stock + sold.quantity } : p; }));
              setSales(sales.map(s => s.serialNumber === paddedSerial ? { ...s, status: 'refunded' } : s));
            }
          }}
        />
      );
      case 'manage_products': return <AdminCrudView title="إدارة المنتجات" items={products} onUpdate={setProducts} type="products" />;
      case 'packages': return <AdminCrudView title="إدارة الباقات" items={packages} onUpdate={setPackages} type="packages" />;
      case 'coaches': return <AdminCrudView title="إدارة المدربين" items={coaches} onUpdate={setCoaches} type="coaches" />;
      case 'employees': return <AdminCrudView title="إدارة الموظفين" items={employees} onUpdate={setEmployees} type="employees" />;
      case 'reports': return <ReportsView members={members} attendance={attendance} sales={sales} products={products} coaches={coaches} packages={packages} shifts={shifts} />;
      case 'settings': return <SettingsView settings={settings} onUpdateSettings={setSettings} />;
      default: return <Dashboard members={members} attendance={attendance} sales={sales} />;
    }
  };

  return (
    <Layout activeView={activeView} setActiveView={setActiveView} user={user} onLogout={handleLogout} gymName={settings.gymName} gymLogo={settings.gymLogo}>
      {renderView()}
    </Layout>
  );
};

export default App;
