import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  UploadCloud, 
  Sliders, 
  Coins, 
  Users, 
  ShieldAlert, 
  LogOut, 
  Activity 
} from 'lucide-react';

const DashboardShell = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getNavigationMenu = () => {
    if (!user) return [];
    
    if (user.role === 'MSME') {
      return [
        { name: 'Overview', path: '/msme', icon: LayoutDashboard },
        { name: 'Simulator', path: '/msme/simulator', icon: Sliders },
        { name: 'Loan Offers', path: '/msme/loans', icon: Coins }
      ];
    } else if (user.role === 'BANK_OFFICER') {
      return [
        { name: 'Pipeline Audit', path: '/bank', icon: Users },
      ];
    } else if (user.role === 'ADMIN') {
      return [
        { name: 'Auditing', path: '/admin', icon: ShieldAlert },
      ];
    }
    return [];
  };

  const menuItems = getNavigationMenu();

  return (
    <div className="flex min-h-screen bg-background text-zinc-100 font-sans">
      {/* Sidebar Layout */}
      <aside className="w-64 bg-zinc-950 border-r border-zinc-800 flex flex-col justify-between p-6">
        <div>
          {/* Header Branding */}
          <div className="flex items-center gap-3 mb-8 cursor-pointer" onClick={() => navigate('/')}>
            <div className="bg-accent-cyan/15 p-2 rounded-lg border border-accent-cyan/30">
              <Activity className="h-6 w-6 text-accent-cyan" />
            </div>
            <span className="font-outfit font-bold text-xl tracking-tight bg-gradient-to-r from-accent-cyan to-accent-violet bg-clip-text text-transparent">
              TrustIQ
            </span>
          </div>

          {/* Navigation Options */}
          <nav className="space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <button
                  key={item.name}
                  onClick={() => navigate(item.path)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                    isActive 
                      ? 'bg-accent-cyan/10 border border-accent-cyan/25 text-accent-cyan' 
                      : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900 border border-transparent'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.name}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Card & Logout */}
        <div className="border-t border-zinc-800 pt-4 space-y-4">
          <div className="flex flex-col">
            <span className="text-sm font-semibold truncate">{user?.email}</span>
            <span className="text-xs text-accent-cyan font-bold tracking-wide uppercase mt-0.5">{user?.role}</span>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-950/20 border border-transparent hover:border-rose-900/30 transition-all"
          >
            <LogOut className="h-4 w-4" />
            Log Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-8 overflow-y-auto max-w-7xl mx-auto w-full">
        {children}
      </main>
    </div>
  );
};

export default DashboardShell;
