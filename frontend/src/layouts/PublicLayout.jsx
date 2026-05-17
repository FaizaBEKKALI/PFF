import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, Menu, X, User, LogIn } from 'lucide-react';
import { useState } from 'react';
import useAuthStore from '../stores/authStore';

export default function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const getDashboardLink = () => {
    if (!user) return '/login';
    return user.role === 'admin' ? '/admin' : user.role === 'doctor' ? '/doctor' : '/patient';
  };

  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';

  if (isAuthPage) {
    return <Outlet />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Sihati Premium Glassmorphism Navbar */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100/80 shadow-sm transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 bg-gradient-to-br from-[#0066ff] to-[#0052cc] text-white rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20 p-1.5 transition-all duration-300 group-hover:scale-105 group-hover:rotate-3">
                <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-current" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
                  {/* Heart outline */}
                  <path d="M 50 25 C 40 10, 10 15, 10 42 C 10 50, 15 58, 25 67 L 50 90 L 75 67 C 85 58, 90 50, 90 42 C 90 15, 60 10, 50 25" />
                  {/* ECG line inside */}
                  <path d="M 5 52 L 30 52 L 36 43 L 42 59 L 48 31 L 54 71 L 60 45 L 66 57 L 72 52 L 95 52" strokeWidth="8" />
                </svg>
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-extrabold tracking-tight text-slate-900 leading-none uppercase group-hover:text-[#0066ff] transition-colors">sihati</span>
                <span className="text-[9px] text-slate-400 font-bold tracking-wider uppercase mt-1">Le soin de confiance</span>
              </div>
            </Link>

            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-1.5">
              <Link 
                to="/" 
                className="text-xs font-bold text-slate-600 hover:text-[#0066ff] hover:bg-slate-50/80 px-4 py-2 rounded-xl transition-all duration-200 uppercase tracking-wider"
              >
                Accueil
              </Link>
              <Link 
                to="/doctors" 
                className="text-xs font-bold text-slate-600 hover:text-[#0066ff] hover:bg-slate-50/80 px-4 py-2 rounded-xl transition-all duration-200 uppercase tracking-wider"
              >
                Médecins
              </Link>
              <a 
                href="#specialties" 
                className="text-xs font-bold text-slate-600 hover:text-[#0066ff] hover:bg-slate-50/80 px-4 py-2 rounded-xl transition-all duration-200 uppercase tracking-wider"
              >
                Spécialités
              </a>
            </nav>

            {/* Actions */}
            <div className="hidden md:flex items-center gap-4">
              {user ? (
                <>
                  <Link 
                    to={getDashboardLink()} 
                    className="flex items-center gap-2 text-xs font-bold text-slate-700 bg-slate-50 border border-slate-200/60 hover:bg-slate-100/80 px-4.5 py-2.5 rounded-xl transition-all duration-200 uppercase tracking-wider"
                  >
                    <User size={14} className="text-[#0066ff]" /> Dashboard
                  </Link>
                  <button 
                    onClick={() => { logout(); navigate('/'); }} 
                    className="text-xs font-bold text-rose-600 hover:bg-rose-50/60 px-4 py-2.5 rounded-xl transition-all duration-200 uppercase tracking-wider cursor-pointer"
                  >
                    Déconnexion
                  </button>
                </>
              ) : (
                <>
                  <Link 
                    to="/register" 
                    className="flex items-center gap-2 text-xs font-extrabold text-[#0066ff] hover:bg-blue-50/60 px-4.5 py-2.5 rounded-xl transition-all duration-200 uppercase tracking-wider"
                  >
                    <User size={14} /> S'inscrire
                  </Link>
                  <Link 
                    to="/login" 
                    className="flex items-center gap-2 text-xs font-black text-white bg-gradient-to-r from-[#0066ff] to-[#0052cc] shadow-md shadow-blue-500/10 hover:shadow-lg hover:shadow-blue-500/20 hover:-translate-y-0.5 px-5.5 py-2.5 rounded-xl transition-all duration-200 uppercase tracking-wider"
                  >
                    <LogIn size={14} /> Se connecter
                  </Link>
                </>
              )}
            </div>

            {/* Mobile menu */}
            <button 
              className="md:hidden p-2.5 text-slate-700 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer" 
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile dropdown */}
        {menuOpen && (
          <div className="md:hidden border-t border-slate-100 bg-white/95 backdrop-blur-md shadow-xl animate-fade-in-up absolute top-full left-0 w-full py-4 px-6 space-y-4">
            <div className="space-y-1">
              <Link 
                to="/" 
                className="block px-4 py-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors" 
                onClick={() => setMenuOpen(false)}
              >
                Accueil
              </Link>
              <Link 
                to="/doctors" 
                className="block px-4 py-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors" 
                onClick={() => setMenuOpen(false)}
              >
                Médecins
              </Link>
            </div>
            
            <div className="border-t border-slate-50 pt-4 space-y-2">
              {user ? (
                <>
                  <Link 
                    to={getDashboardLink()} 
                    className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-sm font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 transition-colors" 
                    onClick={() => setMenuOpen(false)}
                  >
                    <User size={16} className="text-[#0066ff]" /> Dashboard
                  </Link>
                  <button 
                    onClick={() => { logout(); navigate('/'); setMenuOpen(false); }} 
                    className="block w-full py-3 text-center rounded-xl text-sm font-bold text-rose-600 hover:bg-rose-50/50 transition-colors cursor-pointer"
                  >
                    Déconnexion
                  </button>
                </>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link 
                    to="/register" 
                    className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 border border-slate-200/50 transition-colors" 
                    onClick={() => setMenuOpen(false)}
                  >
                    <User size={16} /> S'inscrire
                  </Link>
                  <Link 
                    to="/login" 
                    className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-[#0066ff] to-[#0052cc] shadow-md shadow-blue-500/10 transition-colors" 
                    onClick={() => setMenuOpen(false)}
                  >
                    <LogIn size={16} /> Se connecter
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 mt-auto">
        <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-8 h-8 bg-white text-[#0066ff] rounded-lg flex items-center justify-center p-1 shadow-md">
                  <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-current" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M 50 25 C 40 10, 10 15, 10 42 C 10 50, 15 58, 25 67 L 50 90 L 75 67 C 85 58, 90 50, 90 42 C 90 15, 60 10, 50 25" />
                    <path d="M 5 52 L 30 52 L 36 43 L 42 59 L 48 31 L 54 71 L 60 45 L 66 57 L 72 52 L 95 52" strokeWidth="10" />
                  </svg>
                </div>
                <span className="text-white font-black text-lg uppercase tracking-tight">sihati</span>
              </div>
              <p className="text-sm text-gray-400">Plateforme de gestion de rendez-vous médicaux à Ouarzazate, Maroc.</p>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-3">Navigation</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/" className="hover:text-white transition-colors">Accueil</Link></li>
                <li><Link to="/doctors" className="hover:text-white transition-colors">Médecins</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-3">Spécialités</h4>
              <ul className="space-y-2 text-sm">
                <li>Médecine Générale</li>
                <li>Dentiste</li>
                <li>Cardiologue</li>
                <li>Pédiatre</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-3">Contact</h4>
              <ul className="space-y-2 text-sm">
                <li>📍 Ouarzazate, Maroc</li>
                <li>📧 contact@sihati.ma</li>
                <li>📞 +212 600 000 000</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-6 text-center text-sm text-gray-500">
            © 2026 Sihati Ouarzazate. Tous droits réservés.
          </div>
        </div>
      </footer>
    </div>
  );
}
