import React from 'react'
import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import LoginPage from './pages/LoginPage'
import UsersPage from './pages/UsersPage'
import CommentsPage from './pages/CommentsPage'
import ProductsPage from './pages/ProductsPage'
import ExploitsPage from './pages/ExploitsPage'
import VulnMapPage from './pages/VulnMapPage'

function Nav() {
  const { user, logout } = useAuth()
  return (
    <nav style={{
      background: '#0a0c12',
      borderBottom: '1px solid #2e3348',
      padding: '0 24px',
      display: 'flex',
      alignItems: 'center',
      gap: 4,
      height: 52,
    }}>
      <span style={{ color: '#e63946', fontWeight: 'bold', fontSize: 15, marginRight: 20 }}>
        ⚠ VulnApp
      </span>
      {[
        { to: '/vuln-map', label: '🗺 Vuln Map' },
        { to: '/users',    label: '👥 Users' },
        { to: '/comments', label: '💬 Comments' },
        { to: '/products', label: '📦 Products' },
        { to: '/exploits', label: '🔥 Exploits Lab' },
      ].map(({ to, label }) => (
        <NavLink key={to} to={to} style={({ isActive }) => ({
          padding: '4px 12px',
          borderRadius: 4,
          fontSize: 13,
          color: isActive ? '#fff' : '#8892a4',
          background: isActive ? '#252836' : 'transparent',
          textDecoration: 'none',
        })}>{label}</NavLink>
      ))}
      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12 }}>
        {user ? (
          <>
            <span style={{ fontSize: 12, color: '#8892a4' }}>
              Logged in as <strong style={{ color: '#e8eaf0' }}>{user.username}</strong>
              {' '}<span className="badge red">{user.role}</span>
            </span>
            <button className="secondary" style={{ padding: '4px 10px', fontSize: 12 }} onClick={logout}>Logout</button>
          </>
        ) : (
          <NavLink to="/login" style={{ fontSize: 13, color: '#ff6b6b' }}>Login</NavLink>
        )}
      </div>
    </nav>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Nav />
        <div style={{ padding: '24px', maxWidth: 1200, margin: '0 auto' }}>
          <Routes>
            <Route path="/" element={<Navigate to="/vuln-map" />} />
            <Route path="/login"    element={<LoginPage />} />
            <Route path="/vuln-map" element={<VulnMapPage />} />
            <Route path="/users"    element={<UsersPage />} />
            <Route path="/comments" element={<CommentsPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/exploits" element={<ExploitsPage />} />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  )
}
