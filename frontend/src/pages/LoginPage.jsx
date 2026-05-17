import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, LogIn, ArrowLeft } from 'lucide-react';
import useAuthStore from '../stores/authStore';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const { login, loading, error } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = await login(form.email, form.password);
      const role = data.user.role;
      navigate(role === 'admin' ? '/admin' : role === 'doctor' ? '/doctor' : '/patient');
    } catch {}
  };

  const handleQuickFill = (email) => {
    setForm({ email, password: 'password' });
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-white">
      {/* Left Panel: Brand & Background (hidden on mobile, visible on lg) */}
      <div 
        className="hidden lg:flex lg:col-span-5 relative bg-cover bg-center items-center justify-center p-12 overflow-hidden min-h-screen"
        style={{ 
          backgroundImage: `linear-gradient(to right, rgba(11, 40, 77, 0.9), rgba(0, 102, 255, 0.75)), url('https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=1000')` 
        }}
      >
        <div className="absolute inset-0 bg-[#00d2ff]/10 mix-blend-overlay pointer-events-none" />
        
        {/* Content container */}
        <div className="relative z-10 w-full max-w-md flex flex-col justify-between h-full py-8 text-center items-center">
          {/* Logo */}
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 bg-white text-[#0066ff] rounded-2xl flex items-center justify-center p-2 shadow-xl shadow-blue-900/10">
              <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-current" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M 50 25 C 40 10, 10 15, 10 42 C 10 50, 15 58, 25 67 L 50 90 L 75 67 C 85 58, 90 50, 90 42 C 90 15, 60 10, 50 25" />
                <path d="M 5 52 L 30 52 L 36 43 L 42 59 L 48 31 L 54 71 L 60 45 L 66 57 L 72 52 L 95 52" strokeWidth="8" />
              </svg>
            </div>
            <div className="flex flex-col text-left">
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-black uppercase tracking-tight leading-none text-white">sihati</span>
                <span className="bg-white/20 backdrop-blur-md border border-white/25 rounded-md px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-white leading-none">Pro</span>
              </div>
              <span className="text-[10px] text-blue-100 font-bold tracking-wider uppercase mt-1 leading-none">Le soin de confiance</span>
            </div>
          </div>

          {/* Central Message */}
          <div className="my-auto max-w-sm">
            <h2 className="text-2xl font-extrabold text-white leading-snug tracking-tight mb-4">
              La nouvelle solution de gestion de cabinet pour les professionnels de la santé.
            </h2>
            <p className="text-sm text-blue-100/90 font-medium leading-relaxed">
              Planifiez vos rendez-vous, gérez vos dossiers médicaux et communiquez avec vos patients en toute simplicité.
            </p>
          </div>

          {/* Back button */}
          <Link 
            to="/" 
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white hover:bg-blue-50 text-[#0066ff] font-bold rounded-full transition-all duration-300 shadow-lg text-xs uppercase tracking-wider hover:scale-[1.03]"
          >
            <ArrowLeft size={14} /> Retour à la page d'accueil
          </Link>
        </div>
      </div>

      {/* Right Panel: Login Form */}
      <div className="col-span-12 lg:col-span-7 flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8 py-12 bg-white min-h-screen relative">
        {/* Back Link on Mobile */}
        <Link 
          to="/" 
          className="lg:hidden absolute top-6 left-6 flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#0066ff] transition-colors uppercase tracking-wider"
        >
          <ArrowLeft size={14} /> Retour
        </Link>

        {/* Small Logo for Mobile */}
        <div className="lg:hidden flex items-center gap-3.5 mb-10">
          <div className="w-10 h-10 bg-gradient-to-br from-[#0066ff] to-[#0052cc] text-white rounded-xl flex items-center justify-center p-1.5 shadow-md shadow-blue-500/10">
            <svg viewBox="0 0 100 100" className="w-full h-full fill-none stroke-current" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M 50 25 C 40 10, 10 15, 10 42 C 10 50, 15 58, 25 67 L 50 90 L 75 67 C 85 58, 90 50, 90 42 C 90 15, 60 10, 50 25" />
              <path d="M 5 52 L 30 52 L 36 43 L 42 59 L 48 31 L 54 71 L 60 45 L 66 57 L 72 52 L 95 52" strokeWidth="8" />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-black uppercase tracking-tight text-slate-900 leading-none">sihati</span>
            <span className="text-[8px] text-slate-400 font-bold tracking-wider uppercase mt-1 leading-none">Le soin de confiance</span>
          </div>
        </div>

        {/* Form Container */}
        <div className="w-full max-w-md animate-fade-in-up">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-black text-[#0066ff] tracking-tight flex items-center justify-center gap-2 mb-2">
              Connexion <LogIn size={26} className="text-[#0066ff] stroke-[2.5]" />
            </h1>
            <p className="text-slate-500 text-sm font-medium">Accédez à votre espace personnel</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl text-xs font-semibold text-red-600 animate-pulse-soft">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Field */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Adresse e-mail</label>
              <div className="relative">
                <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email" required value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full pl-11 pr-4 py-3.5 border border-slate-200 focus:border-[#0066ff] rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/10 text-sm font-medium transition-all placeholder:text-slate-400/80"
                  placeholder="Adresse e-mail"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">Mot de passe</label>
                <Link to="#" className="text-xs font-bold text-slate-400 hover:text-[#0066ff] transition-colors">
                  Mot de passe oublié ?
                </Link>
              </div>
              <div className="relative">
                <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPass ? 'text' : 'password'} required value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full pl-11 pr-11 py-3.5 border border-slate-200 focus:border-[#0066ff] rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/10 text-sm font-medium transition-all placeholder:text-slate-400/80"
                  placeholder="Entrez votre mot de passe"
                />
                <button 
                  type="button" 
                  onClick={() => setShowPass(!showPass)} 
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Remember Me Checkbox */}
            <div className="flex items-center">
              <input
                id="remember_me"
                type="checkbox"
                className="w-4 h-4 text-[#0066ff] border-slate-300 rounded focus:ring-blue-500"
              />
              <label htmlFor="remember_me" className="ml-2.5 text-xs font-semibold text-slate-600 cursor-pointer select-none">
                Rester connecté à votre compte
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit" disabled={loading}
              className="w-full py-4 bg-[#00a3ff] hover:bg-[#008fe0] text-white font-extrabold rounded-full transition-all shadow-md shadow-sky-500/10 hover:shadow-lg hover:shadow-sky-500/20 hover:-translate-y-0.5 text-sm uppercase tracking-wider cursor-pointer disabled:opacity-50 disabled:pointer-events-none mt-2"
            >
              {loading ? 'Connexion en cours...' : 'Connexion'}
            </button>
          </form>

          {/* Quick Demo Fill Accounts (retained but styled beautifully) */}
          <div className="mt-8 p-4 bg-slate-50 border border-slate-100 rounded-2xl">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2.5">Accès rapide démonstration :</p>
            <div className="grid grid-cols-1 gap-2">
              {[
                { label: 'Admin', email: 'admin@tabib.ma' },
                { label: 'Médecin', email: 'doctor1@tabib.ma' },
                { label: 'Patient', email: 'patient1@tabib.ma' }
              ].map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => handleQuickFill(acc.email)}
                  className="w-full text-left px-3.5 py-2.5 bg-white hover:bg-slate-150 border border-slate-200/60 rounded-xl text-xs font-semibold text-slate-600 transition-colors flex justify-between cursor-pointer"
                >
                  <span><strong>{acc.label}:</strong> {acc.email}</span>
                  <span className="text-slate-400">password</span>
                </button>
              ))}
            </div>
          </div>

          <p className="text-center text-xs font-bold text-slate-400 mt-8 uppercase tracking-wider">
            Vous n'avez pas de compte ?{' '}
            <Link to="/register" className="text-[#00a3ff] hover:text-[#008fe0] transition-colors ml-1">
              Créer un compte
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
