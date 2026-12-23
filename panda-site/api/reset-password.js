import admin from 'firebase-admin';
import { esc, brandStyle, trimiteEmail } from './_email.js';

// Initializeaza Firebase Admin o singura data
if (!admin.apps.length) {
  try {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}');
    admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
  } catch(e) {
    console.error('[Reset] Firebase Admin init error:', e.message);
  }
}

const PE_CONT = 3;               // emailuri de resetare pe ora, pe cont
const PE_SITE = 50;              // pe zi, pe tot site-ul (Resend are limita zilnica)
const ORA_MS = 60 * 60 * 1000;
const DURATA_MIN_MS = 4000;      // raspunsul dureaza la fel, cu sau fara cont

// Raspunsul e acelasi pentru orice adresa: nu spune daca exista cont, daca e Google sau daca s-a atins limita.
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).end();

  const email = String(req.body?.email || '').trim();
  if (!/^[^\s@]+@[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Email required' });

  try {
    await Promise.all([trimiteResetare(email), new Promise(r => setTimeout(r, DURATA_MIN_MS))]);
  } catch(e) {
    console.error('[Reset] Error:', e.message);
    return res.status(500).json({ error: 'Server error' });
  }
  return res.status(200).json({ ok: true });
}

async function trimiteResetare(email) {
  let user;
  try {
    user = await admin.auth().getUserByEmail(email);
  } catch(e) {
    if (e.code === 'auth/user-not-found' || e.code === 'auth/invalid-email') return;
    throw e;
  }
  if (!(await permis(user.uid))) return;

  // Contul doar cu Google nu are parola: ii spunem asta pe email, nu in pagina
  if (user.providerData.length === 1 && user.providerData[0].providerId === 'google.com') {
    await trimiteEmail({ to: user.email, subject: '🔐 Contul tau foloseste Google — Bucataria lui Panda', html: emailGoogle() });
    return;
  }
  const link = await admin.auth().generatePasswordResetLink(user.email, { url: 'https://bucatarialuipanda.ro', handleCodeInApp: false });
  await trimiteEmail({ to: user.email, subject: '🔐 Resetare parola — Bucataria lui Panda', html: buildResetEmail(esc(user.email), esc(link)) });
}

// Numara atomic, in documente la care browserul nu are acces
function permis(uid) {
  const db = admin.firestore();
  const contRef = db.collection('limite').doc('reset-' + uid), siteRef = db.collection('limite').doc('resetari');
  const acum = Date.now(), azi = new Date(acum).toISOString().slice(0, 10);
  return db.runTransaction(async t => {
    const [cont, site] = await t.getAll(contRef, siteRef);
    const recente = (cont.data()?.trimise || []).filter(ms => acum - ms < ORA_MS);
    const n = site.data()?.zi === azi ? site.data().n : 0;
    if (recente.length >= PE_CONT || n >= PE_SITE) return false;
    t.set(contRef, { trimise: [...recente, acum] });
    t.set(siteRef, { zi: azi, n: n + 1 });
    return true;
  });
}

function emailGoogle() {
  return `<div style="${brandStyle}">
    <h2 style="color:#2B2B2B">Nu ai parola aici. Panda a cautat.</h2>
    <p>Cineva (probabil tu) a cerut resetarea parolei, dar contul tau de pe Bucataria lui Panda intra prin Google. Apasa "Continua cu Google" pe <a href="https://bucatarialuipanda.ro">bucatarialuipanda.ro</a>; daca ai uitat parola Google, o resetezi la Google.</p>
    <p style="font-size:12px;color:#999;margin-top:24px">Daca nu ai cerut tu asta, ignora acest email. Panda te va ignora la randul lui. Fair.</p>
  </div>`;
}

function buildResetEmail(email, link) {
  return `
  <div style="font-family:Nunito,sans-serif;max-width:560px;margin:0 auto">
    <div style="background:#1A1A1A;padding:32px;border-radius:16px 16px 0 0;text-align:center">
      <div style="font-size:48px">🔐</div>
      <h1 style="color:#7FB069;font-family:Georgia,serif;margin:8px 0">Bucataria lui Panda</h1>
    </div>
    <div style="background:#f9f9f7;padding:32px;border-radius:0 0 16px 16px">
      <h2 style="color:#2B2B2B">Ai uitat parola? Panda nu judeca.</h2>
      <p>Cineva (probabil tu) a cerut resetarea parolei pentru <b>${email}</b>.</p>
      <p>Apasa butonul de mai jos — linkul expira in <b>1 ora</b>. Ca si rabdarea lui Panda.</p>
      <a href="${link}" style="display:inline-block;background:#7FB069;color:white;font-weight:700;padding:14px 32px;border-radius:30px;text-decoration:none;margin-top:8px;font-size:16px">
        🔑 Reseteaza parola
      </a>
      <p style="margin-top:24px;font-size:13px;color:#555">Sau copiaza linkul:</p>
      <p style="font-size:11px;color:#999;word-break:break-all;background:#eee;padding:8px;border-radius:8px">${link}</p>
      <p style="font-size:12px;color:#999;margin-top:24px">Daca nu ai cerut tu resetarea, ignora acest email. Panda te va ignora la randul lui. Fair.</p>
    </div>
  </div>`;
}
