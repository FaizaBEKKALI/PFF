import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, Clock, Video, Home, Building2, CheckCircle } from 'lucide-react';
import api from '../../lib/api';

export default function BookAppointment() {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({
    appointment_date: '',
    appointment_time: '',
    type: 'cabinet',
    reason: '',
  });

  useEffect(() => {
    api.get(`/doctors/${doctorId}`).then(r => setDoctor(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, [doctorId]);

  useEffect(() => {
    if (form.appointment_date) {
      api.get(`/doctors/${doctorId}/slots`, { params: { date: form.appointment_date } })
        .then(r => setSlots(r.data.slots || []))
        .catch(() => setSlots([]));
    }
  }, [form.appointment_date]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/appointments', { doctor_id: parseInt(doctorId), ...form });
      setSuccess(true);
      setTimeout(() => navigate('/patient/appointments'), 2000);
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur lors de la réservation');
    } finally { setSubmitting(false); }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin" /></div>;

  if (success) return (
    <div className="max-w-lg mx-auto text-center py-20 animate-fade-in-up">
      <div className="w-16 h-16 bg-medical-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <CheckCircle size={32} className="text-medical-500" />
      </div>
      <h2 className="text-2xl font-bold text-gray-900 mb-2">Rendez-vous envoyé !</h2>
      <p className="text-gray-500">En attente de confirmation par le médecin. Redirection...</p>
    </div>
  );

  const TYPES = [
    { value: 'cabinet', label: 'Cabinet', icon: Building2, fee: doctor?.consultation_fee, available: doctor?.cabinet_consultation },
    { value: 'home',    label: 'Domicile', icon: Home, fee: doctor?.home_fee, available: doctor?.home_consultation },
    { value: 'video',   label: 'Vidéo',   icon: Video, fee: doctor?.video_fee, available: doctor?.video_consultation },
  ].filter(t => t.available);

  return (
    <div className="max-w-2xl mx-auto animate-fade-in-up">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Prendre rendez-vous</h1>
        {doctor && (
          <div className="flex items-center gap-3 mt-3 p-4 bg-white rounded-xl border border-gray-100">
            <div className="w-12 h-12 bg-gradient-to-br from-primary-400 to-medical-400 rounded-xl flex items-center justify-center text-white font-bold">
              {doctor.user?.name?.[0]}
            </div>
            <div>
              <p className="font-semibold text-gray-800">{doctor.user?.name}</p>
              <p className="text-sm text-primary-500">{doctor.specialty?.name_fr}</p>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Type */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h2 className="font-semibold text-gray-800 mb-4">Type de consultation</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {TYPES.map((t) => (
              <button key={t.value} type="button" onClick={() => setForm({ ...form, type: t.value })}
                className={`p-4 rounded-xl border-2 text-left transition-all ${form.type === t.value ? 'border-primary-400 bg-primary-50' : 'border-gray-100 hover:border-gray-200'}`}>
                <t.icon size={20} className={form.type === t.value ? 'text-primary-500' : 'text-gray-400'} />
                <p className="font-medium text-gray-800 mt-2">{t.label}</p>
                <p className="text-sm font-bold text-primary-600">{t.fee} MAD</p>
              </button>
            ))}
          </div>
        </div>

        {/* Date */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h2 className="font-semibold text-gray-800 mb-4">Date et heure</h2>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Date</label>
            <div className="relative">
              <Calendar size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input type="date" required value={form.appointment_date}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setForm({ ...form, appointment_date: e.target.value, appointment_time: '' })}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-400" />
            </div>
          </div>

          {form.appointment_date && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Créneau disponible</label>
              {slots.length === 0 ? (
                <p className="text-sm text-gray-400 py-4 text-center">Aucun créneau disponible ce jour</p>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {slots.map((slot) => (
                    <button key={slot} type="button" onClick={() => setForm({ ...form, appointment_time: slot })}
                      className={`py-2.5 rounded-xl text-sm font-medium transition-all ${form.appointment_time === slot ? 'bg-primary-500 text-white' : 'bg-gray-50 text-gray-700 hover:bg-primary-50 hover:text-primary-600'}`}>
                      <Clock size={12} className="inline mr-1" />{slot}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Reason */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Motif de consultation (optionnel)</label>
          <textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} rows={3}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 resize-none"
            placeholder="Décrivez brièvement votre problème..." />
        </div>

        <button type="submit" disabled={submitting || !form.appointment_time}
          className="w-full py-4 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-2xl font-semibold hover:from-primary-600 hover:to-primary-700 disabled:opacity-50 transition-all shadow-lg shadow-primary-200">
          {submitting ? 'Envoi en cours...' : 'Confirmer le rendez-vous'}
        </button>
      </form>
    </div>
  );
}
