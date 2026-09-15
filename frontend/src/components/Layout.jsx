import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { LayoutDashboard, Map as MapIcon, Library, Users, Activity, Shield, LogOut } from 'lucide-react';

export default function Layout() {
  const { user, logout } = useStore();
  const navigate = useNavigate();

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
    <div className="flex h-screen bg-gray-50">
      <aside className="w-64 bg-navy text-white flex flex-col">
        <div className="p-6">
          <h1 className="text-2xl font-serif text-gold font-bold tracking-wider">BhuNiti</h1>
          <p className="text-xs text-gray-300 mt-1">Land Governance Platform</p>
        </div>
        <nav className="flex-1 px-4 space-y-2 mt-4">
          {navItems.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              className="flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-terracotta hover:text-white transition-colors text-sm font-medium"
            >
              <item.icon size={18} />
              <span>{item.name}</span>
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-700">
          <div className="mb-4">
            <p className="text-sm font-medium">{user?.email}</p>
            <p className="text-xs text-gray-400 capitalize">{user?.role}</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center space-x-2 text-sm text-gray-300 hover:text-white transition-colors"
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto bg-gray-50">
        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
