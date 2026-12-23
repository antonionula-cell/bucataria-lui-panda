// Limitele cererilor catre Gemini, numarate in Firestore: pe cont (24h) si pe tot site-ul.
// Campurile stau in users/{uid} si sunt blocate pentru user in firestore.rules.
import admin from 'firebase-admin';

const LIMITE_CONT = {
  aiSearches: { max: 10, nume: 'cautari' },        // aceeasi cifra ca AI_DAILY_LIMIT din index.html
  aiRetete:   { max: 20, nume: 'retete complete' },
  aiPoze:     { max: 5, nume: 'poze' }             // poza cu frigiderul
};
const LIMITA_SITE = 200; // cereri pe zi, toti userii
const ZI_MS = 24 * 60 * 60 * 1000;

// Rezerva o cerere, atomic. Intoarce null daca e permisa, altfel mesajul pentru user.
export async function rezerva(uid, camp) {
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
    if (n >= LIMITE_CONT[camp].max) {
      const ore = Math.ceil((Date.parse(resetAt) - acum) / 3600000);
      return `Ai folosit toate cele ${LIMITE_CONT[camp].max} ${LIMITE_CONT[camp].nume} de azi. Limita se reseteaza in ~${ore} ore.`;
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
export async function elibereaza(uid, camp) {
  const minus = admin.firestore.FieldValue.increment(-1);
  await admin.firestore().collection('users').doc(uid).update({
    [camp + '.count']: minus,
    ...(camp === 'aiSearches' && { totalSearches: minus })
  }).catch(e => console.error('[Limite] elibereaza:', e.message));
}
