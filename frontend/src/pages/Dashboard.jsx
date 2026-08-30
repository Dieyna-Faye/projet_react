import { useEffect, useState } from 'react'
import api from '../api/client'
import TaskCard from '../components/TaskCard'
import Modal from '../components/Modal'
import { useAuth } from '../context/AuthContext'

export default function Dashboard() {
  const { user } = useAuth()
  const [tab, setTab] = useState('active')
  const [search, setSearch] = useState('')
  const [tasks, setTasks] = useState([])
  const [projects, setProjects] = useState([])
  const [developers, setDevelopers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ project_id: '', title: '', description: '', start_date: '', assigned_to: '' })
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  const [assignTarget, setAssignTarget] = useState(null)

  const isLeadDev = user?.role === 'lead-developpeur'

  function loadTasks() {
    setLoading(true)
    api
      .get('/tasks', { params: { status: tab } })
      .then(({ data }) => setTasks(data.data ?? data))
      .catch(() => setError('Impossible de charger les tâches.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    let ignore = false
    setLoading(true)
    api
      .get('/tasks', { params: { status: tab } })
      .then(({ data }) => { if (!ignore) setTasks(data.data ?? data) })
      .catch(() => { if (!ignore) setError('Impossible de charger les tâches.') })
      .finally(() => { if (!ignore) setLoading(false) })
    return () => { ignore = true }
  }, [tab])

  useEffect(() => {
    if (!isLeadDev) return
    api.get('/projects').then(({ data }) => setProjects(data)).catch(() => {})
    api.get('/users').then(({ data }) => setDevelopers(data)).catch(() => {})
  }, [isLeadDev])

  async function handleTake(task) {
    try {
      await api.post(`/tasks/${task.id}/take`)
      loadTasks()
    } catch (err) {
      alert(err.response?.data?.message || 'Impossible de prendre cette tâche.')
    }
  }

  async function handleCreateTask(e) {
    e.preventDefault()
    setFormError('')
    setSaving(true)
    try {
      await api.post('/tasks', {
        ...form,
        assigned_to: form.assigned_to || null,
      })
      setShowCreate(false)
      setForm({ project_id: '', title: '', description: '', start_date: '', assigned_to: '' })
      loadTasks()
    } catch (err) {
      setFormError(err.response?.data?.message || 'Impossible de créer la tâche.')
    } finally {
      setSaving(false)
    }
  }

  async function handleAssign(devId) {
    try {
      await api.post(`/tasks/${assignTarget.id}/assign`, { user_id: devId })
      setAssignTarget(null)
      loadTasks()
    } catch (err) {
      alert(err.response?.data?.message || "Impossible d'assigner cette tâche.")
    }
  }

  const filtered = tasks.filter((t) =>
    t.title?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Liste des tâches</h1>
        <div className="w-9 h-9 rounded-full bg-slate-200 flex items-center justify-center text-sm font-semibold text-slate-600">
          {user?.name?.[0]?.toUpperCase() || '?'}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="text-sm text-slate-500">
          {new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
        </div>
        <div className="flex items-center gap-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher une tâche"
            className="px-4 py-2 rounded-lg border border-slate-200 text-sm w-64 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          {isLeadDev && (
            <button
              onClick={() => setShowCreate(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg"
            >
              + Nouvelle tâche
            </button>
          )}
        </div>
      </div>

      <div className="flex gap-2 mb-6 border-b border-slate-200">
        {[
          { key: 'active', label: 'Tâches actives' },
          { key: 'done', label: 'Terminées' },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px ${
              tab === t.key ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading && <p className="text-sm text-slate-400">Chargement...</p>}
      {error && <p className="text-sm text-red-500">{error}</p>}

      {!loading && !error && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((task, i) => (
            <TaskCard
              key={task.id}
              task={task}
              index={i}
              onTake={user?.role === 'developpeur' && !task.assigned_to ? handleTake : undefined}
              onOpenMenu={isLeadDev ? () => setAssignTarget(task) : undefined}
            />
          ))}
          {filtered.length === 0 && (
            <p className="text-sm text-slate-400 col-span-full">Aucune tâche pour le moment.</p>
          )}
        </div>
      )}

      {/* Création de tâche (lead-dev) */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Nouvelle tâche">
        <form onSubmit={handleCreateTask} className="space-y-4">
          {formError && <div className="rounded-lg bg-red-50 text-red-600 text-sm px-4 py-3">{formError}</div>}
          <div>
            <label className="block text-sm font-medium text-slate-800 mb-1.5">Projet</label>
            <select required value={form.project_id} onChange={(e) => setForm({ ...form, project_id: e.target.value })}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600">
              <option value="">Sélectionner...</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-800 mb-1.5">Titre</label>
            <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-800 mb-1.5">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={3}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-800 mb-1.5">Date de démarrage</label>
            <input type="date" required value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-800 mb-1.5">Assigner à (optionnel)</label>
            <select value={form.assigned_to} onChange={(e) => setForm({ ...form, assigned_to: e.target.value })}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600">
              <option value="">Laisser non assignée</option>
              {developers.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
          <button disabled={saving} className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium rounded-lg py-2.5 text-sm">
            {saving ? 'Création...' : 'Créer la tâche'}
          </button>
        </form>
      </Modal>

      {/* Assignation d'une tâche existante (lead-dev, via le menu "...") */}
      <Modal open={!!assignTarget} onClose={() => setAssignTarget(null)} title={`Assigner : ${assignTarget?.title ?? ''}`}>
        <div className="space-y-2">
          {developers.length === 0 && (
            <p className="text-sm text-slate-400">Aucun développeur dans ce projet.</p>
          )}
          {developers.map((d) => (
            <button
              key={d.id}
              onClick={() => handleAssign(d.id)}
              className="w-full text-left px-4 py-2.5 rounded-lg border border-slate-200 text-sm hover:bg-slate-50"
            >
              {d.name}
            </button>
          ))}
        </div>
      </Modal>
    </div>
  )
}
