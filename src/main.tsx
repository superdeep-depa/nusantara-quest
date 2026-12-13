import './nusantara-theme.css'
/// <reference types="vite/client" />
import React, { useState } from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import Login from './Login'
import { logout, type Session } from './auth'

// Memuat semua file .css di folder src (apa pun namanya), jadi gaya game tidak hilang.
import.meta.glob('./*.css', { eager: true })

class Boundary extends React.Component<{ children: React.ReactNode }, { err: Error | null }> {
  state = { err: null as Error | null }
  static getDerivedStateFromError(err: Error) { return { err } }
  render() {
    if (!this.state.err) return this.props.children
    return (
      <pre style={{ margin: 0, padding: 16, color: '#b00020', background: '#fff', whiteSpace: 'pre-wrap', minHeight: '100vh', font: '14px/1.4 monospace' }}>
        {'Terjadi error. Salin atau screenshot tulisan ini dan kirim ke pengembang:\n\n' + (this.state.err.stack || this.state.err.message)}
      </pre>
    )
  }
}

function Root() {
  // Setiap kali link dibuka pertama kali, selalu tampilkan halaman Login terlebih dahulu.
  const [user, setUser] = useState<Session | null>(() => {
    logout()
    return null
  })
  return user
    ? <App onLogout={() => { logout(); setUser(null) }} />
    : <Login onDone={setUser} />
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Boundary><Root /></Boundary>
  </React.StrictMode>
)
