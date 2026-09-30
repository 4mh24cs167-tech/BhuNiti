import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useStore } from '../store';
import { LayoutDashboard, Map as MapIcon, Library, Users, Activity, Shield, LogOut } from 'lucide-react';

export default function Layout() {
  const { user, logout } = useStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Geo-Visualization', path: '/map', icon: MapIcon },
    { name: 'Repository', path: '/repository', icon: Library },
    { name: 'Workspaces', path: '/workspaces', icon: Users },
    { name: 'Policy Simulator', path: '/simulate', icon: Activity },
  ];

  if (user?.role === 'official' || user?.role === 'state_dept') {
    navItems.push({ name: 'Audit Logs', path: '/admin/audit', icon: Shield });
  }

  return (
    <div className="flex h-screen bg-[#F5F6F1] font-sans overflow-hidden selection:bg-[#2E7D5B] selection:text-white">
      
      {/* Premium Sidebar with Cinematic Connection */}
      <aside className="w-[280px] flex flex-col relative z-20 border-r border-[#123F2C]/10 shadow-[4px_0_24px_rgba(0,0,0,0.02)] overflow-hidden">
        
        {/* Sidebar Background (Cinematic connection to login) */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-[#0B2E21] opacity-95"></div>
          <img 
            src="/bhuniti-landscape-hero.jpg" 
            alt="Texture" 
            className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-overlay filter blur-sm"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#123F2C]/80 to-[#0B2E21] opacity-90"></div>
        </div>
        
        {/* Logo Area */}
        <div className="p-8 relative z-10 flex flex-col items-center justify-center border-b border-white/5 pb-10 mt-2">
          <div className="w-12 h-12 rounded-full border border-white/20 bg-white/5 backdrop-blur-md flex items-center justify-center mb-3 shadow-[0_0_15px_rgba(169,201,107,0.15)]">
             <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6 text-[#A9C96B]" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
              </svg>
          </div>
          <h1 className="text-2xl font-serif text-white font-bold tracking-wide">Bhūniti</h1>
        </div>
        
        {/* Navigation */}
        <nav className="flex-1 px-4 space-y-1.5 mt-6 relative z-10 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`relative flex items-center space-x-3.5 px-4 py-3.5 rounded-xl transition-all duration-300 group outline-none focus-visible:ring-2 focus-visible:ring-[#A9C96B] ${
                  isActive 
                    ? 'bg-white/10 text-white border border-white/10 shadow-[0_4px_12px_rgba(0,0,0,0.1)]' 
                    : 'text-white/70 hover:text-white hover:bg-white/5'
                }`}
              >
                {isActive && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-[#A9C96B] rounded-r-full shadow-[0_0_8px_rgba(169,201,107,0.6)]"></span>
                )}
                <item.icon size={18} strokeWidth={isActive ? 2 : 1.5} className={`transition-transform duration-300 group-hover:scale-110 ${isActive ? 'text-[#A9C96B]' : ''}`} />
                <span className="text-[14px] font-medium tracking-wide">{item.name}</span>
              </Link>
            );
          })}
        </nav>
        
        {/* User Area & Logout */}
        <div className="p-5 relative z-10 border-t border-white/10 bg-black/10">
          <div className="mb-4 flex flex-col gap-1 px-2">
            <p className="text-[13px] font-medium text-white/90 truncate" title={user?.email}>{user?.email}</p>
            <div className="flex items-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#A9C96B]">
                {user?.role || 'ADMIN'}
              </span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center justify-center w-full space-x-2 px-4 py-3 rounded-xl border border-white/10 text-[13px] text-white/80 hover:text-white hover:bg-white/10 hover:border-white/20 transition-all duration-300 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
          >
            <LogOut size={15} strokeWidth={2} className="group-hover:-translate-x-1 transition-transform text-[#A9C96B]" />
            <span className="font-semibold tracking-wide">Secure Logout</span>
          </button>
        </div>
      </aside>
      
      {/* Main Application Area */}
      <main className="flex-1 overflow-auto bg-[#F5F6F1] relative z-10 scroll-smooth flex flex-col h-screen">
        <Outlet />
      </main>
    </div>
  );
}
