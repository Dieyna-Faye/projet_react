import { useEffect, useState } from 'react'
import api from '../api/client'
import TaskCard from '../components/TaskCard'
import { useAuth } from '../context/AuthContext'

export default function Dashboard() {
  const { user } = useAuth()
  const [tab, setTab] = useState('active')
  const [search, setSearch] = useState('')
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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

  async function handleTake(task) {
    try {
      await api.post(`/tasks/${task.id}/take`)
      setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, assigned_to: user.id } : t)))
    } catch (err) {
      alert(err.response?.data?.message || 'Impossible de prendre cette tâche.')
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
          {(user?.role === 'lead-developpeur') && (
            <button className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg">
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
            <TaskCard key={task.id} task={task} index={i} onTake={!task.assigned_to ? handleTake : undefined} />
          ))}
          {filtered.length === 0 && (
            <p className="text-sm text-slate-400 col-span-full">Aucune tâche pour le moment.</p>
          )}
        </div>
      )}
    </div>
  )
}
