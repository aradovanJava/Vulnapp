import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { loginUser } from '../services/api'

export default function LoginPage() {
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await loginUser(form)
      login(res.data.user, res.data.token)
      navigate('/users')
    } catch (err) {
      // VULN: Full API error message displayed (info disclosure)
      setError(err.response?.data?.error || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 380, margin: '60px auto' }}>
      <div className="card">
        <h2 style={{ marginBottom: 6, fontSize: 18 }}>🔐 Login</h2>
        <p style={{ color: '#8892a4', fontSize: 12, marginBottom: 20 }}>
          Test accounts: <code>admin/admin123</code> · <code>alice/password</code> · <code>guest/guest</code>
        </p>

        {error && (
          <div style={{ background: '#e6394611', border: '1px solid #e6394633', borderRadius: 4, padding: '8px 12px', marginBottom: 16, fontSize: 13, color: '#ff6b6b' }}>
            {/* VULN: Error message rendered without sanitization */}
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label style={{ fontSize: 12, color: '#8892a4', display: 'block', marginBottom: 4 }}>Username</label>
              <input
                value={form.username}
                onChange={e => setForm({ ...form, username: e.target.value })}
                placeholder="admin"
                autoComplete="off"
              />
            </div>
            <div>
              <label style={{ fontSize: 12, color: '#8892a4', display: 'block', marginBottom: 4 }}>Password</label>
              <input
                type="password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                placeholder="admin123"
              />
            </div>
            <button type="submit" disabled={loading} style={{ marginTop: 4 }}>
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </div>
        </form>

        <div style={{ marginTop: 16, padding: '10px 12px', background: '#f1c40f11', border: '1px solid #f1c40f33', borderRadius: 4, fontSize: 11, color: '#f1c40f' }}>
          ⚠ VULN: JWT token stored in localStorage (XSS-stealable)<br/>
          ⚠ VULN: Full user object (incl. password/SSN) stored in localStorage
        </div>
      </div>
    </div>
  )
}
