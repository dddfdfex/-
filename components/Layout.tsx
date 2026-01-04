
import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Calendar, 
  Package, 
  UserSquare2, 
  Settings, 
  LayoutDashboard, 
  ShoppingCart, 
  FileText,
  LogOut,
  UserCog,
  Boxes
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeView: string;
  setActiveView: (view: string) => void;
  user: any;
  onLogout: () => void;
  gymName: string;
  gymLogo?: string;
}

const NavItem = ({ icon: Icon, label, active, onClick, disabled = false }: any) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`w-full flex items-center gap-4 px-6 py-4 transition-all duration-300 ${
      disabled ? 'opacity-30 cursor-not-allowed' :
      active 
        ? 'bg-yellow-500/20 text-yellow-500 border-l-4 border-yellow-500 font-bold' 
        : 'text-stone-400 hover:bg-stone-800 hover:text-stone-100'
    }`}
  >
    <Icon size={22} />
    <span className="text-lg">{label}</span>
  </button>
);

const Layout: React.FC<LayoutProps> = ({ children, activeView, setActiveView, user, onLogout, gymName, gymLogo }) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // إضافة Optional Chaining للحماية
  const isAdmin = user?.role === 'admin';

  return (
    <div className="flex min-h-screen bg-stone-950/90" dir="rtl">
      {/* Sidebar */}
      <aside className="w-72 bg-stone-900 border-l border-stone-800 flex flex-col no-print">
        <div className="p-8 border-b border-stone-800 flex flex-col items-center">
          <div className="w-20 h-20 bg-stone-800 rounded-2xl flex items-center justify-center mb-4 shadow-xl border border-stone-700 overflow-hidden">
            {gymLogo ? (
              <img src={gymLogo} alt="Logo" className="w-full h-full object-cover" />
            ) : (
              <span className="text-3xl font-black text-yellow-500 italic">AF</span>
            )}
          </div>
          <h1 className="text-2xl font-black text-white tracking-wider text-center">{gymName}</h1>
          <p className="text-[10px] text-yellow-500 mt-1 uppercase tracking-[0.2em] font-bold">Professional System</p>
        </div>

        <nav className="flex-1 py-4 overflow-y-auto">
          <NavItem 
            icon={LayoutDashboard} 
            label="لوحة التحكم" 
            active={activeView === 'dashboard'} 
            onClick={() => setActiveView('dashboard')} 
          />
          <NavItem 
            icon={Calendar} 
            label="تسجيل الحضور" 
            active={activeView === 'attendance'} 
            onClick={() => setActiveView('attendance')} 
          />
          <NavItem 
            icon={Users} 
            label="المشتركين" 
            active={activeView === 'members'} 
            onClick={() => setActiveView('members')} 
          />
          <NavItem 
            icon={ShoppingCart} 
            label="المتجر (POS)" 
            active={activeView === 'pos'} 
            onClick={() => setActiveView('pos')} 
          />
          
          <div className="mt-8 mb-2 px-6 text-xs font-bold text-stone-500 uppercase tracking-widest text-right">الإدارة</div>
          
          <NavItem 
            icon={Package} 
            label="الباقات" 
            active={activeView === 'packages'} 
            onClick={() => setActiveView('packages')} 
            disabled={!isAdmin}
          />
          <NavItem 
            icon={Boxes} 
            label="إدارة المنتجات" 
            active={activeView === 'manage_products'} 
            onClick={() => setActiveView('manage_products')} 
            disabled={!isAdmin}
          />
          <NavItem 
            icon={UserSquare2} 
            label="المدربين" 
            active={activeView === 'coaches'} 
            onClick={() => setActiveView('coaches')} 
            disabled={!isAdmin}
          />
          <NavItem 
            icon={UserCog} 
            label="الموظفين" 
            active={activeView === 'employees'} 
            onClick={() => setActiveView('employees')} 
            disabled={!isAdmin}
          />
          <NavItem 
            icon={FileText} 
            label="التقارير" 
            active={activeView === 'reports'} 
            onClick={() => setActiveView('reports')} 
            disabled={!isAdmin}
          />
          <NavItem 
            icon={Settings} 
            label="الإعدادات" 
            active={activeView === 'settings'} 
            onClick={() => setActiveView('settings')} 
            disabled={!isAdmin}
          />
        </nav>

        <div className="p-6 border-t border-stone-800">
          <button 
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-stone-800/50 text-stone-400 hover:bg-yellow-500 hover:text-stone-950 transition-all duration-300 group"
          >
            <LogOut size={20} className="group-hover:rotate-180 transition-transform duration-500" />
            <span className="font-bold">تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Header */}
        <header className="h-20 border-b border-stone-800 flex items-center justify-between px-8 bg-stone-900/50 backdrop-blur-md sticky top-0 z-10 no-print">
          <div className="flex items-center gap-8">
            <div className="flex flex-col">
              <span className="text-xl font-black text-white leading-none">
                {time.toLocaleTimeString('ar-EG')}
              </span>
              <span className="text-xs text-stone-500 font-bold mt-1">
                {time.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' })}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-left flex flex-col items-end">
              <span className="text-stone-100 font-bold">{user?.name || 'مستخدم'}</span>
              <span className="text-[10px] text-yellow-500 font-black uppercase tracking-widest bg-yellow-500/10 px-2 py-0.5 rounded-full">
                {user?.role === 'admin' ? 'مدير النظام' : 'استقبال'}
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-stone-800 border border-stone-700 flex items-center justify-center text-white overflow-hidden shadow-lg">
              <img src={`https://ui-avatars.com/api/?name=${user?.name || 'U'}&background=1c1917&color=eab308&bold=true`} alt="Avatar" />
            </div>
          </div>
        </header>

        {/* View Content */}
        <div className="flex-1 p-8 overflow-y-auto">
          {children}
        </div>

        {/* Branding Footer */}
        <footer className="p-4 text-center border-t border-stone-800 bg-stone-950/80 no-print">
          <p className="text-stone-500 text-[10px] font-black tracking-[0.3em] uppercase">
            Powered by <span className="text-yellow-500">Alzoz OS</span>
          </p>
        </footer>
      </main>
    </div>
  );
};

export default Layout;
