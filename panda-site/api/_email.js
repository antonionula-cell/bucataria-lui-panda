// Trimiterea emailurilor prin Resend, comuna functiilor din api/ (fisierele cu _ nu devin adrese publice)
export const ADMIN_INBOX = 'panda@bucatarialuipanda.ro'; // alias pe contul Zoho

// Orice text venit din afara e scapat, ca sa nu poata injecta HTML in email
export const esc = v => String(v ?? '').slice(0, 3000)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const brandStyle = `font-family:Nunito,sans-serif;max-width:560px;margin:0 auto`;
export const btn = (text, url) => `<a href="${url}" style="display:inline-block;background:#7FB069;color:white;font-weight:700;padding:12px 28px;border-radius:30px;text-decoration:none;margin-top:16px">${text}</a>`;

// Intoarce true daca emailul a plecat. Nu arunca erori: un email pierdut nu strica cererea userului.
export async function trimiteEmail({ to, subject, html }) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return false;
  try {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.RESEND_FROM || 'Bucataria lui Panda <panda@bucatarialuipanda.ro>',
        to: [to], subject, html
      })
    });
    // Resend raspunde cu 4xx (cheie gresita, destinatar nepermis) fara sa arunce eroare
    if (!resp.ok) console.error('[Email] Resend refuzat:', resp.status, await resp.text());
    return resp.ok;
  } catch(e) {
    console.error('[Email] Resend error:', e.message);
    return false;
  }
}
