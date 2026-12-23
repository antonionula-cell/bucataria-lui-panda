// Valorile retetelor statice: calculate din ingrediente si la zi in index.html
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RETETE, RETETE_ALIMENTE, portie } from '../../panda-site/fit/retete.js';
import { ALIMENTE_BY_ID } from '../../panda-site/fit/alimente.js';
import { totaluri, ajusteazaPlan } from '../../panda-site/fit/core.js';
import { cuValori } from '../../scripts/valori-retete.mjs';

const pagina = readFileSync(new URL('../../panda-site/index.html', import.meta.url), 'utf8');

test('fiecare reteta statica din pagina are valori, si invers', () => {
  const dinPagina = [...pagina.matchAll(/<div class="moverlay" id="m-([\w-]+)"/g)].map(m => m[1]).filter(id => id !== 'propune');
  assert.deepEqual(dinPagina.sort(), Object.keys(RETETE).sort());
});

test('toate ingredientele exista in baza de alimente', () => {
  for (const [id, r] of Object.entries(RETETE)) for (const a of Object.keys(r.items)) assert.ok(ALIMENTE_BY_ID[a], `${id}: ${a}`);
});

test('cifrele din index.html sunt cele calculate (altfel: node scripts/valori-retete.mjs)', () => {
  assert.equal(cuValori(pagina) === pagina, true);
});

test('o portie din jurnal da aceleasi valori ca reteta', () => {
  for (const a of RETETE_ALIMENTE) {
    const v = portie(a.id.replace('reteta-', '')), t = totaluri([{ id: a.id, grame: a.u.g }]);
    assert.ok(Math.abs(t.kcal - v.kcal) <= v.kcal * 0.03 + 1, `${a.id}: ${t.kcal} fata de ${v.kcal}`);
  }
});

test('prajitura in cana: suma ingredientelor', () => {
  // mar 78 + cacao 68,4 + ou 71,5 + unt de arahide 47,04
  assert.equal(Math.round(portie('cana').kcal), 265);
});

test('planul AI nu poate folosi retetele, doar alimente simple', () => {
  assert.equal(ajusteazaPlan([{ nume: 'x', items: [{ id: 'reteta-cookies', grame: 100 }] }], { kcal: 2000, p: 100 }).motiv, 'gol');
});
