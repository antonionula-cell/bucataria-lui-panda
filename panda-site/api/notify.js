import admin from 'firebase-admin';
import { ADMIN_INBOX, esc, brandStyle, btn, trimiteEmail } from './_email.js';

// Initializeaza Firebase Admin o singura data
if (!admin.apps.length) {
  try {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}');
    admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
  } catch(e) {
    console.error('[Notify] Firebase Admin init error:', e.message);
  }
}

const ERORI_PE_ZI = 40; // Resend are o limita zilnica; rapoartele de eroare nu au voie sa o consume

// Regula: destinatarul nu vine niciodata din cerere. E ori adminul, ori emailul din sesiunea Firebase.
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).end();

  const { type, data, idToken } = req.body || {};
  try {
    if (type === 'new_user') return await contNou(res, idToken);
    if (type === 'site_error') return await eroareSite(res, data);
  } catch(e) {
    console.error('[Notify] error:', e.message);
    return res.status(500).json({ error: 'Server error' });
  }
  return res.status(400).json({ error: 'Unknown notification type' });
}

// Cont nou: anunta adminul si, la conturile cu parola, trimite bun venit. O singura data pe cont.
async function contNou(res, idToken) {
  let user;
  try {
    user = await admin.auth().verifyIdToken(idToken || '');
  } catch(e) {
    return res.status(401).json({ error: 'Invalid session' });
  }

  // Notificarea contului e creata de pagina la primul login; aici o marcam ca trimisa
  const db = admin.firestore();
  const ref = db.collection('notifications').doc(user.uid + '_reg');
  const prima = await db.runTransaction(async t => {
    const n = await t.get(ref);
    if (!n.exists || n.get('emailTrimis')) return false;
    t.update(ref, { emailTrimis: true });
    return true;
  });
  if (!prima) return res.status(409).json({ error: 'Already sent' });

  const provider = user.firebase?.sign_in_provider || 'password';
  await trimiteEmail({
    to: ADMIN_INBOX,
    subject: `🐼 User nou pe Bucataria lui Panda!`,
    html: `<div style="${brandStyle}">
        <h2 style="color:#4E7C3F">User nou inregistrat 🐼</h2>
        <p><b>Email:</b> ${esc(user.email)}</p>
        <p><b>Inregistrat la:</b> ${new Date().toLocaleString('ro-RO', { timeZone: 'Europe/Bucharest' })}</p>
        <p><b>Metoda:</b> ${esc(provider)}</p>
        ${btn('Deschide Admin Panel', 'https://bucatarialuipanda.ro')}
      </div>`
  });
  if (provider === 'password' && user.email) {
    await trimiteEmail({ to: user.email, subject: `🐼 Bun venit la Bucataria lui Panda!`, html: BUN_VENIT });
  }
  return res.status(200).json({ ok: true });
}

// Eroare din pagina: merge si fara login, dar doar la admin si cu limita zilnica
async function eroareSite(res, data) {
  const db = admin.firestore();
  const azi = new Date().toISOString().slice(0, 10);
  const ref = db.collection('limite').doc('erori');
  const permis = await db.runTransaction(async t => {
    const l = (await t.get(ref)).data() || {};
    const n = l.zi === azi ? l.n : 0;
    if (n >= ERORI_PE_ZI) return false;
    t.set(ref, { zi: azi, n: n + 1 });
    return true;
  });
  if (!permis) return res.status(429).json({ error: 'Too many reports' });

  const ok = await trimiteEmail({
    to: ADMIN_INBOX,
    subject: `Eroare pe site: ${esc(data?.where).slice(0, 80)}`,
    html: `<div style="${brandStyle}">
        <h2 style="color:#8C2A14">Eroare pe Bucataria lui Panda</h2>
        <p><b>Unde:</b> ${esc(data?.where)}</p>
        <p><b>Cand:</b> ${esc(data?.time)}</p>
        <p><b>Utilizator:</b> ${esc(data?.user)}</p>
        <p><b>Pagina:</b> ${esc(data?.page)}</p>
        <p><b>Eroarea bruta:</b></p>
        <pre style="background:#f5f5f5;padding:12px;white-space:pre-wrap;word-break:break-word">${esc(data?.detail)}</pre>
      </div>`
  });
  return res.status(ok ? 200 : 502).json(ok ? { ok: true } : { error: 'Email not sent' });
}

const BUN_VENIT = `<div style="${brandStyle}">
        <div style="background:#1A1A1A;padding:32px;border-radius:16px 16px 0 0;text-align:center">
          <div style="font-size:64px">🐼</div>
          <h1 style="color:#7FB069;font-family:Georgia,serif;margin:8px 0">Bucataria lui Panda</h1>
          <p style="color:rgba(255,255,255,.5);margin:0">Retete cu sarcasm. Verificate de panda.</p>
        </div>
        <div style="background:#f9f9f7;padding:32px;border-radius:0 0 16px 16px">
          <h2 style="color:#2B2B2B">Ai intrat in gaura de bambus a lui Panda 🎋</h2>
          <p>Panda confirma: contul tau este creat. El e surprins ca te-ai inscris, dar aproba decizia. <i>Putin.</i></p>
          <p>Ce poti face acum:</p>
          <ul style="line-height:2">
            <li>🔍 Cere Panda-ului sa gaseasca retete din ce ai in casa</li>
            <li>🔖 Salveaza-ti retetele preferate</li>
            <li>🎋 Propune o reteta noua pentru comunitate</li>
          </ul>
          <p style="font-size:12px;color:#999;margin-top:24px">PS: Panda nu garanteaza ca retetele vor iesi exact ca in poza. Garanteaza doar sarcasticul.</p>
          ${btn('Mergi la Bucataria lui Panda 🐼', 'https://bucatarialuipanda.ro')}
        </div>
      </div>`;
