# Nusantara Quest

Proyek Vite + React + TypeScript + Three.js. Maskot: `public/mascot.png`.

## Menjalankan di VS Code
1. Buka folder ini di VS Code, lalu buka Terminal (Ctrl+`).
2. `npm install`
3. `npm run dev`, lalu buka alamat yang tampil (biasanya http://localhost:5173).

## Struktur
- `src/data.ts`: daftar pulau dan kosakata. Tambah konten di sini.
- `src/MapScene.tsx`: peta 3D pulau.
- `src/Game.tsx`: mini-game Alphabet Bubble Pop.
- `src/Mascot.tsx`: maskot Pandu dan gelembung ucapannya.
- `src/save.ts`: penyimpanan progres (localStorage, ganti ke Supabase nanti).

## Belum ada
Login, database, multiplayer, leaderboard, admin, dan 24 mini-game lainnya.

## Obrolan AI (Pandu)
1. Salin `.env.example` menjadi `.env`, lalu isi `ANTHROPIC_API_KEY` (dari console.anthropic.com).
2. Restart `npm run dev` (file .env hanya dibaca saat server dimulai).
3. Buka obrolan Pandu. Tulisan "✨ Ditenagai AI" akan muncul setelah balasan pertama.
Tanpa API key, Pandu memakai jawaban skrip bawaan. Jangan commit file `.env` dan jangan pakai awalan `VITE_` pada nama kuncinya.
Untuk produksi, pindahkan `server/chat.ts` ke server sungguhan (mis. Next.js API route atau serverless function).
