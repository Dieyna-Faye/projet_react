import { useEffect, useState } from 'react'
import api from '../api/client'
import Modal from '../components/Modal'
import { useAuth } from '../context/AuthContext'

export default function Projects() {
  const { user } = useAuth()
  const [projects, setProjects] = useState([])
  const [leadDevs, setLeadDevs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showCreate, setShowCreate] = useState(false)

  const [form, setForm] = useState({ name: '', description: '', lead_dev_id: '', github_repo: '' })
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  function loadAll() {
    setLoading(true)
    const requests = [api.get('/projects')]
    if (user?.role === 'manager') requests.push(api.get('/users'))

    Promise.all(requests)
      .then(([p, u]) => {
        setProjects(p.data)
        if (u) setLeadDevs(u.data.filter((x) => x.role === 'lead-developpeur'))
      })
      .catch(() => setError('Impossible de charger les projets.'))
      .finally(() => setLoading(false))
  }

  useEffect(loadAll, [user])

  async function handleCreate(e) {
    e.preventDefault()
    setFormError('')
    setSaving(true)
    try {
      await api.post('/projects', form)
      setShowCreate(false)
      setForm({ name: '', description: '', lead_dev_id: '', github_repo: '' })
      loadAll()
    } catch (err) {
      setFormError(err.response?.data?.message || 'Impossible de créer le projet.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Projets</h1>
        {user?.role === 'manager' && (
          <button
            onClick={() => setShowCreate(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg"
          >
            + Nouveau projet
          </button>
        )}
      </div>

      {loading && <p className="text-sm text-slate-400">Chargement...</p>}
      {error && <p className="text-sm text-red-500">{error}</p>}

      {!loading && !error && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((p) => (
            <div key={p.id} className="bg-white rounded-xl border border-slate-100 p-5">
              <h3 className="font-semibold text-slate-800 mb-1">{p.name}</h3>
              <p className="text-sm text-slate-500 mb-4 line-clamp-2">{p.description || 'Aucune description.'}</p>
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Lead : <span className="font-medium text-slate-700">{p.lead_dev?.name}</span></span>
                <span>{p.developers?.length || 0} dev(s)</span>
              </div>
              {p.github_repo && (
                <p className="text-xs text-slate-400 mt-2">GitHub : {p.github_repo}</p>
              )}
            </div>
          ))}
          {projects.length === 0 && (
            <p className="text-sm text-slate-400 col-span-full">Aucun projet pour le moment.</p>
          )}
        </div>
      )}

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Nouveau projet">
        <form onSubmit={handleCreate} className="space-y-4">
          {formError && <div className="rounded-lg bg-red-50 text-red-600 text-sm px-4 py-3">{formError}</div>}
          <div>
            <label className="block text-sm font-medium text-slate-800 mb-1.5">Nom du projet</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-800 mb-1.5">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-800 mb-1.5">Lead développeur (obligatoire)</label>
            <select required value={form.lead_dev_id} onChange={(e) => setForm({ ...form, lead_dev_id: e.target.value })}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600">
              <option value="">Sélectionner...</option>
              {leadDevs.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
            {leadDevs.length === 0 && (
              <p className="text-xs text-amber-600 mt-1">
                Aucun lead développeur disponible — crée-en un d'abord dans "Utilisateurs".
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-800 mb-1.5">Dépôt GitHub (optionnel)</label>
            <input placeholder="owner/repo" value={form.github_repo} onChange={(e) => setForm({ ...form, github_repo: e.target.value })}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600" />
          </div>
          <button disabled={saving || leadDevs.length === 0} className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium rounded-lg py-2.5 text-sm">
            {saving ? 'Création...' : 'Créer le projet'}
          </button>
        </form>
      </Modal>
    </div>
  )
}
