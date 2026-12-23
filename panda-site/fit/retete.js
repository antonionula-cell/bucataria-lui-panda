// Retetele statice ale lui Panda, cu cantitatile din site trecute in grame (ID-ul e cel din #cb-...).
// Valorile nutritionale se calculeaza de aici; cifrele din index.html sunt generate cu scripts/valori-retete.mjs.
// Ce scrie „dupa gust” sau „pentru prajit” e estimat; praful de copt, sarea, vanilia si drojdia se ignora.
import { ALIMENTE_BY_ID } from './alimente.js';

export const RETETE = {
  'brownies': { nume: 'Brownies Proteice', portii: 8, pe: 'bucata', items: { 'iaurt-grecesc-2': 200, cacao: 40, ou: 100, miere: 60, 'ciocolata-neagra': 50 } },
  'cookies': { nume: 'Cookies Crocante', portii: 14, pe: 'cookie', items: { zahar: 250, unt: 112, ou: 50, 'faina-alba': 157, 'ciocolata-lapte': 70, 'ciocolata-neagra': 70 } },
  'zabaglione': { nume: 'Zabaglione Fara Alcool', portii: 4, pe: 'portie', items: { galbenus: 72, zahar: 80, 'suc-portocale': 120 } },
  'nutella': { nume: 'Biscuiti cu Nutella', portii: 14, pe: 'biscuit, fara inghetata', items: { 'crema-alune-cacao': 190, 'faina-alba': 60, ou: 50 } },
  'cana': { nume: 'Prajitura Fara Faina in Cana', portii: 1, pe: 'portie', items: { mar: 150, cacao: 30, ou: 50, 'unt-arahide': 8 } },
  'muffins': { nume: 'Muffin Cups cu Unt de Arahide (Lot 06)', portii: 8, pe: 'bucata', items: { 'unt-arahide': 128, 'iaurt-grecesc-2': 120, ou: 50, miere: 40, 'proteina-pudra': 30, ovaz: 60, 'ciocolata-neagra': 45 } },
  'browniefructe': { nume: 'Brownie Ciocolata & Fructe de Padure', portii: 6, pe: 'portie', items: { banana: 300, cacao: 40, 'proteina-pudra': 30, miere: 20, 'ciocolata-neagra': 40, 'fructe-padure': 100 } },
  'bagels': { nume: 'Bagels cu Oua, Bacon & Cottage Cheese', portii: 8, pe: 'bagel', items: { 'bacon-prajit': 120, ou: 800, parmezan: 10, cottage: 400, bagel: 800, cheddar: 160 } },
  'pbmuffins': { nume: 'Muffin Cups cu Unt de Arahide (Lot 09)', portii: 8, pe: 'bucata', items: { 'unt-arahide': 128, 'iaurt-grecesc-2': 120, ou: 50, miere: 40, 'proteina-pudra': 30, ovaz: 60, 'ciocolata-neagra': 45 } },
  'nt-banichki': { nume: 'Turtite cu Ciocolata si Banane', portii: 9, pe: 'turtita', items: { 'foi-placinta': 150, banana: 120, unt: 50, zahar: 5, ulei: 5, 'crema-alune-cacao': 68 } },
  'nt-molnarka': { nume: 'Clatite Rulate cu Nutella', portii: 12, pe: 'portie', items: { 'lapte-35': 200, ou: 150, 'faina-alba': 140, banana: 120, capsuni: 250, 'crema-alune-cacao': 180 } },
  'nt-topfen': { nume: 'Foitaj cu Branza de Vaci', portii: 8, pe: 'bucata', items: { foietaj: 270, 'branza-vaci': 300, gris: 24, galbenus: 18, 'smantana-20': 30, zahar: 20, ou: 50, 'crema-alune-cacao': 120 } },
  'nt-babovka': { nume: 'Pandispan Babovka cu Nutella', portii: 16, pe: 'portie', items: { unt: 180, zahar: 280, ou: 200, 'faina-alba': 330, 'lapte-35': 125, cacao: 10, zmeura: 100, 'crema-alune-cacao': 240 } },
  'nt-koulouri': { nume: 'Covrigi Grecesti cu Susan', portii: 15, pe: 'covrig', items: { zahar: 40, 'faina-alba': 720, 'ulei-masline': 30, miere: 7, susan: 200, 'crema-alune-cacao': 225 } },
  'nt-rulouri': { nume: 'Rulouri Crocante cu Nutella', portii: 8, pe: 'rulou', items: { unt: 130, 'faina-alba': 450, zahar: 40, ou: 50, 'lapte-35': 15, 'crema-alune-cacao': 120 } },
  'nt-churros': { nume: 'Churros cu Nutella', portii: 11, pe: 'portie', items: { 'faina-alba': 150, 'lapte-35': 125, albus: 33, 'ulei-masline': 40, 'crema-alune-cacao': 165 } },
  'nt-poffertjes': { nume: 'Poffertjes cu Fructe de Padure si Nutella', portii: 6, pe: 'portie', items: { 'lapte-35': 300, 'faina-alba': 250, zahar: 13, ou: 100, unt: 15, 'fructe-padure': 150, 'crema-alune-cacao': 90 } },
  'nt-clatitep': { nume: 'Clatite Pufoase cu Nutella', portii: 4, pe: 'portie', items: { ou: 300, zahar: 75, 'lapte-35': 20, 'faina-alba': 80, amidon: 20, capsuni: 250, banana: 120, 'crema-alune-cacao': 60 } },
  'nt-nalangate': { nume: 'Nalangate cu Nutella', portii: 20, pe: 'bucata', items: { 'faina-alba': 225, 'lapte-35': 100, iaurt: 200, zahar: 43, ou: 50, 'ulei-cocos': 46, 'crema-alune-cacao': 300 } },
  'nt-clatitez': { nume: 'Clatite cu Zmeura si Mascarpone', portii: 8, pe: 'clatita', items: { 'faina-alba': 190, ou: 100, 'lapte-35': 250, zmeura: 100, mascarpone: 80, 'crema-alune-cacao': 120 } },
  'nt-mousse': { nume: 'Mousse cu Nutella', portii: 4, pe: 'portie', items: { frisca: 30, 'crema-alune-cacao': 60, bezea: 88, 'fructe-padure': 100 } },
  'trokuti': { nume: 'Triunghiuri de Biscuiti fara Coacere', portii: 20, pe: 'bucata', items: { biscuiti: 275, 'lapte-35': 95, unt: 220, 'ciocolata-neagra': 170, zahar: 195, ou: 100, nuci: 210, cacao: 100 } }
};

// O portie: gramele ingredientelor (inainte de gatit) si valorile
export function portie(id) {
  const r = RETETE[id];
  const t = { grame: 0, kcal: 0, p: 0, c: 0, g: 0 };
  for (const [aid, grame] of Object.entries(r.items)) {
    const a = ALIMENTE_BY_ID[aid];
    t.grame += grame;
    for (const k of ['kcal', 'p', 'c', 'g']) t[k] += a[k] * grame / 100;
  }
  for (const k in t) t[k] /= r.portii;
  return t;
}

// Aceeasi forma ca in alimente.js, ca sa intre in jurnal; `u` = o portie
export const RETETE_ALIMENTE = Object.entries(RETETE).map(([id, r]) => {
  const v = portie(id), la100 = x => x / v.grame * 100;
  return { id: 'reteta-' + id, nume: 'Reteta Panda: ' + r.nume, kcal: la100(v.kcal), p: la100(v.p), c: la100(v.c), g: la100(v.g), u: { nume: 'portie', g: Math.round(v.grame) } };
});
export const RETETE_BY_ID = Object.fromEntries(RETETE_ALIMENTE.map(a => [a.id, a]));
