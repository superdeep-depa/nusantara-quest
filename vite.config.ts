import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import { chatMiddleware } from './server/chat'

// Cadangan: baca .env sendiri (mendukung file UTF-16 yang kadang dibuat PowerShell)
function readEnvFile(): Record<string, string> {
  try {
    const b = fs.readFileSync('.env')
    const text = b[0] === 0xff && b[1] === 0xfe ? b.toString('utf16le') : b.toString('utf8')
    const out: Record<string, string> = {}
    text.replace(/^\uFEFF/, '').split(/\r?\n/).forEach(l => { const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*)$/); if (m) out[m[1]] = m[2] })
    return out
  } catch { return {} }
}

export default defineConfig(({ mode }) => {
  const env = { ...readEnvFile(), ...loadEnv(mode, process.cwd(), '') }
  const chat = chatMiddleware({
    anthropicKey: env.ANTHROPIC_API_KEY, anthropicModel: env.ANTHROPIC_MODEL || 'claude-haiku-5-5',
    geminiKey: env.GEMINI_API_KEY, geminiModel: env.GEMINI_MODEL || 'gemini-3.5-flash-lite'
  })
  return {
    server: {
      proxy: {
        '^/api/(auth|me|profiles|progress)': 'http://127.0.0.1:3001',
        '^/api/mabar': 'http://127.0.0.1:3002'
      }
    },
    preview: { allowedHosts: true },   
    plugins: [
      react(),
      { name: 'pandu-chat', configureServer(s) { s.middlewares.use('/api/chat', chat) }, configurePreviewServer(s) { s.middlewares.use('/api/chat', chat) } }
    ]
  }
})
