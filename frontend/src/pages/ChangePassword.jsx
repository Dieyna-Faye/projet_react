import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/client'
import { useAuth } from '../context/AuthContext'

export default function ChangePassword() {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { setUser } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (password !== confirm) {
      setError('Les mots de passe ne correspondent pas.')
      return
    }
    setLoading(true)
    try {
      const { data } = await api.post('/change-password', { password, password_confirmation: confirm })
      localStorage.setItem('user', JSON.stringify(data.user))
      setUser(data.user)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Une erreur est survenue.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
        <h1 className="text-xl font-bold text-slate-900 mb-1">Définir un nouveau mot de passe</h1>
        <p className="text-sm text-slate-500 mb-6">Première connexion : choisissez un mot de passe personnel.</p>
        {error && <div className="mb-4 rounded-lg bg-red-50 text-red-600 text-sm px-4 py-3">{error}</div>}
        <label className="block text-sm font-medium text-slate-800 mb-1.5">Nouveau mot de passe</label>
        <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
          className="w-full mb-4 px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600" />
        <label className="block text-sm font-medium text-slate-800 mb-1.5">Confirmer le mot de passe</label>
        <input type="password" required value={confirm} onChange={(e) => setConfirm(e.target.value)}
          className="w-full mb-6 px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600" />
        <button disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium rounded-lg py-2.5 text-sm">
          {loading ? 'Enregistrement...' : 'Valider'}
        </button>
      </form>
    </div>
  )
}
