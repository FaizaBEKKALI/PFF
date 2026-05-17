import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import useAuthStore from '../stores/authStore';
import {
  LayoutDashboard, Calendar, Users, Settings, LogOut, Menu, X,
  Stethoscope, Bell, ChevronDown, UserCircle, ClipboardList, BarChart3,
  MessageSquare
} from 'lucide-react';
import api from '../lib/api';

const menuItems = {
  admin: [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/admin' },
    { label: 'Utilisateurs', icon: Users, path: '/admin/users' },
  ],
  doctor: [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/doctor' },
    { label: 'Rendez-vous', icon: Calendar, path: '/doctor/appointments' },
    { label: 'Messagerie', icon: MessageSquare, path: '/doctor/chat' },
  ],
  patient: [
    { label: 'Dashboard', icon: LayoutDashboard, path: '/patient' },
    { label: 'Mes RDV', icon: Calendar, path: '/patient/appointments' },
    { label: 'Messagerie', icon: MessageSquare, path: '/patient/chat' },
  ],
};

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const items = menuItems[user?.role] || [];

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);

  const fetchNotifications = async () => {
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data || []);
      setUnreadCount(data.filter(n => !n.read_at).length);
    } catch {}
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 10000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const handleNotifClick = async () => {
    setNotifOpen(!notifOpen);
    if (!notifOpen && unreadCount > 0) {
      try {
        await api.post('/notifications/read-all');
        setUnreadCount(0);
        setNotifications(prev => prev.map(n => ({ ...n, read_at: new Date() })));
      } catch {}
    }
  };

  const handleNotifItemClick = async (notif) => {
    setNotifOpen(false);
    if (notif.link) {
      navigate(notif.link);
    }
  };

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar overlay for mobile */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-100 transform transition-transform duration-300 ease-in-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="flex flex-col h-full">
          {/* Sidebar Header */}
          <div className="h-16 flex items-center justify-between px-5 border-b border-gray-100">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-[#0066ff] text-white rounded-lg flex items-center justify-center p-1 shadow-sm">
                <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-current" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M 50 25 C 40 10, 10 15, 10 42 C 10 50, 15 58, 25 67 L 50 90 L 75 67 C 85 58, 90 50, 90 42 C 90 15, 60 10, 50 25" />
                  <path d="M 5 52 L 30 52 L 36 43 L 42 59 L 48 31 L 54 71 L 60 45 L 66 57 L 72 52 L 95 52" strokeWidth="10" />
                </svg>
              </div>
              <span className="font-black text-lg text-slate-800 uppercase tracking-tight">sihati</span>
            </Link>
            <button className="lg:hidden p-1" onClick={() => setSidebarOpen(false)}>
              <X size={20} className="text-gray-400" />
            </button>
          </div>

          {/* Role badge */}
          <div className="px-5 py-3">
            <div className="flex items-center gap-2 px-3 py-2 bg-primary-50 rounded-xl">
              <Stethoscope size={16} className="text-primary-500" />
              <span className="text-xs font-semibold text-primary-700 capitalize">{user?.role}</span>
            </div>
          </div>

          {/* Menu */}
          <nav className="flex-1 px-3 space-y-1">
            {items.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-primary-50 text-primary-700 shadow-sm'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <item.icon size={18} className={isActive ? 'text-primary-500' : 'text-gray-400'} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Sidebar footer */}
          <div className="p-4 border-t border-gray-100">
            <button onClick={handleLogout} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 w-full transition-colors">
              <LogOut size={18} />
              Déconnexion
            </button>
          </div>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button className="lg:hidden p-2 hover:bg-gray-100 rounded-lg" onClick={() => setSidebarOpen(true)}>
              <Menu size={20} />
            </button>
            <h1 className="text-lg font-semibold text-gray-800 hidden sm:block">
              {items.find(i => i.path === location.pathname)?.label || 'Dashboard'}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {/* Notifications */}
            <div className="relative">
              <button 
                onClick={handleNotifClick}
                className="relative p-2 hover:bg-gray-100 rounded-xl transition-colors"
              >
                <Bell size={20} className="text-gray-500" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-gray-100 shadow-xl py-2 z-50 animate-fade-in-up">
                  <div className="px-4 py-2 border-b border-gray-100 flex items-center justify-between">
                    <span className="font-bold text-gray-800 text-sm">Notifications</span>
                    {unreadCount > 0 && (
                      <span className="text-[10px] bg-red-50 text-red-500 font-semibold px-2 py-0.5 rounded-full">
                        {unreadCount} nouvelles
                      </span>
                    )}
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="text-center py-8 text-gray-400 text-xs">Aucune notification</p>
                    ) : (
                      notifications.map((notif) => (
                        <div 
                          key={notif.id}
                          onClick={() => handleNotifItemClick(notif)}
                          className={`px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-50/50 last:border-0 transition-colors ${
                            !notif.read_at ? 'bg-primary-50/10' : ''
                          }`}
                        >
                          <p className="text-xs font-semibold text-gray-800">{notif.title}</p>
                          <p className="text-[11px] text-gray-500 mt-0.5">{notif.body}</p>
                          <p className="text-[9px] text-gray-400 mt-1">
                            {new Date(notif.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors">
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-8 h-8 object-cover rounded-lg shadow-inner" />
              ) : (
                <div className="w-8 h-8 bg-gradient-to-br from-primary-400 to-medical-400 rounded-lg flex items-center justify-center">
                  <span className="text-white text-sm font-bold">{user?.name?.[0]}</span>
                </div>
              )}
              <div className="hidden sm:block">
                <p className="text-sm font-medium text-gray-800">{user?.name}</p>
                <p className="text-xs text-gray-400 capitalize">{user?.role}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 lg:p-8 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
