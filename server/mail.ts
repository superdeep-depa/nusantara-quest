// Kirim email lewat Resend (https://resend.com). Tanpa MAIL_API_KEY, isi email dicetak di terminal (mode dev).
export async function sendMail(to: string, subject: string, text: string) {
  const key = process.env.MAIL_API_KEY
  if (!key) { console.log(`\n[EMAIL dev] ke: ${to}\n${subject}\n${text}\n`); return }
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: process.env.MAIL_FROM || 'Nusantara Quest <onboarding@resend.dev>', to, subject, text })
    })
    if (!r.ok) console.error('Gagal kirim email, status', r.status)
  } catch (e) { console.error('Gagal kirim email', e) }
}
