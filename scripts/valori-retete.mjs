// Scrie in panda-site/index.html valorile nutritionale ale retetelor statice, calculate din panda-site/fit/retete.js.
// De rulat dupa orice schimbare in retete.js sau alimente.js:  node scripts/valori-retete.mjs
// tests/fit/retete.test.mjs pica daca pagina a ramas in urma.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { RETETE, portie } from '../panda-site/fit/retete.js';

const PAGINA = new URL('../panda-site/index.html', import.meta.url);

export function bloc(id) {
  const v = portie(id);
  const cutie = (val, nume) => `    <div class="mbox"><div class="mval">${val}</div><div class="mlbl">${nume}</div></div>`;
  return [
    `   <!-- valori:${id} -->`,
    '   <div class="macros">',
    cutie('~' + Math.round(v.kcal / 5) * 5, 'Calorii'),
    cutie(Math.round(v.p) + 'g', 'Proteine'),
    cutie(Math.round(v.c) + 'g', 'Carbohidrati'),
    cutie(Math.round(v.g) + 'g', 'Grasimi'),
    '   </div>',
    `   <p class="macros-nota">Pe ${RETETE[id].pe}. Calculat din ingrediente, aproximativ. <a href="/fit?reteta=${id}">Adauga in jurnal</a></p>`,
    '   <!-- /valori -->'
  ].join('\n') + '\n';
}

export function cuValori(html) {
  for (const id of Object.keys(RETETE)) {
    const start = html.indexOf(`id="m-${id}"`);
    const corp = html.indexOf('<div class="mbody">\n', start) + '<div class="mbody">\n'.length;
    if (start < 0) throw new Error('Reteta lipseste din pagina: ' + id);
    // Inlocuieste blocul generat sau, prima data, cifrele scrise de mana
    const vechi = html.slice(corp).match(/^ *<!-- valori:[\s\S]*?<!-- \/valori -->\n|^ *<div class="macros">\n(?: *<div class="mbox">.*\n)+ *<\/div>\n/);
    html = html.slice(0, corp) + bloc(id) + html.slice(corp + (vechi ? vechi[0].length : 0));
  }
  return html;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(PAGINA, cuValori(readFileSync(PAGINA, 'utf8')));
  console.log('Valori scrise pentru', Object.keys(RETETE).length, 'retete.');
}
