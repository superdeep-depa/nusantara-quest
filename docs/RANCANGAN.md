# Rancangan Login Nusantara Quest (versi MySQL)

## 1. Prinsip
- Yang menyimpan data pribadi (email) adalah **orang tua**. Anak di bawah 13 tahun hanya punya **profil**: nama panggilan, avatar, dan sandi gambar.
- Remaja 13 sampai 17 tahun boleh daftar sendiri dengan email.
- **Tamu** tetap ada: tanpa data pribadi, progres hanya di perangkat.
- Cek umur memakai **tahun lahir** (angka batas tidak ditampilkan). Ini penyaring, bukan jaminan; pengamannya ada di sisi orang tua.

## 2. Alur pengguna

```
Beranda ─┬─ Masuk ─────────── email + sandi ─┬─ orang tua → Siapa yang main? → sandi gambar anak → GAME
         │                                   └─ remaja   → GAME
         ├─ Buat akun ─ tahun lahir ─┬─ < 13  → "Minta orang tua membantu" → daftar orang tua → tambah anak
         │                           ├─ 13-17 → daftar remaja (email) → pilih nama → GAME
         │                           └─ 18+   → daftar orang tua → tambah anak
         └─ Main sebagai tamu ───────────────────────────────────────────────────────→ GAME
```

Menu **Untuk orang tua** (tambah anak, ganti sandi gambar, hapus profil) selalu meminta ulang kata sandi orang tua (gerbang, berlaku 5 menit).
Anak lupa sandi gambar → orang tua menggantinya lewat menu itu. Orang tua lupa kata sandi → tautan reset ke email.

## 3. Arsitektur

```
Browser (React)  ──fetch /api/*──▶  Server Node (Express)  ──mysql2──▶  MySQL 8
                                      │
                                      ├─ argon2id (hash sandi)
                                      ├─ cookie sesi httpOnly + SameSite=Lax + Secure
                                      ├─ rate limit (per IP dan per profil)
                                      ├─ email (Resend / Brevo / SMTP)
                                      └─ /api/chat (pindahan dari server/chat.ts)
```

Browser tidak boleh terhubung langsung ke MySQL, karena username dan sandi database akan terlihat publik.

## 4. Database
Skema lengkap ada di `docs/schema.sql`.

| Tabel | Isi |
|---|---|
| `users` | Akun induk: email, hash sandi, peran (`parent` / `teen`), tahun lahir, bukti persetujuan |
| `profiles` | Profil pemain: nama panggilan, avatar, jenis dan hash sandi, penghitung salah, waktu kunci |
| `progress` | Progres game per profil (JSON) |
| `auth_tokens` | Token verifikasi, reset, dan sesi (hanya hash-nya), serta gerbang orang tua |

Relasi: `users` 1 ─ N `profiles` 1 ─ 1 `progress`.

## 5. Endpoint API

| Metode & jalur | Fungsi |
|---|---|
| `POST /api/auth/register` | Daftar `{email, password, birthYear, role}`; kirim email verifikasi |
| `POST /api/auth/verify` | Verifikasi email dengan token |
| `POST /api/auth/login` | Masuk `{email, password}`; set cookie sesi |
| `POST /api/auth/logout` | Hapus sesi |
| `POST /api/auth/forgot` / `POST /api/auth/reset` | Minta dan pakai tautan reset (jawaban selalu sama, agar email tidak bisa ditebak) |
| `POST /api/auth/confirm` | Gerbang orang tua: konfirmasi sandi, buka kunci 5 menit |
| `GET /api/me` | Akun dan daftar profil |
| `POST /api/profiles` | Tambah profil (butuh gerbang) |
| `PATCH /api/profiles/:id/secret` | Ganti sandi gambar (butuh gerbang) |
| `DELETE /api/profiles/:id` | Hapus profil (butuh gerbang) |
| `POST /api/profiles/:id/enter` | Anak masuk `{secret}`; set profil aktif di sesi |
| `GET` / `PUT /api/progress` | Baca dan simpan progres profil aktif |

Setiap endpoint `/api/profiles/:id/*` dan `/api/progress` harus memeriksa bahwa profil itu **milik** `user_id` di sesi.

## 6. Keamanan (wajib)
1. Hash sandi dengan **argon2id**. Versi lokal sekarang memakai SHA-256 hanya sebagai pengganti sementara.
2. **Query berparameter** (`?`) di mysql2, jangan menyambung string SQL.
3. Cookie sesi `httpOnly`, `Secure`, `SameSite=Lax`; token acak 32 byte, simpan hash SHA-256 di `auth_tokens`.
4. **Batas percobaan**: sandi gambar hanya 1.728 kombinasi, jadi salah 5 kali = kunci 1 menit, lalu naik bertahap. Tambah `express-rate-limit` per IP.
5. Validasi semua input dengan `zod`; batasi panjang nama dan email.
6. Kunci API (`ANTHROPIC_API_KEY`, `GEMINI_API_KEY`) dan kredensial DB hanya di `.env` server, tanpa awalan `VITE_`.
7. HTTPS di produksi; CORS hanya untuk domain situs sendiri.
8. Simpan data seminimal mungkin: tahun lahir (bukan tanggal), nama panggilan (bukan nama asli). Sediakan cara hapus akun beserta seluruh profil (`ON DELETE CASCADE` sudah mendukung).

## 7. Variabel `.env` tambahan
```
DB_HOST=localhost
DB_USER=nusantara
DB_PASSWORD=isi_sendiri
DB_NAME=nusantara_quest
SESSION_SECRET=string_acak_panjang
MAIL_API_KEY=
APP_URL=http://localhost:5173
```

## 8. Struktur folder server
```
server/
  index.ts          # Express, cookie, rate limit
  db.ts             # pool mysql2
  auth.ts           # register, login, verify, reset
  profiles.ts       # tambah/ganti/hapus/enter
  progress.ts
  mail.ts
  chat.ts           # yang sudah ada
```
Paket: `express mysql2 argon2 zod express-rate-limit cookie-parser` (+ `@types/*`).

## 9. Tahapan
1. **Selesai:** UI login dengan model orang tua + anak (`src/Login.tsx`, `src/auth.ts` versi lokal).
2. Pasang MySQL, jalankan `docs/schema.sql`, buat user database khusus (bukan root).
3. Buat server Node: auth, profil, progres.
4. Ganti isi `src/auth.ts` (fungsi bertanda `TODO API`) menjadi pemanggilan `fetch`, tanpa mengubah `Login.tsx`.
5. Pindahkan `src/save.ts` ke `/api/progress`.
6. Uji: batas percobaan, gerbang orang tua, akses profil milik akun lain (harus ditolak).
7. Sebelum rilis: tinjau aturan perlindungan data anak yang berlaku di Indonesia dan buat kebijakan privasi dalam bahasa sederhana.
