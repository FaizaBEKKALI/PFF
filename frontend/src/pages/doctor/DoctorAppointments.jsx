import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Clock, Calendar } from 'lucide-react';
import api from '../../lib/api';

const STATUS = {
  pending:   { label: 'En attente', class: 'bg-amber-100 text-amber-700' },
  confirmed: { label: 'Confirmé',   class: 'bg-blue-100 text-blue-700' },
  completed: { label: 'Terminé',    class: 'bg-green-100 text-green-700' },
  cancelled: { label: 'Annulé',     class: 'bg-red-100 text-red-700' },
};

export default function DoctorAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  const fetch = async () => {
    setLoading(true);
    try {
      const params = filter ? { status: filter } : {};
      const { data } = await api.get('/appointments', { params });
      setAppointments(data.data || []);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [filter]);

  const confirm = async (id) => { await api.post(`/appointments/${id}/confirm`); fetch(); };
  const cancel  = async (id) => { await api.post(`/appointments/${id}/cancel`);  fetch(); };
  const complete= async (id) => { await api.post(`/appointments/${id}/complete`); fetch(); };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <h1 className="text-2xl font-bold text-gray-900">Mes Rendez-vous</h1>

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2">
        {[['', 'Tous'], ['pending', 'En attente'], ['confirmed', 'Confirmés'], ['completed', 'Terminés'], ['cancelled', 'Annulés']].map(([val, lbl]) => (
          <button key={val} onClick={() => setFilter(val)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${filter === val ? 'bg-primary-500 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
            {lbl}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="space-y-3">
        {loading ? (
          [1,2,3,4].map(i => <div key={i} className="h-24 bg-gray-100 rounded-2xl animate-pulse" />)
        ) : appointments.length === 0 ? (
          <div className="text-center py-16 text-gray-400">Aucun rendez-vous</div>
        ) : appointments.map((appt) => (
          <div key={appt.id} className="bg-white rounded-2xl border border-gray-100 p-5 flex flex-col sm:flex-row gap-4">
            <div className="flex items-center gap-4 flex-1">
              <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center font-bold text-primary-600 text-lg flex-shrink-0">
                {appt.patient?.user?.name?.[0]}
              </div>
              <div>
                <p className="font-semibold text-gray-800">{appt.patient?.user?.name}</p>
                <div className="flex items-center gap-3 mt-1 text-sm text-gray-400">
                  <span className="flex items-center gap-1"><Calendar size={13} /> {appt.appointment_date}</span>
                  <span className="flex items-center gap-1"><Clock size={13} /> {appt.appointment_time?.slice(0,5)}</span>
                </div>
                {appt.reason && <p className="text-xs text-gray-400 mt-1">Motif: {appt.reason}</p>}
              </div>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <span className={`px-3 py-1 rounded-lg text-xs font-medium ${STATUS[appt.status]?.class}`}>
                {STATUS[appt.status]?.label}
              </span>
              <span className="text-sm font-bold text-primary-600">{appt.fee} MAD</span>
              {appt.status === 'pending' && (
                <>
                  <button onClick={() => confirm(appt.id)} className="flex items-center gap-1 px-3 py-1.5 bg-medical-50 text-medical-700 rounded-lg text-xs font-medium hover:bg-medical-100">
                    <CheckCircle size={13} /> Confirmer
                  </button>
                  <button onClick={() => cancel(appt.id)} className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-xs font-medium hover:bg-red-100">
                    <XCircle size={13} /> Refuser
                  </button>
                </>
              )}
              {appt.status === 'confirmed' && (
                <button onClick={() => complete(appt.id)} className="flex items-center gap-1 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-xs font-medium hover:bg-blue-100">
                  <CheckCircle size={13} /> Terminer
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
