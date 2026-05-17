import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, User, Phone, UserPlus, ArrowLeft } from 'lucide-react';
import useAuthStore from '../stores/authStore';
import api from '../lib/api';

export default function RegisterPage() {
  const [role, setRole] = useState('patient');
  const [showPass, setShowPass] = useState(false);
  const [specialties, setSpecialties] = useState([]);
  const [form, setForm] = useState({
    name: '', email: '', password: '', password_confirmation: '',
    phone: '', city: 'Ouarzazate', role: 'patient',
    specialty_id: '', description: '', consultation_fee: '', cin: '',
    date_of_birth: '', gender: '',
  });
  const { register, loading, error } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/specialties').then(r => setSpecialties(r.data)).catch(() => {});
  }, []);

  const update = (key, val) => setForm({ ...form, [key]: val });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = await register({ ...form, role });
      const r = data.user.role;
      navigate(r === 'doctor' ? '/doctor' : '/patient');
    } catch {}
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
              Rejoignez notre réseau de santé et facilitez vos démarches médicales.
            </h2>
            <p className="text-sm text-blue-100/90 font-medium leading-relaxed">
              Créez votre compte en quelques instants pour réserver vos consultations ou gérer votre patientèle.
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

      {/* Right Panel: Register Form */}
      <div className="col-span-12 lg:col-span-7 flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8 py-12 bg-white min-h-screen relative">
        {/* Back Link on Mobile */}
        <Link 
          to="/" 
          className="lg:hidden absolute top-6 left-6 flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#0066ff] transition-colors uppercase tracking-wider"
        >
          <ArrowLeft size={14} /> Retour
        </Link>

        {/* Small Logo for Mobile */}
        <div className="lg:hidden flex items-center gap-3.5 mb-8">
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
        <div className="w-full max-w-lg animate-fade-in-up">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-black text-[#0066ff] tracking-tight flex items-center justify-center gap-2 mb-1.5">
              Inscription <UserPlus size={26} className="text-[#0066ff] stroke-[2.5]" />
            </h1>
            <p className="text-slate-500 text-sm font-medium">Créez votre compte gratuitement</p>
          </div>

          <div className="bg-white rounded-2xl">
            {/* Role selector */}
            <div className="flex gap-2 mb-6 p-1.5 bg-slate-100 rounded-2xl">
              {[
                { value: 'patient', label: '🧑 Patient' },
                { value: 'doctor', label: '👨‍⚕️ Médecin' },
              ].map((r) => (
                <button
                  key={r.value} type="button"
                  onClick={() => { setRole(r.value); update('role', r.value); }}
                  className={`flex-1 py-3 rounded-xl text-xs font-bold transition-all uppercase tracking-wider cursor-pointer ${
                    role === r.value 
                      ? 'bg-white shadow-md text-[#0066ff]' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>

            {error && (
              <div className="mb-5 p-4 bg-red-50 border border-red-100 rounded-2xl text-xs font-semibold text-red-600 animate-pulse-soft">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Nom complet</label>
                <div className="relative">
                  <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input 
                    type="text" required value={form.name} onChange={(e) => update('name', e.target.value)}
                    className="w-full pl-11 pr-4 py-3.5 border border-slate-200 focus:border-[#0066ff] rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/10 text-sm font-medium transition-all placeholder:text-slate-400/80" 
                    placeholder="Votre nom complet" 
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Email</label>
                <div className="relative">
                  <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input 
                    type="email" required value={form.email} onChange={(e) => update('email', e.target.value)}
                    className="w-full pl-11 pr-4 py-3.5 border border-slate-200 focus:border-[#0066ff] rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/10 text-sm font-medium transition-all placeholder:text-slate-400/80" 
                    placeholder="votre@email.com" 
                  />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Téléphone</label>
                <div className="relative">
                  <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input 
                    type="tel" value={form.phone} onChange={(e) => update('phone', e.target.value)}
                    className="w-full pl-11 pr-4 py-3.5 border border-slate-200 focus:border-[#0066ff] rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/10 text-sm font-medium transition-all placeholder:text-slate-400/80" 
                    placeholder="06 00 00 00 00" 
                  />
                </div>
              </div>

              {/* Doctor-specific fields */}
              {role === 'doctor' && (
                <div className="space-y-4 animate-fade-in-up">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Spécialité</label>
                    <select 
                      required value={form.specialty_id} onChange={(e) => update('specialty_id', e.target.value)}
                      className="w-full px-4 py-3.5 border border-slate-200 focus:border-[#0066ff] rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/10 text-sm font-medium bg-white transition-all text-slate-800"
                    >
                      <option value="">Choisir une spécialité</option>
                      {specialties.map(s => <option key={s.id} value={s.id}>{s.name_fr}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Tarif consultation (MAD)</label>
                    <input 
                      type="number" value={form.consultation_fee} onChange={(e) => update('consultation_fee', e.target.value)}
                      className="w-full px-4 py-3.5 border border-slate-200 focus:border-[#0066ff] rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/10 text-sm font-medium transition-all placeholder:text-slate-400/80" 
                      placeholder="200" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Description</label>
                    <textarea 
                      value={form.description} onChange={(e) => update('description', e.target.value)} rows={2}
                      className="w-full px-4 py-3.5 border border-slate-200 focus:border-[#0066ff] rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/10 text-sm font-medium resize-none transition-all placeholder:text-slate-400/80" 
                      placeholder="Décrivez votre parcours..." 
                    />
                  </div>
                </div>
              )}

              {/* Patient-specific fields */}
              {role === 'patient' && (
                <div className="grid grid-cols-2 gap-4 animate-fade-in-up">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Date de naissance</label>
                    <input 
                      type="date" value={form.date_of_birth} onChange={(e) => update('date_of_birth', e.target.value)}
                      className="w-full px-4 py-3.5 border border-slate-200 focus:border-[#0066ff] rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/10 text-sm font-medium transition-all text-slate-800" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Genre</label>
                    <select 
                      value={form.gender} onChange={(e) => update('gender', e.target.value)}
                      className="w-full px-4 py-3.5 border border-slate-200 focus:border-[#0066ff] rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/10 text-sm font-medium bg-white transition-all text-slate-800"
                    >
                      <option value="">Choisir</option>
                      <option value="male">Homme</option>
                      <option value="female">Femme</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Mot de passe</label>
                  <div className="relative">
                    <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input 
                      type={showPass ? 'text' : 'password'} required value={form.password} onChange={(e) => update('password', e.target.value)}
                      className="w-full pl-11 pr-11 py-3.5 border border-slate-200 focus:border-[#0066ff] rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/10 text-sm font-medium transition-all placeholder:text-slate-400/80" 
                      placeholder="Min 8 caractères" 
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
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Confirmer le mot de passe</label>
                  <input 
                    type="password" required value={form.password_confirmation} onChange={(e) => update('password_confirmation', e.target.value)}
                    className="w-full px-4 py-3.5 border border-slate-200 focus:border-[#0066ff] rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-500/10 text-sm font-medium transition-all placeholder:text-slate-400/80" 
                    placeholder="Confirmer" 
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button 
                type="submit" disabled={loading}
                className="w-full py-4 bg-[#00a3ff] hover:bg-[#008fe0] text-white font-extrabold rounded-full transition-all shadow-md shadow-sky-500/10 hover:shadow-lg hover:shadow-sky-500/20 hover:-translate-y-0.5 text-sm uppercase tracking-wider cursor-pointer disabled:opacity-50 disabled:pointer-events-none mt-4"
              >
                {loading ? 'Inscription en cours...' : "S'inscrire"}
              </button>
            </form>

            <p className="text-center text-xs font-bold text-slate-400 mt-8 uppercase tracking-wider">
              Déjà un compte ?{' '}
              <Link to="/login" className="text-[#00a3ff] hover:text-[#008fe0] transition-colors ml-1">
                Se connecter
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
