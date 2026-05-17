import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Search, Users } from 'lucide-react';
import api from '../../lib/api';

const ROLES = { admin: 'bg-violet-100 text-violet-700', doctor: 'bg-primary-100 text-primary-700', patient: 'bg-medical-100 text-medical-700' };
const STATUS = { active: 'bg-green-100 text-green-700', pending: 'bg-amber-100 text-amber-700', suspended: 'bg-red-100 text-red-700' };

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (role) params.role = role;
      const { data } = await api.get('/admin/users', { params });
      setUsers(data.data || []);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, []);

  const verifyDoctor = async (doctorId) => {
    await api.post(`/admin/doctors/${doctorId}/verify`);
    fetchUsers();
  };

  const toggleStatus = async (user) => {
    if (user.status === 'suspended') {
      await api.post(`/admin/users/${user.id}/activate`);
    } else {
      await api.post(`/admin/users/${user.id}/suspend`);
    }
    fetchUsers();
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Gestion Utilisateurs</h1>
        <p className="text-sm text-gray-500 mt-1">Gérer médecins, patients et admins</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && fetchUsers()}
            placeholder="Rechercher..." className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-400" />
        </div>
        <select value={role} onChange={(e) => { setRole(e.target.value); setTimeout(fetchUsers, 100); }}
          className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm">
          <option value="">Tous les rôles</option>
          <option value="admin">Admin</option>
          <option value="doctor">Médecin</option>
          <option value="patient">Patient</option>
        </select>
        <button onClick={fetchUsers} className="px-4 py-2.5 bg-primary-500 text-white rounded-xl text-sm font-medium hover:bg-primary-600">
          Rechercher
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-3 text-left font-medium text-gray-500">Utilisateur</th>
                <th className="px-6 py-3 text-left font-medium text-gray-500">Rôle</th>
                <th className="px-6 py-3 text-left font-medium text-gray-500">Statut</th>
                <th className="px-6 py-3 text-left font-medium text-gray-500">Ville</th>
                <th className="px-6 py-3 text-left font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                [1,2,3,4,5].map(i => (
                  <tr key={i}>
                    {[1,2,3,4,5].map(j => <td key={j} className="px-6 py-4"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td>)}
                  </tr>
                ))
              ) : users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-primary-100 rounded-xl flex items-center justify-center font-bold text-primary-600">
                        {user.name?.[0]}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{user.name}</p>
                        <p className="text-xs text-gray-400">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-lg text-xs font-medium ${ROLES[user.role]}`}>{user.role}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-lg text-xs font-medium ${STATUS[user.status] || 'bg-gray-100 text-gray-600'}`}>{user.status}</span>
                  </td>
                  <td className="px-6 py-4 text-gray-500">{user.city || '—'}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {user.role === 'doctor' && user.doctor && !user.doctor.is_verified && (
                        <button onClick={() => verifyDoctor(user.doctor.id)}
                          className="flex items-center gap-1 px-3 py-1.5 bg-medical-50 text-medical-700 rounded-lg text-xs font-medium hover:bg-medical-100">
                          <CheckCircle size={13} /> Vérifier
                        </button>
                      )}
                      <button onClick={() => toggleStatus(user)}
                        className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium ${user.status === 'suspended' ? 'bg-green-50 text-green-700 hover:bg-green-100' : 'bg-red-50 text-red-700 hover:bg-red-100'}`}>
                        {user.status === 'suspended' ? <><CheckCircle size={13} /> Activer</> : <><XCircle size={13} /> Suspendre</>}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
