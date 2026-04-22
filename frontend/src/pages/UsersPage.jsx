import React, { useEffect, useState } from 'react'
import { getUsers, searchUsers, deleteUser, registerUser } from '../services/api'

export default function UsersPage() {
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [searchResults, setSearchResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [newUser, setNewUser] = useState({ username: '', password: '', email: '', role: 'USER', ssn: '', creditCard: '' })
  const [msg, setMsg] = useState('')

  useEffect(() => { fetchUsers() }, [])

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const res = await getUsers()
      setUsers(res.data)
    } finally { setLoading(false) }
  }

  const handleSearch = async () => {
    // VULN: Raw search term sent directly — SQL injection via ?name= parameter
    const res = await searchUsers(search)
    setSearchResults(res.data)
  }

  const handleDelete = async (id) => {
    // VULN: No auth check — any visitor can delete users
    await deleteUser(id)
    fetchUsers()
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    // VULN: Role field sent to server — can register as ADMIN
    try {
      await registerUser(newUser)
      setMsg('User registered!')
      fetchUsers()
    } catch { setMsg('Error registering') }
  }

  const displayUsers = searchResults ?? users

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <div>
        <h1 style={{ fontSize: 20, marginBottom: 4 }}>👥 Users</h1>
        <p style={{ color: '#8892a4', fontSize: 12 }}>
          All user data returned including passwords, SSNs, and credit card numbers.
        </p>
      </div>

      {/* SQL Injection demo */}
      <div className="card" style={{ borderLeft: '3px solid #e63946' }}>
        <div style={{ fontSize: 12, color: '#ff6b6b', marginBottom: 10 }}>
          🔥 <strong>VULN: SQL Injection</strong> — try: <code>' OR '1'='1</code> or <code>' UNION SELECT '1','2','3','4','5',password,'7','8',username FROM users--%'</code>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search username..."
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
          />
          <button onClick={handleSearch} style={{ whiteSpace: 'nowrap' }}>Search</button>
          {searchResults && <button className="secondary" onClick={() => setSearchResults(null)}>Clear</button>}
        </div>
      </div>

      {/* Users table */}
      <div className="card">
        <div style={{ fontSize: 12, color: '#e67e22', marginBottom: 10 }}>
          ⚠ <strong>VULN: Sensitive Data Exposure</strong> — passwords (MD5), SSNs, and credit cards exposed in API response
        </div>
        {loading ? <p style={{ color: '#8892a4' }}>Loading...</p> : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>ID</th><th>Username</th><th>Password (MD5)</th>
                  <th>Email</th><th>Role</th><th>SSN</th><th>Credit Card</th><th></th>
                </tr>
              </thead>
              <tbody>
                {displayUsers.map(u => (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td><strong>{u.username}</strong></td>
                    <td><code style={{ fontSize: 11, color: '#e63946' }}>{u.password}</code></td>
                    <td>{u.email}</td>
                    <td><span className={`badge ${u.role === 'ADMIN' ? 'red' : 'blue'}`}>{u.role}</span></td>
                    <td><code style={{ fontSize: 11, color: '#e67e22' }}>{u.ssn || '—'}</code></td>
                    <td><code style={{ fontSize: 11, color: '#e67e22' }}>{u.creditCard || '—'}</code></td>
                    <td>
                      <button className="danger" style={{ padding: '3px 8px', fontSize: 11 }}
                        onClick={() => handleDelete(u.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Register (with role escalation) */}
      <div className="card" style={{ borderLeft: '3px solid #8e44ad' }}>
        <div style={{ fontSize: 12, color: '#9b59b6', marginBottom: 10 }}>
          🔥 <strong>VULN: Privilege Escalation</strong> — set Role to ADMIN to create an admin account without authorization
        </div>
        <h3 style={{ fontSize: 14, marginBottom: 12 }}>Register New User</h3>
        {msg && <p style={{ fontSize: 12, color: '#2ecc71', marginBottom: 10 }}>{msg}</p>}
        <form onSubmit={handleRegister}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <input placeholder="Username" value={newUser.username} onChange={e => setNewUser({...newUser, username: e.target.value})} />
            <input placeholder="Password" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} />
            <input placeholder="Email" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} />
            <select value={newUser.role} onChange={e => setNewUser({...newUser, role: e.target.value})}
              style={{ background: '#252836', border: '1px solid #2e3348', color: '#e8eaf0', padding: '8px 12px', borderRadius: 4 }}>
              <option value="USER">USER</option>
              <option value="ADMIN">ADMIN ← escalation!</option>
              <option value="GUEST">GUEST</option>
            </select>
            <input placeholder="SSN (optional)" value={newUser.ssn} onChange={e => setNewUser({...newUser, ssn: e.target.value})} />
            <input placeholder="Credit Card (optional)" value={newUser.creditCard} onChange={e => setNewUser({...newUser, creditCard: e.target.value})} />
          </div>
          <button type="submit" style={{ marginTop: 10 }}>Register</button>
        </form>
      </div>
    </div>
  )
}
