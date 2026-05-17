import { useState, useEffect } from 'react';
import { Users, Calendar, Stethoscope, TrendingUp, Clock, AlertCircle } from 'lucide-react';
import api from '../../lib/api';

const StatCard = ({ title, value, icon: Icon, color, bg, change }) => (
  <div className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-md transition-shadow">
    <div className="flex items-center justify-between mb-4">
      <div className={`w-12 h-12 ${bg} rounded-xl flex items-center justify-center`}>
        <Icon size={22} className={color} />
      </div>
      {change && <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-lg">+{change}%</span>}
    </div>
    <p className="text-2xl font-bold text-gray-900 mb-1">{value}</p>
    <p className="text-sm text-gray-500">{title}</p>
  </div>
);

const SimpleBar = ({ label, value, max, color }) => {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className="text-gray-600">{label}</span>
        <span className="font-semibold text-gray-800">{value}</span>
      </div>
      <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

const MonthChart = ({ data }) => {
  const max = Math.max(...data.map(d => d.count), 1);
  const months = ['Jan','Fév','Mar','Avr','Mai','Jun','Jul','Aoû','Sep','Oct','Nov','Déc'];
  return (
    <div className="flex items-end gap-1.5 h-36">
      {months.map((m, i) => {
        const val = data.find(d => d.month === i + 1)?.count || 0;
        const h = max > 0 ? Math.round((val / max) * 100) : 0;
        return (
          <div key={m} className="flex-1 flex flex-col items-center gap-1 group">
            <div className="relative w-full flex items-end" style={{ height: '112px' }}>
              <div
                className="w-full bg-primary-400 hover:bg-primary-500 rounded-t transition-all duration-500 cursor-pointer"
                style={{ height: `${Math.max(h, 4)}%` }}
                title={`${m}: ${val}`}
              />
            </div>
            <span className="text-xs text-gray-400 hidden sm:block">{m}</span>
          </div>
        );
      })}
    </div>
  );
};

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/stats').then(r => setStats(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const monthData = stats?.monthly_appointments
    ? Object.entries(stats.monthly_appointments).map(([month, count]) => ({ month: parseInt(month), count }))
    : [];

  const totalByStatus = Object.values(stats?.appointments_by_status || {}).reduce((a, b) => a + b, 0) || 1;

  if (loading) return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1,2,3,4].map(i => <div key={i} className="h-32 bg-gray-100 rounded-2xl animate-pulse" />)}
      </div>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Admin</h1>
        <p className="text-gray-500 text-sm mt-1">Vue d'ensemble de la plateforme Tabib</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Médecins" value={stats?.total_doctors || 0} icon={Stethoscope} color="text-primary-500" bg="bg-primary-50" change="12" />
        <StatCard title="Patients" value={stats?.total_patients || 0} icon={Users} color="text-green-500" bg="bg-green-50" change="8" />
        <StatCard title="Total RDV" value={stats?.total_appointments || 0} icon={Calendar} color="text-violet-500" bg="bg-violet-50" />
        <StatCard title="RDV aujourd'hui" value={stats?.today_appointments || 0} icon={Clock} color="text-amber-500" bg="bg-amber-50" />
      </div>

      {/* Pending doctors alert */}
      {stats?.pending_doctors > 0 && (
        <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
          <AlertCircle size={20} className="text-amber-500 flex-shrink-0" />
          <p className="text-sm font-medium text-amber-700">
            {stats.pending_doctors} médecin{stats.pending_doctors > 1 ? 's' : ''} en attente de validation
          </p>
          <a href="/admin/users" className="ml-auto text-sm font-semibold text-amber-600 hover:text-amber-700 whitespace-nowrap">Voir →</a>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly bar chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6">
          <h3 className="font-semibold text-gray-800 mb-4">Rendez-vous par mois ({new Date().getFullYear()})</h3>
          <MonthChart data={monthData} />
        </div>

        {/* Status breakdown */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h3 className="font-semibold text-gray-800 mb-5">Statuts des RDV</h3>
          <div className="space-y-4">
            <SimpleBar label="En attente" value={stats?.appointments_by_status?.pending || 0} max={totalByStatus} color="bg-amber-400" />
            <SimpleBar label="Confirmés"  value={stats?.appointments_by_status?.confirmed || 0} max={totalByStatus} color="bg-primary-400" />
            <SimpleBar label="Terminés"   value={stats?.appointments_by_status?.completed || 0} max={totalByStatus} color="bg-green-400" />
            <SimpleBar label="Annulés"    value={stats?.appointments_by_status?.cancelled || 0} max={totalByStatus} color="bg-red-400" />
          </div>
        </div>
      </div>

      {/* Revenue */}
      <div className="bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl p-6 text-white flex items-center justify-between">
        <div>
          <p className="text-primary-100 text-sm mb-1">Revenus totaux</p>
          <p className="text-3xl font-bold">{(stats?.total_revenue || 0).toLocaleString()} MAD</p>
        </div>
        <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
          <TrendingUp size={26} />
        </div>
      </div>
    </div>
  );
}
