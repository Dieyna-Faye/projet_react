import { useEffect, useState } from 'react'
import api from '../api/client'
import Modal from '../components/Modal'

const ROLE_LABELS = {
  'lead-developpeur': 'Lead développeur',
  developpeur: 'Développeur',
  manager: 'Manager',
}

export default function Users() {
  const [users, setUsers] = useState([])
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [createdCreds, setCreatedCreds] = useState(null)

  const [form, setForm] = useState({ name: '', email: '', role: 'developpeur', project_id: '' })
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  function loadAll() {
    setLoading(true)
    Promise.all([api.get('/users'), api.get('/projects')])
      .then(([u, p]) => {
        setUsers(u.data)
        setProjects(p.data)
      })
      .catch(() => setError("Impossible de charger les utilisateurs."))
      .finally(() => setLoading(false))
  }

  useEffect(loadAll, [])

  async function handleCreate(e) {
    e.preventDefault()
    setFormError('')
    setSaving(true)
    try {
      const { data } = await api.post('/users', {
        ...form,
        project_id: form.project_id || null,
      })
      setCreatedCreds({ email: data.user.email, password: data.temporary_password })
      setForm({ name: '', email: '', role: 'developpeur', project_id: '' })
      loadAll()
    } catch (err) {
      setFormError(err.response?.data?.message || "Impossible de créer l'utilisateur.")
    } finally {
      setSaving(false)
    }
  }

  async function toggleActive(user) {
    try {
      const { data } = await api.patch(`/users/${user.id}/toggle-active`)
      setUsers((prev) => prev.map((u) => (u.id === user.id ? data : u)))
    } catch (err) {
      alert(err.response?.data?.message || 'Action impossible.')
    }
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Utilisateurs</h1>
        <button
          onClick={() => { setCreatedCreds(null); setShowCreate(true) }}
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg"
        >
          + Ajouter un utilisateur
        </button>
      </div>

      {loading && <p className="text-sm text-slate-400">Chargement...</p>}
      {error && <p className="text-sm text-red-500">{error}</p>}

      {!loading && !error && (
        <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-left">
              <tr>
                <th className="px-4 py-3 font-medium">Nom</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Rôle</th>
                <th className="px-4 py-3 font-medium">Projet</th>
                <th className="px-4 py-3 font-medium">Statut</th>
                <th className="px-4 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-medium text-slate-800">{u.name}</td>
                  <td className="px-4 py-3 text-slate-500">{u.email}</td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-1 rounded-full bg-slate-100 text-slate-600 text-xs">
                      {ROLE_LABELS[u.role] || u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{u.project?.name || '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs ${u.is_active ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'}`}>
                      {u.is_active ? 'Actif' : 'Désactivé'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {u.role !== 'manager' && (
                      <button
                        onClick={() => toggleActive(u)}
                        className="text-xs font-medium text-blue-600 hover:underline"
                      >
                        {u.is_active ? 'Désactiver' : 'Activer'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-6 text-center text-slate-400">Aucun utilisateur.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Ajouter un utilisateur">
        {createdCreds ? (
          <div>
            <p className="text-sm text-slate-600 mb-3">
              Utilisateur créé. Transmets-lui ces identifiants — il devra changer son mot de passe à la première connexion.
            </p>
            <div className="bg-slate-50 rounded-lg p-4 text-sm space-y-1 mb-4">
              <p><span className="text-slate-500">Email :</span> <span className="font-medium">{createdCreds.email}</span></p>
              <p><span className="text-slate-500">Mot de passe temporaire :</span> <span className="font-medium">{createdCreds.password}</span></p>
            </div>
            <button
              onClick={() => setShowCreate(false)}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg py-2.5 text-sm"
            >
              Fermer
            </button>
          </div>
        ) : (
          <form onSubmit={handleCreate} className="space-y-4">
            {formError && <div className="rounded-lg bg-red-50 text-red-600 text-sm px-4 py-3">{formError}</div>}
            <div>
              <label className="block text-sm font-medium text-slate-800 mb-1.5">Nom complet</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-800 mb-1.5">Email</label>
              <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-800 mb-1.5">Rôle</label>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600">
                <option value="developpeur">Développeur</option>
                <option value="lead-developpeur">Lead développeur</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-800 mb-1.5">Projet (optionnel)</label>
              <select value={form.project_id} onChange={(e) => setForm({ ...form, project_id: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600">
                <option value="">Aucun</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <button disabled={saving} className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium rounded-lg py-2.5 text-sm">
              {saving ? 'Création...' : 'Créer'}
            </button>
          </form>
        )}
      </Modal>
    </div>
  )
}
