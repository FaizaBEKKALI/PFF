import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, Search, Star, ArrowRight } from 'lucide-react';
import api from '../../lib/api';
import useAuthStore from '../../stores/authStore';

export default function PatientDashboard() {
  const { user } = useAuthStore();
  const [appointments, setAppointments] = useState([]);
  const [topDoctors, setTopDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/appointments', { params: { per_page: 3 } }),
      api.get('/doctors/top'),
    ]).then(([apptRes, docRes]) => {
      setAppointments(apptRes.data.data || []);
      setTopDoctors(docRes.data.slice(0, 4));
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const STATUS = {
    pending:   { label: 'En attente', class: 'bg-amber-100 text-amber-700' },
    confirmed: { label: 'Confirmé',   class: 'bg-blue-100 text-blue-700' },
    completed: { label: 'Terminé',    class: 'bg-green-100 text-green-700' },
    cancelled: { label: 'Annulé',     class: 'bg-red-100 text-red-700' },
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Bonjour, {user?.name} 👋</h1>
        <p className="text-gray-500 text-sm">Gérez vos rendez-vous médicaux</p>
      </div>

      {/* Quick search */}
      <div className="bg-gradient-to-r from-primary-500 to-primary-700 rounded-2xl p-6 text-white">
        <p className="font-semibold mb-3">Prendre un rendez-vous</p>
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-primary-200" />
            <input type="text" placeholder="Spécialité ou médecin..."
              className="w-full pl-9 pr-4 py-2.5 bg-white/20 backdrop-blur-sm rounded-xl text-white placeholder-primary-200 text-sm focus:outline-none focus:bg-white/30" />
          </div>
          <Link to="/doctors" className="px-4 py-2.5 bg-white text-primary-600 rounded-xl font-semibold text-sm hover:bg-primary-50">
            Chercher
          </Link>
        </div>
      </div>

      {/* Recent appointments */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-800">Mes derniers rendez-vous</h2>
          <Link to="/patient/appointments" className="text-sm text-primary-600 font-medium hover:text-primary-700">Voir tous →</Link>
        </div>
        {loading ? (
          <div className="space-y-3">{[1,2].map(i => <div key={i} className="h-16 bg-gray-50 rounded-xl animate-pulse" />)}</div>
        ) : appointments.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-400 text-sm mb-3">Aucun rendez-vous</p>
            <Link to="/doctors" className="text-sm text-primary-600 font-medium">Trouver un médecin →</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {appointments.map((appt) => (
              <div key={appt.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center font-bold text-primary-600">
                  {appt.doctor?.user?.name?.[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-800 truncate">{appt.doctor?.user?.name}</p>
                  <p className="text-xs text-gray-400">{appt.doctor?.specialty?.name_fr}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-xs text-gray-500">{appt.appointment_date}</p>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-lg ${STATUS[appt.status]?.class}`}>
                    {STATUS[appt.status]?.label}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Top doctors */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-800">Médecins recommandés</h2>
          <Link to="/doctors" className="text-sm text-primary-600 font-medium hover:text-primary-700 flex items-center gap-1">Voir tous <ArrowRight size={14} /></Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {topDoctors.map((doc) => (
            <Link key={doc.id} to={`/patient/book/${doc.id}`}
              className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-gray-100 hover:border-primary-200 hover:shadow-md transition-all">
              <div className="w-12 h-12 bg-gradient-to-br from-primary-400 to-medical-400 rounded-xl flex items-center justify-center text-white font-bold">
                {doc.user?.name?.[0]}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-800 truncate">{doc.user?.name}</p>
                <p className="text-xs text-primary-500">{doc.specialty?.name_fr}</p>
                <div className="flex items-center gap-1 mt-0.5">
                  <Star size={11} className="text-amber-400 fill-amber-400" />
                  <span className="text-xs text-gray-500">{doc.rating}</span>
                </div>
              </div>
              <span className="text-sm font-bold text-primary-600 flex-shrink-0">{doc.consultation_fee} MAD</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
