import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, MapPin, Star, Filter, Video } from 'lucide-react';
import api from '../lib/api';

const getFallbackAvatar = (doctorName) => {
  const name = doctorName?.toLowerCase() || '';
  const isFemale = name.includes('fatima') || name.includes('khadija') || name.includes('salma') || name.includes('zineb') || name.includes('zahra');
  if (isFemale) {
    return 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=300';
  }
  return 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=300';
};

export default function DoctorsPage() {
  const [searchParams] = useSearchParams();
  const [doctors, setDoctors] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    specialty_id: searchParams.get('specialty_id') || '',
  });

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
      const { data } = await api.get('/doctors', { params });
      setDoctors(Array.isArray(data) ? data : (data.data || []));
    } catch (err) {}
    setLoading(false);
  };

  useEffect(() => {
    api.get('/specialties').then(r => setSpecialties(r.data));
  }, []);

  useEffect(() => {
    fetchDoctors();
  }, [filters]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      {/* Search Header */}
      <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-sm mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex-1 w-full relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher par nom, spécialité..."
            value={filters.search}
            onChange={(e) => setFilters(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl text-xs focus:outline-none focus:ring-2 focus:ring-[#0066ff] text-gray-700 font-medium"
          />
        </div>
        <div className="w-full md:w-64">
          <select
            value={filters.specialty_id}
            onChange={(e) => setFilters({ ...filters, specialty_id: e.target.value })}
            className="w-full p-3 py-3.5 bg-gray-50 border border-gray-100 rounded-2xl text-xs focus:outline-none focus:ring-2 focus:ring-[#0066ff] text-gray-700 font-semibold"
          >
            <option value="">Toutes les spécialités</option>
            {specialties.map((spec) => (
              <option key={spec.id} value={spec.id}>{spec.name_fr}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Directory Listings */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-gray-50 border border-gray-100 rounded-3xl h-48 animate-pulse flex items-center justify-center text-gray-300 font-bold text-xs">
              Chargement des professionnels...
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
          {doctors.map((doc) => (
            <Link key={doc.id} to={`/doctors/${doc.id}`}
              className="group bg-white rounded-2xl border border-gray-100 hover:border-[#0066ff] hover:shadow-xl transition-all duration-300 p-6 hover:-translate-y-1 flex flex-col justify-between">
              <div>
                <div className="flex items-start gap-4 mb-4">
                  {doc.user?.avatar ? (
                    <img 
                      src={doc.user.avatar} 
                      alt={doc.user.name} 
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = getFallbackAvatar(doc.user?.name);
                      }}
                      className="w-14 h-14 object-cover rounded-xl shadow-inner border border-gray-100/50" 
                    />
                  ) : (
                    <div className="w-14 h-14 bg-blue-50 text-[#0066ff] rounded-xl flex items-center justify-center font-bold text-xl">{doc.user?.name?.[0]}</div>
                  )}
                  <div>
                    <h3 className="font-extrabold text-gray-900 group-hover:text-[#0066ff] transition-colors text-sm sm:text-base leading-snug">{doc.user?.name}</h3>
                    <p className="text-xs text-[#0066ff] font-bold mt-0.5 capitalize">{doc.specialty?.name_fr}</p>
                    <div className="flex items-center gap-1 mt-1.5">
                      <Star size={13} className="text-amber-400 fill-amber-400" />
                      <span className="text-xs font-bold text-gray-700">{doc.rating}</span>
                      <span className="text-[10px] text-gray-400">({doc.total_reviews} avis)</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 border-t border-gray-50 pt-3.5 mt-3 text-xs text-gray-500 font-medium">
                  <div className="flex items-center gap-1.5">
                    <MapPin size={13} className="text-[#0066ff]" />
                    <span className="truncate">{doc.cabinet_address || 'Ouarzazate, Centre Ville, Maroc'}</span>
                  </div>
                  {doc.video_consultation && (
                    <div className="flex items-center gap-1.5 text-blue-600 font-semibold">
                      <Video size={13} />
                      <span>Consultation vidéo disponible</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-between items-center border-t border-gray-50 pt-4 mt-4">
                <span className="text-[10px] text-gray-400 uppercase tracking-wider font-bold">Tarif consultation</span>
                <span className="text-sm font-black text-[#0066ff]">{doc.consultation_fee} MAD</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
