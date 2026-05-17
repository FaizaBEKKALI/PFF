import { Link } from 'react-router-dom';
import { Search, MapPin, Star, Clock, Video, Home, Shield, ArrowRight, Heart, Users, Calendar, Stethoscope, Baby, Eye, Brain } from 'lucide-react';
import { useState, useEffect } from 'react';
import api from '../lib/api';

const specialtyIcons = {
  stethoscope: Stethoscope, heart: Heart, 'heart-pulse': Heart,
  baby: Baby, eye: Eye, brain: Brain, tooth: Shield, scan: Shield, ear: Shield, bone: Shield,
};

const getFallbackAvatar = (doctorName) => {
  const name = doctorName?.toLowerCase() || '';
  const isFemale = name.includes('fatima') || name.includes('khadija') || name.includes('salma') || name.includes('zineb') || name.includes('zahra');
  if (isFemale) {
    return 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=300';
  }
  return 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=300';
};

export default function HomePage() {
  const [doctors, setDoctors] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [search, setSearch] = useState('');
  const [locationQuery, setLocationQuery] = useState('Ouarzazate');

  useEffect(() => {
    api.get('/doctors/top').then(r => setDoctors(r.data)).catch(() => {});
    api.get('/specialties').then(r => setSpecialties(r.data)).catch(() => {});
  }, []);

  return (
    <div className="bg-white">
      
      {/* 1. Sihati Style Premium Hero Section with Real Photo Background */}
      <section 
        className="relative py-28 lg:py-40 bg-cover bg-center overflow-hidden flex items-center min-h-[500px]"
        style={{ 
          backgroundImage: `linear-gradient(to right, rgba(11, 40, 77, 0.88), rgba(13, 28, 48, 0.75)), url('https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=1200')` 
        }}
      >
        <div className="absolute inset-0 bg-[#0066ff]/10 mix-blend-overlay pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full text-center flex flex-col items-center">
          <div className="max-w-4xl animate-fade-in-up flex flex-col items-center">
            
            {/* Centered Headline in beautiful clear layout */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black leading-tight mb-8 tracking-tight max-w-3xl text-white">
              Réservez une consultation physique ou vidéo <br />
              <span className="text-blue-300">chez un professionnel de santé</span>
            </h1>

            {/* Split Search Bar matching screenshot */}
            <div className="w-full max-w-3xl bg-white p-2 rounded-3xl sm:rounded-full shadow-2xl flex flex-col sm:flex-row items-center gap-2 border border-gray-100/50">
              {/* Field 1: Nom, spécialité... */}
              <div className="flex-1 w-full relative border-b sm:border-b-0 sm:border-r border-gray-100 py-1">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Nom, spécialité, établissement..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 rounded-full text-slate-800 bg-transparent focus:outline-none text-xs font-semibold placeholder:text-slate-400"
                />
              </div>

              {/* Field 2: Où ? */}
              <div className="w-full sm:w-60 relative py-1">
                <MapPin size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0066ff]" />
                <input
                  type="text"
                  placeholder="Où ?"
                  value={locationQuery}
                  onChange={(e) => setLocationQuery(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 rounded-full text-slate-800 bg-transparent focus:outline-none text-xs font-semibold placeholder:text-slate-400"
                />
              </div>

              {/* Search button in matching blue */}
              <Link
                to={`/doctors?search=${search}&city=${locationQuery}`}
                className="w-full sm:w-auto px-8 py-3 bg-[#0066ff] hover:bg-[#0052cc] text-white rounded-2xl sm:rounded-full font-bold text-xs transition-all shadow-md flex items-center justify-center gap-1.5 uppercase tracking-wider"
              >
                Rechercher
              </Link>
            </div>

          </div>
        </div>
      </section>

      {/* 2. Sihati en quelques chiffres Statistics Banner */}
      <section className="bg-[#0066ff] text-white py-8 relative shadow-inner">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
          <h2 className="text-lg sm:text-xl font-bold tracking-wide mb-6">
            sihati en quelques <span className="underline decoration-wavy decoration-blue-200">chiffres</span>
          </h2>
          
          <div className="flex flex-col sm:flex-row justify-center items-center gap-12 sm:gap-24 w-full">
            
            {/* Centers */}
            <div className="flex flex-col items-center">
              <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center mb-2.5 border border-white/20">
                <Home size={24} className="text-white" />
              </div>
              <p className="text-3xl font-black tracking-tight">2 784</p>
              <p className="text-xs text-blue-100 font-semibold mt-1">Centres de soins</p>
            </div>

            {/* Doctors */}
            <div className="flex flex-col items-center">
              <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center mb-2.5 border border-white/20">
                <Stethoscope size={24} className="text-white" />
              </div>
              <p className="text-3xl font-black tracking-tight">8 535</p>
              <p className="text-xs text-blue-100 font-semibold mt-1">Praticiens</p>
            </div>

            {/* Patients */}
            <div className="flex flex-col items-center">
              <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center mb-2.5 border border-white/20">
                <Users size={24} className="text-white" />
              </div>
              <p className="text-3xl font-black tracking-tight">13 598 779</p>
              <p className="text-xs text-blue-100 font-semibold mt-1">Patients l'utilisent déjà !</p>
            </div>

          </div>
        </div>
      </section>

      {/* 3. Specialties List */}
      <section id="specialties" className="py-16 lg:py-24 bg-white border-b border-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 mb-3">Nos Spécialités</h2>
            <p className="text-gray-500 max-w-xl mx-auto text-sm">Trouvez le spécialiste qu'il vous faut parmi nos nombreuses spécialités médicales</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {specialties.map((spec) => {
              const Icon = specialtyIcons[spec.icon] || Stethoscope;
              return (
                <Link
                  key={spec.id}
                  to={`/doctors?specialty_id=${spec.id}`}
                  className="group flex flex-col items-center gap-3 p-6 rounded-2xl border border-gray-100 hover:border-[#0066ff] hover:bg-[#0066ff]/5 transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="w-14 h-14 bg-blue-50 group-hover:bg-[#0066ff]/20 rounded-2xl flex items-center justify-center transition-colors">
                    <Icon size={24} className="text-[#0066ff]" />
                  </div>
                  <span className="text-sm font-semibold text-gray-700 text-center">{spec.name_fr}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Top Doctors */}
      <section className="py-16 lg:py-24 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900 mb-2">Médecins recommandés</h2>
              <p className="text-gray-500 text-sm">Prenez rendez-vous avec nos professionnels de confiance</p>
            </div>
            <Link to="/doctors" className="hidden sm:flex items-center gap-2 text-[#0066ff] font-bold hover:text-blue-700 transition-colors text-sm">
              Voir tous <ArrowRight size={18} />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {doctors.map((doc) => (
              <Link
                key={doc.id}
                to={`/doctors/${doc.id}`}
                className="group bg-white rounded-3xl overflow-hidden border border-gray-100 hover:border-[#0066ff] hover:shadow-xl transition-all duration-300 hover:-translate-y-1.5 flex flex-col"
              >
                <div className="relative h-40 bg-[#0066ff]/10 flex items-center justify-center overflow-hidden">
                  {doc.user?.avatar ? (
                    <img 
                      src={doc.user.avatar} 
                      alt={doc.user.name} 
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = getFallbackAvatar(doc.user?.name);
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                    />
                  ) : (
                    <div className="w-18 h-18 bg-white text-[#0066ff] rounded-2xl flex items-center justify-center font-black text-2xl shadow-md">
                      {doc.user?.name?.[0]}
                    </div>
                  )}

                  {doc.video_consultation && (
                    <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 bg-black/40 backdrop-blur-md rounded-full text-white text-[10px] font-bold">
                      <Video size={10} /> Vidéo
                    </div>
                  )}
                </div>
                
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-extrabold text-gray-900 group-hover:text-[#0066ff] transition-colors leading-tight">{doc.user?.name}</h3>
                    <p className="text-xs text-[#0066ff] font-semibold mt-1 capitalize">{doc.specialty?.name_fr}</p>
                    
                    <div className="flex items-center gap-1 mt-2.5 mb-4">
                      <Star size={13} className="text-amber-400 fill-amber-400" />
                      <span className="text-xs font-bold text-gray-700">{doc.rating}</span>
                      <span className="text-[10px] text-gray-400">({doc.total_reviews} avis)</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-gray-50 pt-3">
                    <span className="flex items-center gap-1 text-[10px] text-gray-400 font-medium">
                      <MapPin size={11} className="text-[#0066ff]" /> Ouarzazate
                    </span>
                    <span className="text-xs font-black text-[#0066ff]">{doc.consultation_fee} MAD</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Sihati Style "Nos services" Section (3-Column Layout from Screenshot) */}
      <section className="py-16 lg:py-24 bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-16">
            <h2 className="text-3xl font-black text-gray-900">Nos services</h2>
            <div className="w-12 h-1 bg-[#0066ff] mx-auto mt-4 rounded-full" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-12">
            
            {/* Service 1 */}
            <div className="flex flex-col items-center text-center px-4">
              <div className="h-44 flex items-center justify-center mb-6">
                <img 
                  src="https://images.unsplash.com/photo-1579684389782-64d84b5e905d?auto=format&fit=crop&q=80&w=200" 
                  alt="Trouvez votre professionnel" 
                  className="w-32 h-32 object-cover rounded-full border-4 border-blue-50 shadow-lg"
                />
              </div>
              <h3 className="text-base font-extrabold text-gray-900 mb-3 leading-snug">
                Trouvez votre professionnel de santé en 1 clic
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed mb-6 max-w-sm">
                Vous pouvez effectuer une recherche d'un médecin ou d'un professionnel de santé, autour de votre position géographique ou dans votre ville, avec le nom du praticien, sa spécialité ou le nom de l'établissement.
              </p>
              <Link 
                to="/doctors" 
                className="px-6 py-2.5 bg-[#0066ff] hover:bg-[#0052cc] text-white text-[11px] font-extrabold rounded-full transition-all shadow-md shadow-blue-100 uppercase tracking-wide"
              >
                Rechercher
              </Link>
            </div>

            {/* Service 2 */}
            <div className="flex flex-col items-center text-center px-4">
              <div className="h-44 flex items-center justify-center mb-6">
                <img 
                  src="https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&q=80&w=200" 
                  alt="Réservez votre rdv" 
                  className="w-32 h-32 object-cover rounded-full border-4 border-blue-50 shadow-lg"
                />
              </div>
              <h3 className="text-base font-extrabold text-gray-900 mb-3 leading-snug">
                Réservez votre rendez-vous en ligne
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed mb-6 max-w-sm">
                En fonction de votre disponibilité, vous pouvez réserver en ligne votre rendez-vous avec le médecin ou le professionnel de santé de votre choix.
              </p>
              <Link 
                to="/doctors" 
                className="px-6 py-2.5 bg-[#0066ff] hover:bg-[#0052cc] text-white text-[11px] font-extrabold rounded-full transition-all shadow-md shadow-blue-100 uppercase tracking-wide"
              >
                prendre RDV
              </Link>
            </div>

            {/* Service 3 */}
            <div className="flex flex-col items-center text-center px-4">
              <div className="h-44 flex items-center justify-center mb-6">
                <img 
                  src="https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=200" 
                  alt="Consultez" 
                  className="w-32 h-32 object-cover rounded-full border-4 border-blue-50 shadow-lg"
                />
              </div>
              <h3 className="text-base font-extrabold text-gray-900 mb-3 leading-snug">
                Effectuez votre consultation en ligne ou en cabinet
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed mb-6 max-w-sm">
                Vous pouvez effectuer votre consultation à votre convenance, en ligne ou dans le centre de soins de votre choix. De plus votre médecin aura accès à l'intégralité de votre dossier médical en ligne, c'est fini la paperasse !
              </p>
              <Link 
                to="/doctors" 
                className="px-6 py-2.5 bg-[#0066ff] hover:bg-[#0052cc] text-white text-[11px] font-extrabold rounded-full transition-all shadow-md shadow-blue-100 uppercase tracking-wide"
              >
                prendre RDV
              </Link>
            </div>

          </div>

        </div>
      </section>

      {/* 6. Join Platform CTA */}
      <section className="py-16 lg:py-24 bg-gradient-to-br from-[#0b284d] to-[#01112b] text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-extrabold mb-4">Vous êtes médecin ?</h2>
          <p className="text-slate-300 text-sm mb-8">Rejoignez notre réseau et simplifiez la prise de rendez-vous pour vos patients.</p>
          <Link 
            to="/register?role=doctor" 
            className="inline-flex items-center gap-2 px-8 py-4 bg-white text-[#0b284d] rounded-full font-bold hover:bg-blue-50 transition-all shadow-xl text-xs uppercase tracking-wider"
          >
            Inscrivez-vous gratuitement <ArrowRight size={16} />
          </Link>
        </div>
      </section>

    </div>
  );
}
