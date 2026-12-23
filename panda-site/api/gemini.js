import admin from 'firebase-admin';

// Initializeaza Firebase Admin o singura data
if (!admin.apps.length) {
  try {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || '{}');
    admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
  } catch(e) {
    console.error('[Gemini] Firebase Admin init error:', e.message);
  }
}

// ── In-memory rate limit store ──
const rateLimitStore = {};
const LIMIT = 5;
const WINDOW_MS = 15 * 60 * 1000;

// ── Limite pe server (Firestore), pe cont si pe tot site-ul ──
const LIMITE_CONT = {
  aiSearches: 10, // cautari pe 24h; aceeasi cifra ca AI_DAILY_LIMIT din index.html
  aiRetete: 20    // retete complete pe 24h
};
const LIMITA_SITE = 200; // cereri pe zi, toti userii
const MAX_PROMPT = 10000;
const ZI_MS = 24 * 60 * 60 * 1000;

// Rezerva o cerere, atomic. Intoarce null daca e permisa, altfel mesajul pentru user.
async function rezerva(uid, camp) {
  const db = admin.firestore();
  const userRef = db.collection('users').doc(uid), siteRef = db.collection('limite').doc('gemini');
  const acum = Date.now(), azi = new Date(acum).toISOString().slice(0, 10);
  return db.runTransaction(async t => {
    const [user, site] = await t.getAll(userRef, siteRef);
    const s = site.data()?.zi === azi ? site.data().n : 0;
    if (s >= LIMITA_SITE) return 'Panda a gatit destul pentru azi. Limita zilnica atinsa. Revino maine. 🐼💤';

    const vechi = user.get(camp);
    const activ = vechi?.resetAt && Date.parse(vechi.resetAt) > acum;
    const n = activ ? Math.max(0, Number(vechi.count) || 0) : 0;
    const resetAt = activ ? vechi.resetAt : new Date(acum + ZI_MS).toISOString();
    if (n >= LIMITE_CONT[camp]) {
      const ore = Math.ceil((Date.parse(resetAt) - acum) / 3600000);
      return `Ai folosit toate cele ${LIMITE_CONT[camp]} ${camp === 'aiSearches' ? 'cautari' : 'retete complete'} de azi. Limita se reseteaza in ~${ore} ore.`;
    }
    t.set(userRef, {
      [camp]: { count: n + 1, resetAt },
      ...(camp === 'aiSearches' && { totalSearches: admin.firestore.FieldValue.increment(1) })
    }, { merge: true });
    t.set(siteRef, { zi: azi, n: s + 1 });
    return null;
  });
}

// Gemini n-a raspuns: cererea nu se numara la cont (la limita pe site ramane numarata)
async function elibereaza(uid, camp) {
  const minus = admin.firestore.FieldValue.increment(-1);
  await admin.firestore().collection('users').doc(uid).update({
    [camp + '.count']: minus,
    ...(camp === 'aiSearches' && { totalSearches: minus })
  }).catch(e => console.error('[Gemini] elibereaza:', e.message));
}

function checkRateLimit(ip) {
  const now = Date.now();
  const entry = rateLimitStore[ip];
  if (!entry || now > entry.resetAt) {
    rateLimitStore[ip] = { count: 1, resetAt: now + WINDOW_MS };
    return { allowed: true, remaining: LIMIT - 1, resetIn: Math.ceil(WINDOW_MS / 60000) };
  }
  if (entry.count >= LIMIT) {
    const resetIn = Math.ceil((entry.resetAt - now) / 60000);
    return { allowed: false, remaining: 0, resetIn };
  }
  entry.count++;
  return { allowed: true, remaining: LIMIT - entry.count, resetIn: Math.ceil((entry.resetAt - now) / 60000) };
}

export default async function handler(req, res) {
  // CORS
  const allowedOrigins = ['https://bucatarialuipanda.ro', 'https://www.bucatarialuipanda.ro', 'https://bucataria-lui-panda.vercel.app'];
  const origin = req.headers.origin;
  if (allowedOrigins.includes(origin)) res.setHeader('Access-Control-Allow-Origin', origin);
  else res.setHeader('Access-Control-Allow-Origin', allowedOrigins[0]);
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  // Kill switch
  if (process.env.GEMINI_DISABLED === 'true') {
    return res.status(503).json({ error: 'Functia AI e temporar dezactivata. Revino curand. 🐼' });
  }

  // Doar conturi cu email verificat: fara asta oricine ar folosi creditul Gemini
  const { prompt, tip, idToken } = req.body || {};
  let user;
  try {
    user = await admin.auth().verifyIdToken(idToken || '');
  } catch(e) {
    return res.status(401).json({ error: 'Sesiunea a expirat. Reincarca pagina si intra din nou in cont.' });
  }
  if (!user.email_verified) return res.status(403).json({ error: 'Verifica-ti intai emailul, apoi intra din nou in cont.' });
  if (typeof prompt !== 'string' || !prompt || prompt.length > MAX_PROMPT) return res.status(400).json({ error: 'Invalid prompt' });

  // Rate limit by IP
  const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim()
    || req.headers['x-real-ip']
    || 'unknown';
  const rl = checkRateLimit(ip);
  if (!rl.allowed) {
    return res.status(429).json({
      error: `Panda e obosit. Ai folosit toate cele ${LIMIT} incercari. Mai asteapta ${rl.resetIn} minute. 🐼💤`
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'GEMINI_API_KEY not configured' });

  // Tot ce nu e declarat cautare intra la limita de retete complete
  const camp = tip === 'cautare' ? 'aiSearches' : 'aiRetete';
  try {
    const refuz = await rezerva(user.uid, camp);
    if (refuz) return res.status(429).json({ error: refuz });
  } catch(e) {
    console.error('[Gemini] Limita:', e.message);
    return res.status(500).json({ error: 'Server error' }); // fara limita verificata, nu chemam Gemini
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.8,
            maxOutputTokens: 4096,
            thinkingConfig: { thinkingBudget: 0 }
          }
        })
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      await elibereaza(user.uid, camp);
      return res.status(response.status).json({ error: 'Gemini API error: ' + errText });
    }

    const data = await response.json();
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const text = parts.filter(p => !p.thought).map(p => p.text || '').join('\n')
      || parts.map(p => p.text || '').join('\n')
      || '';

    return res.status(200).json({ text });

  } catch(e) {
    await elibereaza(user.uid, camp);
    return res.status(500).json({ error: 'Server error: ' + e.message });
  }
}
