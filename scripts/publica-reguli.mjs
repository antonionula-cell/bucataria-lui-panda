// Publica firestore.rules in Firebase, fara copiat in consola (acelasi mod ca la CeJucam).
// Foloseste login-ul gcloud al celui care ruleaza; nicio cheie in repo.
//   node scripts/publica-reguli.mjs --check   doar valideaza si spune daca difera de cele live
//   node scripts/publica-reguli.mjs           valideaza, publica, citeste inapoi
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const PROIECT = 'bucataria-lui-panda';
const BAZA = 'https://firebaserules.googleapis.com/v1/';
const RELEASE = `projects/${PROIECT}/releases/cloud.firestore`;
const sursa = readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
const source = { files: [{ name: 'firestore.rules', content: sursa }] };

const token = execSync(`${process.env.HOME}/google-cloud-sdk/bin/gcloud auth print-access-token`, { encoding: 'utf8' }).trim();
const api = async (cale, method = 'GET', body) => {
  const resp = await fetch(BAZA + cale, {
    method, body: body && JSON.stringify(body),
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'X-Goog-User-Project': PROIECT }
  });
  const data = await resp.json();
  if (!resp.ok) throw new Error(`${method} ${cale}: ${resp.status} ${data.error?.message}`);
  return data;
};
const live = async () => {
  const { rulesetName } = await api(RELEASE);
  return { rulesetName, text: (await api(rulesetName)).source.files[0].content };
};

// 1. Validare: o eroare opreste tot
const { issues = [] } = await api(`projects/${PROIECT}:test`, 'POST', { source });
for (const i of issues) console.log(`${i.severity} rand ${i.sourcePosition?.line}: ${i.description}`);
if (issues.some(i => i.severity === 'ERROR')) {
  console.error('Regulile au erori: nu public nimic.');
  process.exit(1);
}

const inainte = await live();
if (inainte.text.trim() === sursa.trim()) {
  console.log('Regulile live sunt deja identice cu firestore.rules:', inainte.rulesetName);
} else if (process.argv.includes('--check')) {
  console.log('Regulile sunt valide si difera de cele live:', inainte.rulesetName);
} else {
  // 2. Un ruleset nou, apoi release-ul arata spre el
  const nou = await api(`projects/${PROIECT}/rulesets`, 'POST', { source });
  await api(RELEASE, 'PATCH', { release: { name: RELEASE, rulesetName: nou.name } });

  // 3. Citire inapoi
  const dupa = await live();
  if (dupa.text !== sursa) {
    console.error('ATENTIE: regulile live difera de firestore.rules dupa publicare!');
    process.exit(1);
  }
  console.log(`Publicat: ${dupa.rulesetName}\nInainte (pentru rollback): ${inainte.rulesetName}`);
}
