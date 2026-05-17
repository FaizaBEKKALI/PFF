import { useState, useEffect } from 'react';
import { Calendar, Users, Star, TrendingUp, Clock, CheckCircle } from 'lucide-react';
import api from '../../lib/api';
import useAuthStore from '../../stores/authStore';

export default function DoctorDashboard() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = () => {
    Promise.all([
      api.get('/doctor/stats'),
      api.get('/appointments', { params: { status: 'pending', per_page: 5 } }),
    ]).then(([s, a]) => { setStats(s.data); setAppointments(a.data.data || []); })
    .catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => {
    setLoading(true);
    fetchDashboardData();
  }, []);

  const handleConfirm = async (id) => {
    try {
      await api.post(`/appointments/${id}/confirm`);
      fetchDashboardData();
    } catch {}
  };

  const handleCancel = async (id) => {
    try {
      await api.post(`/appointments/${id}/cancel`);
      fetchDashboardData();
    } catch {}
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Bonjour, {user?.name} 👋</h1>
        <p className="text-gray-500 text-sm">Vue d'ensemble de votre activité</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total RDV', value: stats?.total_appointments || 0, icon: Calendar, color: 'text-primary-500', bg: 'bg-primary-50' },
          { label: "Aujourd'hui", value: stats?.today_appointments || 0, icon: Clock, color: 'text-amber-500', bg: 'bg-amber-50' },
          { label: 'Patients', value: stats?.total_patients || 0, icon: Users, color: 'text-medical-500', bg: 'bg-medical-50' },
          { label: 'Note', value: `${stats?.rating || 0} ⭐`, icon: Star, color: 'text-amber-400', bg: 'bg-amber-50' },
        ].map((s, i) => (
          <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5">
            <div className={`w-11 h-11 ${s.bg} rounded-xl flex items-center justify-center mb-3`}>
              <s.icon size={20} className={s.color} />
            </div>
            <p className="text-xl font-bold text-gray-900">{s.value}</p>
            <p className="text-sm text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-gradient-to-r from-primary-500 to-primary-700 rounded-2xl p-5 text-white flex items-center justify-between">
        <div>
          <p className="text-primary-100 text-sm">Revenus générés</p>
          <p className="text-2xl font-bold">{(stats?.revenue || 0).toLocaleString()} MAD</p>
        </div>
        <TrendingUp size={28} className="opacity-60" />
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-800">Rendez-vous en attente</h2>
          <a href="/doctor/appointments" className="text-sm text-primary-600 font-medium">Voir tous →</a>
        </div>
        {loading ? (
          <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-16 bg-gray-50 rounded-xl animate-pulse" />)}</div>
        ) : appointments.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-8">Aucun rendez-vous en attente</p>
        ) : (
          <div className="space-y-3">
            {appointments.map((appt) => (
              <div key={appt.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center font-bold text-primary-600">
                  {appt.patient?.user?.name?.[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-800">{appt.patient?.user?.name}</p>
                  <p className="text-xs text-gray-400">{appt.appointment_date} à {appt.appointment_time?.slice(0,5)}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleConfirm(appt.id)} className="p-2 bg-medical-50 text-medical-600 rounded-lg hover:bg-medical-100">
                    <CheckCircle size={16} />
                  </button>
                  <button onClick={() => handleCancel(appt.id)} className="px-3 py-2 bg-red-50 text-red-500 rounded-lg hover:bg-red-100 text-xs font-medium">
                    Refuser
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
