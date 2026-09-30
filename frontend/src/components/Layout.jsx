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
    { name: 'Map View', path: '/map', icon: MapIcon },
    { name: 'Repository', path: '/repository', icon: Library },
    { name: 'Workspaces', path: '/workspaces', icon: Users },
    { name: 'Policy Simulator', path: '/simulate', icon: Activity },
  ];

  if (user?.role === 'official' || user?.role === 'state_dept') {
    navItems.push({ name: 'Audit Logs', path: '/admin/audit', icon: Shield });
  }

  return (
    <div className="flex h-screen bg-[#F8FAF9] font-sans overflow-hidden">
      {/* Background ambient layers for the main area */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[50%] bg-bhuniti-mint/40 rounded-full blur-[120px] mix-blend-multiply"></div>
      </div>

      <aside className="w-72 bg-bhuniti-deep text-white flex flex-col relative z-20 border-r border-bhuniti-primary/30 shadow-2xl">
        {/* Subtle texture for sidebar */}
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
        
        <div className="p-8 relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-bhuniti-emerald flex items-center justify-center shadow-[0_0_15px_rgba(31,138,91,0.4)]">
            <Shield size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-serif text-white font-bold tracking-tight">BhuNiti</h1>
            <p className="text-[10px] uppercase tracking-widest text-bhuniti-accent/80 font-semibold mt-0.5">National Digital Platform</p>
          </div>
        </div>
        
        <nav className="flex-1 px-4 space-y-1.5 mt-4 relative z-10 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`relative flex items-center space-x-3 px-4 py-3.5 rounded-xl transition-all duration-300 group ${
                  isActive 
                    ? 'bg-bhuniti-secondary/40 text-white shadow-[0_4px_20px_rgba(20,92,67,0.3)]' 
                    : 'text-bhuniti-muted hover:text-white hover:bg-white/5'
                }`}
              >
                {isActive && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-bhuniti-accent rounded-r-full shadow-[0_0_10px_rgba(120,224,143,0.8)]"></span>
                )}
                <item.icon size={18} className={`transition-transform duration-300 group-hover:translate-x-1 ${isActive ? 'text-bhuniti-accent' : ''}`} />
                <span className="text-sm font-medium tracking-wide">{item.name}</span>
              </Link>
            );
          })}
        </nav>
        
        <div className="p-6 relative z-10 border-t border-white/10 bg-white/5 backdrop-blur-md">
          <div className="mb-5 flex flex-col gap-1">
            <p className="text-sm font-medium text-white truncate" title={user?.email}>{user?.email}</p>
            <div className="flex items-center">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-bhuniti-primary border border-bhuniti-emerald/30 text-bhuniti-mint">
                {user?.role || 'Authorized User'}
              </span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center justify-center w-full space-x-2 px-4 py-2.5 rounded-lg border border-white/10 text-sm text-bhuniti-muted hover:text-white hover:bg-white/10 hover:border-white/20 transition-all duration-300 group"
          >
            <LogOut size={16} className="group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium tracking-wide">Secure Logout</span>
          </button>
        </div>
      </aside>
      
      <main className="flex-1 overflow-auto bg-transparent relative z-10 scroll-smooth">
        <div className="p-8 lg:p-12 animate-fade-in-up">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
