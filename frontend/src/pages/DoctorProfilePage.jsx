import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Star, MapPin, Video, Home, Clock, Shield, Calendar, ChevronDown, Phone, MessageSquare, Compass, ArrowRight, Check } from 'lucide-react';
import api from '../lib/api';
import useAuthStore from '../stores/authStore';

const getFallbackAvatar = (doctorName) => {
  const name = doctorName?.toLowerCase() || '';
  const isFemale = name.includes('fatima') || name.includes('khadija') || name.includes('salma') || name.includes('zineb') || name.includes('zahra');
  if (isFemale) {
    return 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=300';
  }
  return 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=300';
};

export default function DoctorProfilePage() {
  const { id } = useParams();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  
  const [doctor, setDoctor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Custom interactive states
  const [showNumber, setShowNumber] = useState(false);
  const [showSchedulesDropdown, setShowSchedulesDropdown] = useState(false);
  const [selectedMotive, setSelectedMotive] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [bookingStep, setBookingStep] = useState(1); // 1: Motive, 2: Date & Slot, 3: Success
  const [bookingLoading, setBookingLoading] = useState(false);

  // Hardcoded consulting motives
  const motives = ['Contrôle', 'Intervention chirurgicale', 'Première consultation'];

  useEffect(() => {
    Promise.all([
      api.get(`/doctors/${id}`),
      api.get(`/doctors/${id}/reviews`),
    ]).then(([docRes, revRes]) => {
      setDoctor(docRes.data);
      setReviews(revRes.data.data || []);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  // Fetch slots when date is selected
  useEffect(() => {
    if (!selectedDate || !doctor) return;
    api.get(`/doctors/${doctor.id}/slots`, { params: { date: selectedDate } })
      .then(r => setAvailableSlots(r.data || []))
      .catch(() => setAvailableSlots([]));
  }, [selectedDate, doctor]);

  const handleStartChat = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      const { data } = await api.post('/chats', { doctor_id: doctor.id });
      navigate('/patient/chat');
    } catch (err) {
      console.error(err);
      alert('Impossible d\'ouvrir la discussion.');
    }
  };

  const handleBookAppointment = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!selectedMotive || !selectedDate || !selectedSlot) {
      alert('Veuillez compléter toutes les étapes.');
      return;
    }

    setBookingLoading(true);
    try {
      await api.post('/appointments', {
        doctor_id: doctor.id,
        appointment_date: selectedDate,
        appointment_time: selectedSlot,
        type: 'cabinet',
        reason: selectedMotive,
      });
      setBookingStep(3); // success step
    } catch (err) {
      console.error(err);
      alert('Erreur lors de la réservation. Veuillez réessayer.');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="animate-pulse space-y-4">
        <div className="h-48 bg-gray-200 rounded-3xl"></div>
        <div className="h-6 bg-gray-200 rounded w-1/3"></div>
        <div className="h-4 bg-gray-100 rounded w-2/3"></div>
      </div>
    </div>
  );

  if (!doctor) return <div className="text-center py-20 text-gray-400">Médecin introuvable</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      
      {/* 2-Column Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Doctor Profile details & Styled map */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-xl shadow-gray-100/50">
            
            {/* Styled interactive map block */}
            <div className="relative h-64 bg-slate-100 overflow-hidden">
              <div className="absolute inset-0 bg-cover bg-center filter saturate-[0.8] opacity-90" 
                style={{ backgroundImage: `url('https://maps.googleapis.com/maps/api/staticmap?center=30.9328,-6.9208&zoom=14&size=800x400&key=')` }} 
              />
              {/* Simulated Map Visual fallback */}
              <div className="absolute inset-0 bg-gradient-to-tr from-sky-50/70 to-emerald-50/40 flex items-center justify-center">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
                  <div className="w-10 h-10 bg-primary-500 rounded-full border-4 border-white shadow-xl animate-bounce-soft flex items-center justify-center mx-auto">
                    <MapPin className="text-white" size={18} />
                  </div>
                  <span className="text-[10px] font-bold text-primary-700 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full shadow-md mt-2 block border border-primary-100">
                    Cabinet {doctor.user?.name}
                  </span>
                </div>
              </div>

              {/* Itinerary Button */}
              <a 
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(doctor.cabinet_address || 'Ouarzazate')}`}
                target="_blank"
                rel="noreferrer"
                className="absolute top-4 right-4 flex items-center gap-1.5 px-4 py-2.5 bg-[#009bda] text-white rounded-xl text-xs font-semibold hover:bg-[#0082b8] transition-all shadow-lg hover:-translate-y-0.5"
              >
                <Compass size={14} />
                Itinéraire
              </a>
            </div>

            {/* Content Details */}
            <div className="px-6 pb-6 relative">
              {/* Doctor Avatar overlapping the map border */}
              <div className="absolute -top-12 left-6">
                {doctor.user?.avatar ? (
                  <img 
                    src={doctor.user.avatar} 
                    alt={doctor.user.name} 
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = getFallbackAvatar(doctor.user?.name);
                    }}
                    className="w-24 h-24 object-cover rounded-3xl shadow-xl border-4 border-white" 
                  />
                ) : (
                  <div className="w-24 h-24 bg-white rounded-3xl shadow-xl flex items-center justify-center text-4xl font-extrabold text-primary-500 border-4 border-white">
                    {doctor.user?.name?.[0]}
                  </div>
                )}
              </div>

              <div className="pt-16">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">{doctor.user?.name}</h1>
                <p className="text-[#0066ff] font-semibold text-sm mt-1 capitalize">{doctor.specialty?.name_fr}</p>

                {/* Sub-specialties or description summary */}
                <p className="text-gray-400 text-xs mt-1.5">Médecin inscrit au Conseil de l'Ordre National</p>

                {/* Direct Action Buttons matching style */}
                <div className="flex flex-wrap gap-3 mt-6 border-b border-gray-50 pb-6">
                  
                  {/* Phone reveal button */}
                  <button 
                    onClick={() => setShowNumber(!showNumber)}
                    className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 hover:border-primary-400 text-gray-700 hover:text-primary-600 rounded-xl text-xs font-bold transition-all bg-white"
                  >
                    <Phone size={14} className="text-gray-400 group-hover:text-primary-500" />
                    {showNumber ? doctor.user?.phone || '06 00 00 00 00' : 'Afficher le numéro'}
                  </button>

                  {/* Schedules Dropdown */}
                  <div className="relative">
                    <button 
                      onClick={() => setShowSchedulesDropdown(!showSchedulesDropdown)}
                      className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 hover:border-primary-400 text-gray-700 hover:text-primary-600 rounded-xl text-xs font-bold transition-all bg-white"
                    >
                      <Clock size={14} className="text-gray-400" />
                      Horaires
                      <ChevronDown size={12} className={`text-gray-400 transition-transform ${showSchedulesDropdown ? 'rotate-180' : ''}`} />
                    </button>

                    {showSchedulesDropdown && (
                      <div className="absolute left-0 mt-2 w-56 bg-white rounded-2xl border border-gray-100 shadow-xl p-3 z-30 space-y-1.5">
                        <p className="font-bold text-gray-800 text-xs px-2 pb-1 border-b border-gray-50">Heures d'ouverture</p>
                        {doctor.schedules?.length === 0 ? (
                          <p className="text-gray-400 text-xs p-2">Non renseigné</p>
                        ) : (
                          doctor.schedules?.map((s) => (
                            <div key={s.id} className="flex justify-between text-xs px-2 py-1 text-gray-600">
                              <span className="capitalize">{s.day_of_week}</span>
                              <span className="font-semibold">{s.start_time.slice(0,5)} - {s.end_time.slice(0,5)}</span>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>

                  {/* Espace Chat Button */}
                  <button 
                    onClick={handleStartChat}
                    className="flex items-center gap-2 px-5 py-2.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl text-xs font-bold transition-all ml-auto"
                  >
                    <MessageSquare size={14} />
                    Discuter avec le médecin
                  </button>
                </div>

                {/* Additional Info Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
                  {[
                    { label: 'Note moyenne', value: `${doctor.rating} / 5`, color: 'text-amber-500', icon: Star },
                    { label: 'Avis patients', value: `${reviews.length} retours`, color: 'text-[#0066ff]', icon: Compass },
                    { label: 'Expérience', value: `${doctor.experience_years} ans`, color: 'text-emerald-500', icon: Shield },
                    { label: 'Consultation', value: `${doctor.consultation_fee} MAD`, color: 'text-violet-600', icon: Calendar },
                  ].map((stat, i) => (
                    <div key={i} className="bg-gray-50/50 rounded-2xl p-3 text-center border border-gray-50">
                      <stat.icon size={16} className={`${stat.color} mx-auto mb-1.5`} />
                      <p className={`font-bold text-sm text-gray-900`}>{stat.value}</p>
                      <p className="text-[10px] text-gray-400 mt-0.5">{stat.label}</p>
                    </div>
                  ))}
                </div>

                {/* Address block matching design */}
                <div className="mt-6 bg-blue-50/30 border border-blue-50 rounded-2xl p-4 flex gap-3 items-start">
                  <MapPin className="text-[#0066ff] mt-0.5" size={16} />
                  <div>
                    <p className="font-bold text-gray-800 text-xs">Adresse de consultation :</p>
                    <p className="text-gray-600 text-xs mt-1 leading-relaxed">{doctor.cabinet_address || 'Ouarzazate, Centre Ville, Maroc'}</p>
                  </div>
                </div>

              </div>
            </div>

          </div>

          {/* About Section */}
          {doctor.description && (
            <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 mb-3 flex items-center gap-2">
                <Shield size={18} className="text-[#0066ff]" />
                Présentation du praticien
              </h2>
              <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">{doctor.description}</p>
            </div>
          )}

          {/* Reviews Patient list */}
          <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Avis Patients ({reviews.length})</h2>
            {reviews.length === 0 ? (
              <p className="text-gray-400 text-xs">Aucun avis rédigé pour l'instant.</p>
            ) : (
              <div className="space-y-4">
                {reviews.map((rev) => (
                  <div key={rev.id} className="border-b border-gray-50 pb-4 last:border-0">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 font-bold text-xs">
                        {rev.patient?.user?.name?.[0]}
                      </div>
                      <span className="font-semibold text-xs text-gray-800">{rev.patient?.user?.name}</span>
                      <div className="flex ml-auto">
                        {[1, 2, 3, 4, 5].map(s => (
                          <Star key={s} size={11} className={s <= rev.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-200'} />
                        ))}
                      </div>
                    </div>
                    {rev.comment && <p className="text-xs text-gray-500 mt-1 pl-10 leading-relaxed">{rev.comment}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Right Column: "Prenez RENDEZ-VOUS en ligne" Direct booking Widget */}
        <div>
          <div className="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden sticky top-24">
            
            {/* Widget Royal Blue Header */}
            <div className="bg-[#0066ff] text-white p-5 flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                <Calendar size={20} className="text-white" />
              </div>
              <div>
                <p className="text-xs opacity-90 uppercase font-semibold tracking-wider">Consultation</p>
                <h3 className="font-extrabold text-sm sm:text-base leading-tight">Prenez RENDEZ-VOUS en ligne</h3>
              </div>
            </div>

            <div className="p-5">
              
              {/* Step 1: Motive Selection */}
              {bookingStep === 1 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-5 h-5 bg-[#0066ff] text-white text-[10px] font-bold rounded-full flex items-center justify-center">1</span>
                    <p className="text-xs font-bold text-gray-700">Choisissez votre motif de consultation :</p>
                  </div>
                  
                  <div className="space-y-2">
                    {motives.map((motive, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setSelectedMotive(motive);
                          setBookingStep(2);
                        }}
                        className={`w-full p-4 text-left border rounded-2xl text-xs font-semibold transition-all flex items-center justify-between group ${
                          selectedMotive === motive 
                            ? 'border-[#0066ff] bg-[#0066ff]/5 text-[#0052cc]' 
                            : 'border-gray-100 hover:border-blue-300 bg-white text-gray-700 hover:bg-gray-50/50'
                        }`}
                      >
                        <span>{motive}</span>
                        <ArrowRight size={14} className="text-gray-400 group-hover:text-[#0066ff] transition-transform group-hover:translate-x-1" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 2: Date & Slot Selection */}
              {bookingStep === 2 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 bg-[#0066ff] text-white text-[10px] font-bold rounded-full flex items-center justify-center">2</span>
                      <p className="text-xs font-bold text-gray-700">Date & Heure :</p>
                    </div>
                    <button 
                      onClick={() => setBookingStep(1)} 
                      className="text-[10px] text-gray-400 hover:text-gray-600 font-semibold"
                    >
                      Modifier le motif
                    </button>
                  </div>

                  <p className="text-[11px] text-[#0052cc] bg-[#0066ff]/5 p-2 px-3 rounded-xl font-medium">
                    Motif : <span className="font-bold">{selectedMotive}</span>
                  </p>

                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">Sélectionner une date</label>
                      <input 
                        type="date"
                        value={selectedDate}
                        min={new Date().toISOString().split('T')[0]}
                        onChange={(e) => {
                          setSelectedDate(e.target.value);
                          setSelectedSlot('');
                        }}
                        className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#0066ff] text-gray-700"
                      />
                    </div>

                    {selectedDate && (
                      <div>
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1.5">Créneaux horaires disponibles</label>
                        {availableSlots.length === 0 ? (
                          <p className="text-gray-400 text-xs py-4 text-center">Aucun créneau disponible pour ce jour.</p>
                        ) : (
                          <div className="grid grid-cols-3 gap-2">
                            {availableSlots.map((slot) => (
                              <button
                                key={slot}
                                type="button"
                                onClick={() => setSelectedSlot(slot)}
                                className={`p-2.5 rounded-xl text-xs font-semibold text-center border transition-all ${
                                  selectedSlot === slot 
                                    ? 'bg-[#0066ff] text-white border-[#0066ff] shadow-md shadow-[#0066ff]/20'
                                    : 'bg-white text-gray-700 border-gray-100 hover:border-primary-300'
                                }`}
                              >
                                {slot}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <button
                    onClick={handleBookAppointment}
                    disabled={!selectedDate || !selectedSlot || bookingLoading}
                    className="w-full py-3.5 bg-gradient-to-r from-[#0066ff] to-blue-500 text-white text-center rounded-2xl font-bold text-xs hover:shadow-lg hover:shadow-[#0066ff]/20 transition-all mt-6 disabled:opacity-50"
                  >
                    {bookingLoading ? 'Réservation...' : 'Confirmer le rendez-vous'}
                  </button>
                </div>
              )}

              {/* Step 3: Success booking */}
              {bookingStep === 3 && (
                <div className="text-center py-8 space-y-4">
                  <div className="w-14 h-14 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-inner">
                    <Check size={28} />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-gray-900 text-base">Rendez-vous réservé !</h4>
                    <p className="text-gray-500 text-xs mt-1 max-w-xs mx-auto leading-relaxed">
                      Votre demande de rendez-vous a bien été transmise à {doctor.user?.name}.
                    </p>
                  </div>
                  
                  <div className="bg-gray-50 rounded-2xl p-3 border border-gray-100 text-left space-y-1.5 max-w-xs mx-auto">
                    <div className="flex justify-between text-xs text-gray-600">
                      <span>Praticien :</span>
                      <span className="font-semibold text-gray-800">{doctor.user?.name}</span>
                    </div>
                    <div className="flex justify-between text-xs text-gray-600">
                      <span>Date :</span>
                      <span className="font-semibold text-gray-800">{new Date(selectedDate).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between text-xs text-gray-600">
                      <span>Heure :</span>
                      <span className="font-semibold text-gray-800">{selectedSlot}</span>
                    </div>
                  </div>

                  <div className="pt-4 flex gap-2 justify-center">
                    <Link
                      to="/patient/appointments"
                      className="px-4 py-2.5 bg-[#0066ff] text-white rounded-xl text-xs font-bold hover:bg-[#0052cc] transition-all shadow-md"
                    >
                      Mes Rendez-vous
                    </Link>
                    <button
                      onClick={() => {
                        setSelectedMotive('');
                        setSelectedDate('');
                        setSelectedSlot('');
                        setBookingStep(1);
                      }}
                      className="px-4 py-2.5 border border-gray-200 hover:bg-gray-50 text-gray-600 rounded-xl text-xs font-bold transition-all"
                    >
                      Autre RDV
                    </button>
                  </div>
                </div>
              )}

            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
