# Latest changes — Bucataria lui Panda

Jurnalul tuturor modificarilor din repo. Cea mai noua intrare sta sus. Ora e ora Romaniei (Europe/Bucharest).

Format:

```
## 2026-12-23 18:18 — Regula: merge fara intrebare
- Cine: Claude (laptop), la cererea lui Antonio
- Branch: `regula-merge`
- Ce s-a facut: `CLAUDE.md`, punctul 5 din flux: merge in `main` fara sa mai fie intrebat Antonio, dupa ce verificarile trec. Regulile Firestore din `frigider-si-valori` publicate: ruleset `58cdfc30-06be-42e1-a522-01acc1f5dc2d` (rollback: `0c09ce72-3d2e-4765-b6f2-77583f3a316d`).
- Fisiere: `CLAUDE.md`, `LATEST_CHANGES.md`
- Stare: in `main`

## 2026-12-23 18:17 — Poza cu frigiderul + valori nutritionale pe retete
- Cine: Claude (laptop), la cererea lui Antonio
- Branch: `frigider-si-valori`
- Ce s-a facut:
  - **Poza cu frigiderul**: buton in „Ce avem in casa”. Poza se micsoreaza in browser, `api/frigider.js` o trimite la Gemini, care intoarce doar lista de alimente (curatata pe server); pagina bifeaza butoanele potrivite, pune restul la „Alte ingrediente”, iar „Ce pot gati cu astea?” porneste cautarea. Cont cu email verificat, 5 poze pe 24h (`users.aiPoze`), poza nu se salveaza. Numaratoarea limitelor e mutata in `api/_limite.js`.
  - **Valori nutritionale** pe toate cele 22 de retete statice, calculate din ingrediente (`fit/retete.js`) si scrise in pagina de `scripts/valori-retete.mjs`; un test pica daca raman in urma. Corectate cifrele scrise de mana care nu se potriveau cu ingredientele: brownies ~130 → ~110, muffin cups (ambele) ~130 → ~205, bagels 513 → ~625, triunghiuri ~220 → ~320 calorii. Cookies: „~3 cookies” → ~14 (720 g de aluat). 7 alimente noi in baza de date.
  - **„Adauga in jurnal”** din reteta deschide `/fit` cu o portie completata; retetele apar si in lista de alimente din jurnal.
  - **Email catre admin** la cererea unui plan, fara nume si fara tipul planului.
  - Politica: poza cu frigiderul. Reguli: `aiPoze` blocat pentru user. O poza necitibila la „Propune reteta” da acum mesaj, nu mai ramane agatata. `sw.js` CACHE `panda-v32`.
- Verificat local: 24 teste de calcul, 65/65 reguli, API-urile in emulatoare (Gemini si Resend simulate), fluxul pozei si al jurnalului in browser cu cont simulat, 375px. **Netestat: recunoasterea reala a unei poze de catre Gemini.**
- La publicare: intai deploy, apoi `node scripts/publica-reguli.mjs`.
- Fisiere: `panda-site/api/frigider.js`, `panda-site/api/_limite.js`, `panda-site/api/gemini.js`, `panda-site/api/fit-plan.js`, `panda-site/fit/*`, `panda-site/index.html`, `panda-site/sw.js`, `scripts/valori-retete.mjs`, `firestore.rules`, `tests/*`, `SPRINTS/sprint-nutritie.md`, `CLAUDE.md`, `LATEST_CHANGES.md`
- Stare: in `main` (merge 2026-12-23 18:17, live); regulile publicate imediat dupa deploy, cu `scripts/publica-reguli.mjs`

## 2026-12-23 17:43 — Curatenie: Netlify scos complet
- Cine: Antonio (site-ul de pe Netlify), Claude (laptop) codul
- Branch: `curatenie-netlify`
- Ce s-a facut: Antonio a sters `bucataria-lui-panda.netlify.app`, unde functia Gemini raspundea inca fara login; verificat: 404 pe pagina si pe functie. Din repo sterse `panda-site/netlify/`, `panda-site/netlify.toml` si `PANDA_CONTEXT.md` (era deja doar o trimitere la `CLAUDE.md`). `sw.js`: exceptia pentru API-uri verifica `/api/` in loc de `/.netlify/`; fara internet, un apel la API primea `index.html` in loc de eroare. CACHE `panda-v31`.
- Fisiere: `panda-site/netlify/`, `panda-site/netlify.toml`, `PANDA_CONTEXT.md` (sterse), `panda-site/sw.js`, `SPRINTS/sprint-telefon-1.md`, `LATEST_CHANGES.md`
- Stare: in `main` (merge 2026-12-23 17:46, live)

## 2026-12-23 11:26 — Securitate: /api/reset-password nu mai arata cine are cont
- Cine: Claude (laptop), la cererea lui Antonio
- Branch: `reset-parola`
- Ce s-a facut: raspuns identic si aceeasi durata (minim 4 s) pentru orice adresa, cu sau fara cont. Contul doar cu Google afla pe email ca intra prin Google, nu din pagina. Limite atomice pe server: 3 emailuri pe ora pe cont (`limite/reset-{uid}`, sters odata cu contul), 50 pe zi pe site (`limite/resetari`). Trimiterea trece prin `api/_email.js`. In pagina, un singur mesaj; daca serverul da eroare, se foloseste resetarea Firebase (inainte scria „trimis” si la eroare). Protectia Firebase contra ghicirii adreselor era deja pornita. `sw.js` CACHE `panda-v30`.
- Verificat local: 8 verificari in emulatoarele Firebase, cu Resend simulat; mesajul din pagina. Netestat: un email real, pe Vercel.
- Fisiere: `panda-site/api/reset-password.js`, `panda-site/api/delete-account.js`, `panda-site/index.html`, `panda-site/sw.js`, `SPRINTS/sprint-telefon-1.md`, `CLAUDE.md`, `LATEST_CHANGES.md`
- Stare: in `main` (merge 2026-12-23 11:27, live)

## 2026-12-23 11:19 — Regulile Firestore se publica din script
- Cine: Claude (laptop), la cererea lui Antonio
- Branch: `publica-reguli`
- Ce s-a facut: `scripts/publica-reguli.mjs`, adaptat dupa cel de la CeJucam: valideaza regulile la Firebase, le publica si le citeste inapoi, cu login-ul `gcloud` al lui Antonio. Folosit pentru regulile din `securitate-api` (userul nu-si mai poate schimba `aiSearches` si `aiRetete`): publicat ruleset `0c09ce72-3d2e-4765-b6f2-77583f3a316d`. Rollback: `5188d641-e38a-472b-800f-9caf1a26d226`.
- Fisiere: `scripts/publica-reguli.mjs`, `firestore.rules` (doar comentariul), `CLAUDE.md`, `LATEST_CHANGES.md`
- Stare: in `main`; regulile sunt live

## 2026-12-23 10:47 — Securitate: /api/notify si /api/gemini inchise
- Cine: Claude (laptop), la cererea lui Antonio
- Branch: `securitate-api`
- Ce s-a facut: **notify**: oricine putea trimite emailuri de pe `panda@` catre orice adresa, inclusiv sablonul nefolosit `reset_password`, cu link ales de el (phishing). Sters sablonul; `new_user` cere sesiune Firebase, trimite adminului si (la conturile cu parola) bun venit, pe emailul din sesiune, o singura data (`emailTrimis` pe `notifications/{uid}_reg`); `site_error` merge fara login, doar la admin, cel mult 40 pe zi (`limite/erori`); emailul de propunere pleaca din `propose.js`, dupa Turnstile, cu textul scapat. Trimiterea comuna e in `api/_email.js`. **gemini**: cere cont cu email verificat; limitele se numara atomic pe server (10 cautari + 20 de retete complete pe 24h pe cont, 200 de cereri pe zi pe site; esecurile Gemini nu se numara la cont). Regulile Firestore blocheaza `aiSearches` si `aiRetete` pentru user. Butonul admin „Reset AI” le reseteaza pe ambele. Politica: mentionat si contorul de retete. Bifate in sprinturi si sarcinile rezolvate din octombrie. `sw.js` CACHE `panda-v29`.
- Verificat local: 26 de verificari pe functiile compilate CommonJS, in emulatoarele Firebase, cu Gemini si Resend simulate; reguli 64/64; pagina se incarca fara erori. Netestat: cu un cont real, pe Vercel.
- **Ordinea la publicare: intai merge + deploy, apoi `firestore.rules` in consola.** Invers, cautarea AI din versiunea veche a site-ului se opreste.
- Fisiere: `panda-site/api/_email.js`, `panda-site/api/notify.js`, `panda-site/api/gemini.js`, `panda-site/api/propose.js`, `panda-site/index.html`, `panda-site/sw.js`, `firestore.rules`, `tests/firestore-rules/rules.test.mjs`, `SPRINTS/*`, `CLAUDE.md`, `LATEST_CHANGES.md`
- Stare: in `main` (merge 2026-12-23 10:53, live); regulile publicate la 2026-12-23 11:19

## 2026-11-14 23:36 — Fix 2: API-urile Panda Fit merg in productie
- Cine: Claude (laptop), la cererea lui Antonio
- Branch: `fix-fit-api-2`
- Ce s-a facut: un diagnostic temporar (`api/fit-diag.mjs`, sters acum) a aratat cauza reala: la build, Vercel transforma si `fit/*.js` (importate de functii) in CommonJS, dar `fit/package.json` (`"type": "module"`, pus pentru teste) ii spunea lui Node ca sunt module ES → „exports is not defined”. Scos `fit/package.json`, functiile readuse la `.js`, ca toate celelalte. Browserul incarca tot fisierele originale (module ES). Testele `tests/fit/` trec si fara el (Node detecteaza singur modulul).
- Fisiere: `panda-site/api/fit-plan.js`, `panda-site/api/fit-jurnal.js`, `panda-site/fit/package.json` (sters), `panda-site/api/fit-diag.mjs` (sters), `CLAUDE.md`, `LATEST_CHANGES.md`
- Stare: in `main` (merge 2026-11-14 23:36, live)

## 2026-11-14 23:31 — Fix: API-urile Panda Fit crapau in productie
- Cine: Claude (laptop), la cererea lui Antonio
- Branch: `fix-fit-api`
- Ce s-a facut: dupa deploy, `/api/fit-plan` si `/api/fit-jurnal` dadeau 500 `FUNCTION_INVOCATION_FAILED` la orice cerere: sunt singurele functii care importa module ES din `fit/` (`core.js`, `alimente.js`), iar Vercel compileaza `api/*.js` in CommonJS. Redenumite in `.mjs`, ca Vercel sa le ruleze direct ca module ES (adresele raman aceleasi). Celelalte functii neatinse. Verificat local: ambele se incarca si raspund 401 fara login. **N-a rezolvat in productie** (vezi intrarea urmatoare).
- Fisiere: `panda-site/api/fit-plan.mjs`, `panda-site/api/fit-jurnal.mjs`, `CLAUDE.md`, `LATEST_CHANGES.md`
- Stare: in `main` (merge 2026-11-14 23:31, live)

## 2026-11-14 22:17 — Panda Fit (fara plata): calculator, jurnal, greutate, plan AI cu aprobare
- Cine: Claude (laptop), la cererea lui Antonio
- Branch: `sprint-nutritie`
- Ce s-a facut: pagina noua `/fit` (`panda-site/fit/`), care arata ca al treilea tab („Panda Fit”, „Fit” pe telefon); tab-ul apare si pe site. Fara cont: calculatorul arata doar caloriile, macro-urile sunt blurate (in pagina nu ajung cifrele), cu invitatie la cont (`/?cont=fit` / `fit-nou` deschide fereastra de cont si te intoarce la `/fit`). Cu cont: consimtamant explicit (GDPR art. 9) inainte de salvare; profil (sex M/F/prefer sa nu spun, varsta, kg, cm, activitate, obiectiv, restrictii, afectiuni); necesar cu Mifflin-St Jeor si limite de siguranta (minim de calorii, fara deficit sub 18 ani sau la IMC sub 18,5, afectiuni = fara calcul); moduri zi normala / proteica / carbo load; jurnal mancat/planificat cu text liber (`api/fit-jurnal.js`, Gemini doar recunoaste alimentele, cifrele din `alimente.js`, 30/zi) sau din lista; greutate cu grafic, tendinta si ajustare dupa 14 zile; plan alimentar AI pe 1 sau 3 zile (`api/fit-plan.js`): userul cere, adminul aproba in `/fit`, codul scaleaza portiile si verifica tintele, limita `users.fitPlanuri` (implicit 3 in 7 zile); export JSON si stergere. Reguli Firestore noi (`health`, `fitPlans`, `fitPlanuri` blocat pentru user) + 17 teste noi (59/59); 18 teste pentru calcule (`tests/fit/`). Stergerea contului include datele Fit. Politica (date de sanatate, art. 9) si Termeni (sectiunea 7. Panda Fit) actualizate. `#retete` si `#confidentialitate` deschid tab-ul / Politica din link. `vercel.json`: ruta `/fit`. `sitemap.xml`: `/fit`. `sw.js` CACHE `panda-v28`.
- Netestat: tot ce cere cont (consimtamant, jurnal, greutate, planuri, admin) si cele doua API-uri, care merg doar pe Vercel cu un cont real. Verificat local: teaser-ul, calculul, tab-urile pe 375px, linkurile `#retete` si `/?cont=fit-nou`.
- `firestore.rules` publicat de Antonio pe 2026-11-14 23:25 (ruleset `5188d641-e38a-472b-800f-9caf1a26d226`), verificat prin API: identic cu repo-ul. Merge si cu codul live: nu schimba nimic din ce foloseste site-ul. Rollback: ruleset-ul anterior din istoricul consolei.
- Fisiere: `panda-site/fit/*`, `panda-site/api/fit-plan.js`, `panda-site/api/fit-jurnal.js`, `panda-site/api/delete-account.js`, `panda-site/index.html`, `panda-site/sw.js`, `panda-site/vercel.json`, `panda-site/sitemap.xml`, `firestore.rules`, `tests/fit/*`, `tests/firestore-rules/rules.test.mjs`, `SPRINTS/*`, `CLAUDE.md`, `LATEST_CHANGES.md`
- Stare: in `main` (merge 2026-11-14 23:28, live)

## 2026-11-14 18:04 — Sprint Nutritie planificat (fara cod)
- Cine: Claude (laptop), la cererea lui Antonio
- Branch: `sprint-nutritie`
- Ce s-a facut: `SPRINTS/sprint-nutritie.md`: modulul „Panda Fit” (nume de lucru), cu plata. Functiile cerute (profil si necesar caloric, plan alimentar, „azi vreau proteic”, jurnal de macro, carbo load / protein load), 10 idei in plus (mod post, plan pe buget, lista de cumparaturi, gatit in avans etc.), limitele de siguranta, GDPR art. 9 pentru datele de sanatate, Gemini pe plan platit, baza de date cu alimente, cerintele pentru plata (PFA/SRL, ANPC, procesator), gratuit fata de Premium si 5 faze. Faza 0 = deciziile lui Antonio inainte de orice cod.
- Fisiere: `SPRINTS/sprint-nutritie.md`, `SPRINTS/README.md`, `LATEST_CHANGES.md`
- Stare: in `main` (merge 2026-11-14 23:28, live)

## 2026-11-13 19:21 — Banda CeJucam pe pagina principala: „Gatitul are pauze. Panda le umple.”
- Cine: Claude (laptop), la cererea lui Antonio
- Branch: `cejucam-cautare`
- Ce s-a facut: intre cautarea AI (si lista de retete) si citatul lui Panda, o banda mare in stilul cardurilor CeJucam: desenul cu panda in bucataria varza, titlu, text in balonul lui Panda si linkuri spre `/jocuri`, `/solo/cuvantul-ascuns` si `/live` (`utm_campaign=pauze`, numarate in GA doar cu consimtamant). „Ascunde 30 de zile” o ascunde impreuna cu cardurile din retete. Apare sub ambele tab-uri. Verificat local pe desktop si 375px. `sw.js` CACHE `panda-v27`.
- Fisiere: `panda-site/index.html`, `panda-site/sw.js`, `SPRINTS/sprint-cejucam.md`, `LATEST_CHANGES.md`
- Stare: in `main` (merge 2026-11-13 19:21, live)

## 2026-11-13 19:17 — Card CeJucam: Cuvantul ascuns in loc de Cuvant interzis
- Cine: Claude (laptop), la cererea lui Antonio
- Branch: `cuvantul-ascuns`
- Ce s-a facut: la retetele cu 20–29 de minute in cuptor (brownies, prajitura in cana, foitaj cu branza), cardul trimite acum la jocul solo „Cuvantul ascuns” (`cejucamazi.ro/solo/cuvantul-ascuns`, 14 definitii, 4 minute runda), cu text nou al lui Panda si butonul „Joaca Cuvantul ascuns”. Mima (cookies, congelator), Seara de jocuri si Quiz Live raman. Adresa luata din codul CeJucam (ruta `/solo/:id`); nu am putut deschide cejucamazi.ro de pe laptop (Zscaler). Verificat local: cele 3 retete au jocul nou, celelalte neschimbate. `sw.js` CACHE `panda-v26`.
- Fisiere: `panda-site/index.html`, `panda-site/sw.js`, `SPRINTS/sprint-cejucam.md`, `LATEST_CHANGES.md`
- Stare: in `main` (merge 2026-11-13 19:18, live)

## 2026-11-13 19:11 — Ilustratie pe cardul CeJucam: panda se joaca in bucataria varza
- Cine: Claude (laptop), la cererea lui Antonio
- Branch: `cejucam-ilustratie`
- Ce s-a facut: cardul CeJucam (P1, P2, P3) are acum un desen SVG facut de mana, inline (fara fisiere sau linkuri externe, ~7 KB): panda bucatar se joaca pe telefon, linistit, in timp ce oala da in foc, cuptorul coace, mixerul stropeste, punga de faina e rasturnata, un ou e spart pe jos, ceasul suna si zboara carti de joc. Culorile sunt tokenii site-ului. Aburul, bulele, ceasul si stropii se misca discret; miscarea se opreste la `prefers-reduced-motion`. Desktop: desenul in stanga (250px); telefon (sub 640px): deasupra textului, pe toata latimea. Verificat local pe desktop si 375px. `sw.js` CACHE `panda-v25`.
- Fisiere: `panda-site/index.html`, `panda-site/sw.js`, `LATEST_CHANGES.md`
- Stare: in `main` (merge 2026-11-13 19:14, live)

## 2026-11-13 19:02 — Sprint CeJucam P2: „Ai invitati la masa?” (sprint terminat pe branch)
- Cine: Claude (laptop), la cererea lui Antonio
- Branch: `sprint-cejucam`
- Ce s-a facut: la retetele de grup (8+ portii) fara card P1 sau P3 (muffin cups ×2, bagels, churros), cardul cu textul pentru invitati si butonul „Vezi jocurile de grup” → `cejucamazi.ro/jocuri?...utm_campaign=invitati`. Cu asta, toate cele patru parti din brief sunt facute. Verificat local: fiecare dintre cele 22 de retete arata exact cardul din tabelul de sprint (zabaglione niciunul), iar retetele din Firestore pastreaza cardul dupa timpul de cuptor. `sw.js` CACHE `panda-v24`.
- Fisiere: `panda-site/index.html`, `panda-site/sw.js`, `SPRINTS/sprint-cejucam.md`, `SPRINTS/README.md`, `LATEST_CHANGES.md`
- Stare: in `main` (merge 2026-11-13 19:03, live)

## 2026-11-13 19:01 — Sprint CeJucam P3: „Gatesti cu copiii?”
- Cine: Claude (laptop), la cererea lui Antonio
- Branch: `sprint-cejucam`
- Ce s-a facut: la retetele cu `copii: true` care nu au deja cardul P1 (biscuiti cu Nutella, turtite, poffertjes, clatite pufoase, nalangate, clatite cu zmeura), acelasi card, cu textul pentru parinti si butonul „Deschide Scoala” → `cejucamazi.ro/scoala?...utm_campaign=copii`. Alegerea cardului e acum intr-o singura functie (`_cejucamOffer`: P1 > P3), unde se adauga si P2. Verificat local: toate cele 22 de retete arata cardul din sprint, churros nu are nimic; 375px. `sw.js` CACHE `panda-v23`.
- Fisiere: `panda-site/index.html`, `panda-site/sw.js`, `SPRINTS/sprint-cejucam.md`, `SPRINTS/README.md`, `LATEST_CHANGES.md`
- Stare: in `main` (merge 2026-11-13 19:03, live)

## 2026-11-13 18:59 — Sprint CeJucam P1: „Cat se coace, jucati ceva”
- Cine: Claude (laptop), la cererea lui Antonio
- Branch: `sprint-cejucam`
- Ce s-a facut: `RETETE_PROMO` (cele 22 de retete: asteptare, grup, copii) si un card dupa pasi, adaugat de `_enhanceModal` la prima deschidere, doar la asteptare ≥ 20 min: 20–29 min Cuvant interzis (Mima la congelator), 30–59 Seara de jocuri, 60+ Quiz Live; sub el, Trivia rapida pentru 2. Retetele din Firestore folosesc `cuptor.timp` (`data-asteptare` pe fereastra). „Ascunde 30 de zile” (localStorage `cejucamHiddenUntil`). Click-urile spre CeJucam (card + subsol) trimit `cejucam_click` {loc} in GA doar cu „Accept” la cookie-uri. Reparat pe drum: reteta deschisa direct din link (`#cb-...`) nu primea timerele, portiile si butoanele de share; acum le primeste, plus cardul. Verificat local: cele 10 retete cu asteptare arata jocul din sprint, celelalte 12 nimic; link direct, Ascunde, GA cu si fara consimtamant, 375px. `sw.js` CACHE `panda-v22`.
- Fisiere: `panda-site/index.html`, `panda-site/sw.js`, `SPRINTS/sprint-cejucam.md`, `SPRINTS/README.md`, `LATEST_CHANGES.md`
- Stare: in `main` (merge 2026-11-13 19:03, live)

## 2026-11-13 18:56 — Sprint CeJucam P4: „Din aceeasi familie” in subsol
- Cine: Claude (laptop), la cererea lui Antonio
- Branch: `sprint-cejucam`
- Ce s-a facut: in subsol, sub randul cu „Proiect personal”, un rand nou: „Din aceeasi familie: Ce jucam azi? — jocuri de grup, Live pe TV si Scoala pentru copii.”, cu link spre `https://cejucamazi.ro/?utm_source=bucatarialuipanda&utm_medium=promo&utm_campaign=footer` (tab nou, `rel="noopener"`). Politica de confidentialitate, sectiunea 4: fraza despre linkurile spre cejucamazi.ro (doar parametri utm, fara date personale); data actualizarii 13 noiembrie 2026. Verificat local pe 375px (incape, nu iese din ecran) si pe desktop. `sw.js` CACHE `panda-v21`.
- Fisiere: `panda-site/index.html`, `panda-site/sw.js`, `SPRINTS/sprint-cejucam.md`, `SPRINTS/README.md`, `LATEST_CHANGES.md`
- Stare: in `main` (merge 2026-11-13 19:03, live)

## 2026-11-13 18:27 — Sprint CeJucam planificat (fara cod)
- Cine: Claude (laptop), la cererea lui Antonio, din brief-ul proiectului CeJucam
- Branch: `sprint-cejucam`
- Ce s-a facut: `SPRINTS/sprint-cejucam.md`: cele 22 de retete inventariate (timp de asteptare, cuptor, portii, grup, copii) si cardul CeJucam ales pentru fiecare; textele finale in vocea lui Panda (P1–P4 + fraza din Politica); sarcinile in ordinea P4 → P1 → P3 → P2. Verificat pe site-ul live ca `/?utm_...#cb-nt-mousse` deschide reteta. Raspunsul pentru CeJucam (timpi, ingrediente, mascota, 10 replici) e in `4Fun/Office Games/docs/panda-raspuns-pentru-cejucam.md`, in afara repo-ului.
- Gasite pe drum (notate in sprint): timpi gresiti pe card la `nt-molnarka` si `nt-topfen`, retete duble `muffins`/`pbmuffins`, numarul de cookies, linkurile `#cb-dyn-...` care nu deschid reteta.
- Fisiere: `SPRINTS/sprint-cejucam.md`, `SPRINTS/README.md`, `LATEST_CHANGES.md`
- Stare: in `main` (merge 2026-11-13 19:03, live)

## 2026-10-22 17:29 — Regulile Firestore noi publicate
- Cine: Antonio (consola Firebase); Claude (laptop) a verificat
- Ce s-a facut: `firestore.rules` din repo publicat in Firebase (ruleset `2c091eed-21c4-405c-ad58-1fe6209b39a9`, 2026-10-22 17:28). Verificat prin API (doar citire): regulile live sunt identice cu cele din repo.
- Rollback: in consola Firebase → Firestore → Rules → istoricul versiunilor, ruleset-ul vechi `32036940-5a1a-4468-a851-41a9c29f4775` (2026-10-17). Textul lui e mai jos.
- Fisiere: `LATEST_CHANGES.md`
- Stare: live

<details><summary>Regulile vechi (2026-10-17), pentru rollback</summary>

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Useri — citesc/scriu propriul doc, admin poate tot
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      allow read, write: if request.auth != null
        && request.auth.token.email == 'antonio.nula@gmail.com';
    }

    // Propuneri — se scriu doar prin /api/propose (Firebase Admin ignora regulile)
    match /proposals/{docId} {
      allow read, update, delete: if request.auth != null
        && request.auth.token.email == 'antonio.nula@gmail.com';
    }

    // Retete publicate — toata lumea citeste, admin scrie
    match /publishedRecipes/{docId} {
      allow read: if true;
      allow write: if request.auth != null
        && request.auth.token.email == 'antonio.nula@gmail.com';
    }

    // Retete pending/propuse — useri autentificati scriu, admin citeste/modifica
    match /pendingRecipes/{docId} {
      allow create: if request.auth != null;
      allow read, write: if request.auth != null
        && request.auth.token.email == 'antonio.nula@gmail.com';
    }

    // Notificari admin
    match /notifications/{docId} {
      allow create: if true;
      allow read, write: if request.auth != null
        && request.auth.token.email == 'antonio.nula@gmail.com';
    }

    // Stats publice (PWA counter etc.)
    match /stats/{docId} {
      allow read, write: if true;
    }
  }
}
```

</details>

## 2026-10-22 16:58 — Merge legal-gdpr in main
- Cine: Claude (laptop), cu acordul lui Antonio
- Branch: `main` (merge `--no-ff` din `legal-gdpr`, dupa ce `main` cu meta description a fost adus in branch)
- Ce s-a facut: in productie intra textele legale noi, stergerea completa a contului, numele de pe site cu "Sunt lenes", "Publica anonim", fonturile locale, `firestore.rules` + testele. Ambele branch-uri ajunsesera la `panda-v19`, deci `sw.js` CACHE `panda-v20`, ca sa primeasca versiunea noua si cine avea deja v19.
- Fisiere: `panda-site/sw.js`, `LATEST_CHANGES.md`
- Stare: in `main` (live); `firestore.rules` publicat de Antonio la 2026-10-22 17:28

## 2026-10-22 16:54 — Testele regulilor Firestore in repo
- Cine: Claude (laptop), la cererea lui Antonio
- Branch: `legal-gdpr`
- Ce s-a facut: cele 42 de teste ale regulilor mutate din scratchpad in `tests/firestore-rules/` (emulator local, proiect `demo-panda`, fara legatura cu Firebase-ul real); `npm test` → 42/42. Verificat ca testele pica daca slabesti o regula (scos controlul pe `role` → 40/42). Comanda notata in `CLAUDE.md`.
- Fisiere: `tests/firestore-rules/*`, `CLAUDE.md`, `LATEST_CHANGES.md`
- Stare: in `main` (merge 2026-10-22 16:58, live)

## 2026-10-22 16:43 — firestore.rules in repo, mai stricte (NEPUBLICATE)
- Cine: Claude (laptop), la cererea lui Antonio
- Branch: `legal-gdpr`
- Ce s-a facut: regulile Firestore live (ruleset din 2026-10-17) copiate in `firestore.rules` si stranse: userul nu-si mai poate schimba `role`, `isPremium`, `email` sau `name`; isi poate citi propriile propuneri; `pendingRecipes` doar in numele propriu, cu numele propriu de pe site sau anonim; `notifications` doar notificarea propriului cont nou, nu de la vizitatori; `stats/pwa` doar +1; `stats/pandaNames` fara acces din browser. `aiSearches` ramane scriabil pana se muta limita AI pe server. Contorul "Retete propuse" din profil citeste acum doar propunerile proprii (dupa uid). `sw.js` CACHE `panda-v19`.
- Testat 2026-10-22 in emulatorul Firestore local (proiect `demo-panda`, fara legatura cu Firebase-ul real): 42/42 cazuri trec, inclusiv inregistrarea (doc cu doar nume + completare), query-ul din profil, `pendingRecipes` cu nume propriu/anonim/al altcuiva, notificari, `stats`.
- De facut de Antonio: publica regulile (consola Firebase → Firestore → Rules) doar odata cu merge-ul in `main`; cu regulile vechi contorul din profil ramane 0.
- Fisiere: `firestore.rules`, `panda-site/index.html`, `panda-site/sw.js`, `LATEST_CHANGES.md`
- Stare: in `main` (merge 2026-10-22 16:58, live); regulile publicate la 2026-10-22 17:28

## 2026-10-22 16:28 — Meta description pentru Google
- Cine: Claude (laptop), la cererea lui Antonio
- Branch: `meta-description`
- Ce s-a facut: pagina nu avea `<meta name="description">` (doar `og:` si `twitter:`), deci Google alegea singur textul de sub titlu. Adaugat un rand de 158 de caractere. Context: Search Console arata pagina principala "Crawled - currently not indexed" (crawl din 2026-10-17, ziua mutarii domeniului); Antonio cere indexarea manual (URL inspection → Request indexing). "Page with redirect" e `http://` / `www`, redirectionate intentionat. `sw.js` CACHE `panda-v19`, peste `panda-v17`/`panda-v18` folosite pe `legal-gdpr` (nemergeat), ca sa nu se suprapuna versiunile.
- Fisiere: `panda-site/index.html`, `panda-site/sw.js`, `LATEST_CHANGES.md`
- Stare: in `main` (merge 2026-10-22 16:31, live)

## 2026-10-22 13:48 — Nume pe site + "Publica anonim"
- Cine: Claude (laptop), la cererea lui Antonio
- Branch: `legal-gdpr`
- Ce s-a facut: fiecare cont are un nume de pe site (`users.name`). Se cere la inregistrare, intr-o fereastra la primul login pentru conturile fara nume (Google, conturi vechi) si se schimba din profil. Butonul "Sunt lenes" da un nume automat din 200 de atribute, cu numar de ordine per atribut ("Primul Panda Happy", "Al cincisprezecelea Panda Morocanos"), prin `api/panda-name.js` (contor in `stats/pandaNames`). Numele apare in antet, in profil si in lista de useri din admin. La propuneri (formular si "Propune pentru site") e bifa "Publica anonim"; altfel reteta publicata primeste `author` + `authorUid` si arata "Propusa de ...". `publishedBy` primeste numele adminului, nu emailul. Stergerea contului scoate si `author`/`authorUid`. Textele legale actualizate. `sw.js` CACHE `panda-v18`.
- Fisiere: `panda-site/index.html`, `panda-site/api/panda-name.js`, `panda-site/api/propose.js`, `panda-site/api/delete-account.js`, `panda-site/sw.js`, `CLAUDE.md`, `LATEST_CHANGES.md`
- Stare: in `main` (merge 2026-10-22 16:58, live)

## 2026-10-22 13:01 — Texte legale rescrise + reparatii GDPR
- Cine: Claude (laptop), la cererea lui Antonio
- Branch: `legal-gdpr`
- Ce s-a facut: Politica de Confidentialitate si Termenii rescrise fara diacritice, dupa ce face site-ul de fapt: furnizori reali (Vercel in loc de Netlify, plus Resend, Zoho, Gemini), date colectate complete, transferuri SUA (DPF + SCC), retentie, cookie-uri si stocare locala, contact `panda@bucatarialuipanda.ro`; scos "abonamentul Premium" (nu exista); retetele nu mai sunt declarate "toate generate cu AI". In cod: stergerea contului merge prin `api/delete-account.js` (Firebase Admin) si sterge si propunerile, `pendingRecipes`, notificarea de cont nou si emailul de pe retetele publicate; retetele publicate nu mai primesc emailul celui care le-a propus (`publishedRecipes` e citibil public); rapoartele de eroare trimit UID-ul, nu emailul; confirmare 16+ ani la inregistrare si la Google sign-in; "Refuz" sterge cookie-urile `_ga`; fonturile gazduite pe site (`panda-site/fonts/`), fara Google Fonts. `sw.js` CACHE `panda-v17`.
- De facut de Antonio: verifica in GA4 retentia datelor (textul spune 2 luni, implicitul GA4) si regiunea Firestore; curatenia emailurilor ramase pe retetele deja publicate.
- Fisiere: `panda-site/index.html`, `panda-site/api/delete-account.js`, `panda-site/fonts/*`, `panda-site/sw.js`, `CLAUDE.md`, `LATEST_CHANGES.md`
- Stare: in `main` (merge 2026-10-22 16:58, live)

## 2026-10-21 14:43 — Erorile: mesaj de-al lui Panda pentru vizitator, eroarea bruta pe mail
- Cine: Claude (laptop), la cererea lui Antonio
- Branch: `erori-prietenoase`
- Ce s-a facut: cautarea afisa eroarea bruta Gemini (402 "prepayment credits are depleted", cu JSON si linkuri de billing). Acum, in cele 7 locuri care aratau `e.message` (cautare retete, preview reteta completa, propune pentru site, salveaza la favorite, publica (admin), genereaza din propunere (admin), stergere cont), vizitatorul vede mesajul `PANDA_OOPS`, iar `reportError()` trimite eroarea bruta prin `/api/notify` (tip nou `site_error`) la `panda@bucatarialuipanda.ro`: unde, cand, utilizator, pagina, eroare. Aceeasi eroare pleaca o singura data pe pagina. Limitele de la `/api/gemini` (429, 503) sunt deja mesaje de-ale lui Panda, deci se afiseaza ca atare si nu trimit mail. Generarea din propunere verifica acum si raspunsul HTTP. Textul din emailul de eroare e scapat (HTML). Creditul Gemini a fost reincarcat de Antonio (20$, prepay), iar `/api/gemini` raspunde din nou. `sw.js` CACHE `panda-v16`.
- Fisiere: `panda-site/index.html`, `panda-site/api/notify.js`, `panda-site/sw.js`, `LATEST_CHANGES.md`
- Stare: in `main` (merge 2026-10-21 14:48, live)

## 2026-10-21 14:30 — Cautarea merge si doar cu "Ce vrei sa gatesti?"
- Cine: Claude (laptop), la cererea lui Antonio
- Branch: `cautare-un-camp`
- Ce s-a facut: "Gaseste-mi retete, Panda!" cerea macar un ingredient (chip sau "Alte ingrediente") si refuza cautarea cand era completat doar preparatul dorit. Acum ajunge oricare dintre cele 3 campuri. Fara ingrediente, prompt-ul cere variante ale preparatului cu ingrediente obisnuite, iar Panda are replici proprii pentru cazul asta (inainte ar fi zis "Doua ingrediente"). `sw.js` CACHE `panda-v15`.
- Fisiere: `panda-site/index.html`, `panda-site/sw.js`, `LATEST_CHANGES.md`
- Stare: in `main` (merge 2026-10-21 14:33, live; publicat direct la cererea lui Antonio, testat pe bucatarialuipanda.ro)

## 2026-10-21 14:31 — Scriptul vechi de notificari oprit (in afara repo-ului, consemnat acum)
- Cine: Antonio
- Ce s-a facut: sters trigger-ul `checkNewProposals` al Google Apps Script "Panda Email Notifier" (verifica Firestore la 5 minute si trimitea emailuri de pe Gmail, cu link catre vechiul netlify.app). Notificarile vin acum doar din `api/notify.js`, prin Resend, la `panda@bucatarialuipanda.ro`. Proiectul Apps Script ramane salvat, fara trigger. Tot azi: incidentul GitGuardian pentru cheia Turnstile veche marcat rezolvat (cheia e rotita).
- Stare: facut

## 2026-10-21 13:48 — Notificarile admin sosesc pe panda@bucatarialuipanda.ro
- Cine: Claude (laptop), la cererea lui Antonio
- Branch: `notify-panda`
- Ce s-a facut: emailurile "Propunere noua" si "User nou" (si adresa de rezerva) merg acum la `panda@bucatarialuipanda.ro` (alias pe contul Zoho), nu la `Antonio.nula@gmail.com`. Adresa sta intr-o singura constanta, `ADMIN_INBOX`. Neatinse: `ADMIN_EMAIL` din `index.html` (contul de login admin) si adresele de contact din textele legale.
- Fisiere: `panda-site/api/notify.js`, `LATEST_CHANGES.md`
- Stare: in `main` (merge 2026-10-21 13:55, live)

## 2026-10-21 13:43 — Emailuri de pe panda@bucatarialuipanda.ro, in main
- Cine: Claude (laptop), cu acordul lui Antonio
- Branch: `main` (merge din `notify-erori`)
- Ce s-a facut: domeniul `bucatarialuipanda.ro` verificat in Resend (regiunea EU, Irlanda; doar trimitere, primirea ramane la Zoho). In Vercel DNS: TXT `resend._domainkey`, CNAME `send` → `send.forge.rmta.net`, CNAME `rsend` → `rsend-euw1.forge.rmta.net`. MX si SPF-ul Zoho de pe domeniul principal neatinse. Notificarile si emailurile de bun venit pleaca acum de pe `panda@bucatarialuipanda.ro`.
- Fisiere: `panda-site/api/notify.js`, `LATEST_CHANGES.md`
- Stare: in `main` (live)

## 2026-10-21 11:41 — Emailurile prin Resend nu mai esueaza in tacere
- Cine: Claude (laptop), la cererea lui Antonio
- Branch: `notify-erori`
- Ce s-a facut: la propunerea de test din 2026-10-21 a sosit doar emailul scriptului vechi (Google Apps Script "Panda Email Notifier"), nu si cel trimis de site prin Resend. `api/notify.js` ignora raspunsul Resend, deci orice refuz (cheie gresita, destinatar nepermis) trecea neobservat. Acum un refuz e scris in logurile Vercel (`[Notify] Resend refuzat`) si endpoint-ul raspunde 502 cu detaliul. Site-ul apeleaza notify fara sa astepte raspunsul, deci vizitatorii nu vad nimic diferit. Cauza gasita in Resend → Logs: 403 "Testing domain restriction", adica `onboarding@resend.dev` trimite doar catre emailul contului Resend. Expeditorul implicit devine `panda@bucatarialuipanda.ro` (domeniul trebuie verificat in Resend, cu inregistrarile DNS puse in Vercel). Trigger-ul scriptului vechi ramane activ pana merg emailurile Resend.
- Fisiere: `panda-site/api/notify.js`, `LATEST_CHANGES.md`
- Stare: in `main` (merge 2026-10-21 13:43)

## 2026-10-21 11:23 — Propune reteta in fereastra separata, in main
- Cine: Claude (laptop), cu acordul lui Antonio (preview verificat)
- Branch: `main` (merge din `propune-pagina`)
- Ce s-a facut: formularul de propunere se deschide din butonul "Propune o reteta"; Turnstile se incarca doar la deschidere.
- Fisiere: `panda-site/index.html`, `panda-site/sw.js`, `LATEST_CHANGES.md`
- Stare: in `main` (live)

## 2026-10-20 16:39 — Propune reteta: formularul se deschide dintr-un buton
- Cine: Claude (laptop), la cererea lui Antonio
- Branch: `propune-pagina`
- Ce s-a facut: formularul "Propune o reteta" nu mai sta direct in pagina. In pagina ramane doar caseta "Arunci o idee la Panda?" cu butonul "Propune o reteta", care deschide formularul intr-o fereastra (acelasi mecanism ca la retete: Esc si click in afara inchid, link direct `#cb-propune`). Scriptul Cloudflare Turnstile se incarca abia la deschiderea ferestrei (render explicit), nu la fiecare vizita, asa ca tokenurile se emit doar pentru cine chiar propune si dispare avertismentul "Siteverify isn't being called". Butonul de trimitere are acum id propriu (`pf-send`), ca sa nu se confunde cu butonul de login admin. `sw.js` CACHE `panda-v14`.
- Fisiere: `panda-site/index.html`, `panda-site/sw.js`, `LATEST_CHANGES.md`
- Stare: in `main` (merge 2026-10-21 11:23)

## AAAA-LL-ZZ HH:MM — titlu scurt
- Cine: Antonio / Claude (laptop / telefon)
- Branch: nume-branch (commit abc1234)
- Ce s-a facut: ...
- Fisiere: ...
- Stare: pe branch / in main (live)
```

---

## 2026-10-20 16:08 — Jurnalul, Sprint Telefon 1 si regula 0 in main
- Cine: Claude (laptop), cu acordul lui Antonio
- Branch: `main` (merge din `latest-changes`, care include si `claude/repository-overview-1jtsju` pana la `72e3289`)
- Ce s-a facut: in `main` intra `LATEST_CHANGES.md`, `SPRINTS/sprint-telefon-1.md` si regulile 0 si 8 din `CLAUDE.md`. Regula 0 fusese scrisa in paralel si pe laptop si pe telefon; cele doua variante au fost unite intr-una singura.
- Fisiere: `CLAUDE.md`, `LATEST_CHANGES.md`, `SPRINTS/README.md`, `SPRINTS/sprint-telefon-1.md`
- Stare: in `main`

## 2026-10-20 16:06 — Regula: verifica LATEST_CHANGES inainte de orice lucru
- Cine: Claude (telefon, sesiune cloud)
- Branch: `claude/repository-overview-1jtsju` (pornit din `latest-changes`)
- Ce s-a facut: adaugat pasul 0 in "Flux de lucru" din `CLAUDE.md`: inainte de orice sarcina, `git fetch`, citit `LATEST_CHANGES.md` si branch-urile recente, ca sa nu refacem ce s-a facut deja de pe laptop. Actualizat `sprint-telefon-1.md`: cheia Turnstile e deja rotita.
- Fisiere: `CLAUDE.md`, `SPRINTS/sprint-telefon-1.md`, `LATEST_CHANGES.md`
- Stare: in `main` (merge 2026-10-20 16:08)

## 2026-10-20 16:06 — Regula: verifica intai ce s-a facut din cloud
- Cine: Claude (laptop), la cererea lui Antonio
- Branch: `latest-changes`
- Ce s-a facut: adaugat punctul 0 in "Flux de lucru" din `CLAUDE.md`: inainte de orice lucru, `git fetch`, citeste `LATEST_CHANGES.md` (pe `main` si pe branch-urile recente) si verifica branch-urile din cloud, ca nicio sesiune sa nu refaca sau sa suprascrie munca alteia. Aplicata imediat: la 2026-10-20 16:06 nu existau schimbari noi din cloud dupa `1962384` (telefon, inclus deja in acest branch).
- Fisiere: `CLAUDE.md`, `LATEST_CHANGES.md`
- Stare: in `main` (merge 2026-10-20 16:08)

## 2026-10-20 16:05 — Jurnalul completat cu modificarile de pe laptop
- Cine: Claude (laptop), la cererea lui Antonio
- Branch: `latest-changes` (pornit din `claude/repository-overview-1jtsju` + `main`)
- Ce s-a facut: adus `main` in branch-ul jurnalului (cheia Turnstile rotita, `d531afa`); adaugata intrarea pentru cheia Turnstile; corectat "Cine" la intrarile din 2026-10-20 11:40 si 2026-10-18 09:23 (facute de Claude pe laptop, cu acordul lui Antonio).
- Fisiere: `LATEST_CHANGES.md`
- Stare: in `main` (merge 2026-10-20 16:08)

## 2026-10-20 16:03 — Jurnal LATEST_CHANGES.md + regula in CLAUDE.md
- Cine: Claude (telefon, sesiune cloud)
- Branch: `claude/repository-overview-1jtsju`
- Ce s-a facut: creat acest fisier; adaugata in `CLAUDE.md` regula ca orice modificare se noteaza aici, cu data, ora si ce s-a facut, in acelasi commit cu schimbarea.
- Fisiere: `LATEST_CHANGES.md`, `CLAUDE.md`
- Stare: in `main` (merge 2026-10-20 16:08)

## 2026-10-20 11:54 — Sprint Telefon 1
- Cine: Claude (telefon, sesiune cloud)
- Branch: `claude/repository-overview-1jtsju` (commit `a63758f`)
- Ce s-a facut: fisier nou de sprint cu constatarile din analiza codului (securitate `/api/notify` si `/api/gemini`, bugul contorului de propuneri, corecturi la Sprint 0, curatenie `PANDA_CONTEXT.md` si cod Netlify). Doar documentatie, fara cod schimbat.
- Fisiere: `SPRINTS/sprint-telefon-1.md`, `SPRINTS/README.md`
- Stare: in `main` (merge 2026-10-20 16:08)

## 2026-10-20 11:52 — Cheia secreta Turnstile rotita
- Cine: Antonio (Cloudflare + Vercel), Claude (laptop) a verificat si a bifat in sprint
- Branch: `main` (merge `d531afa`)
- Ce s-a facut: cheia secreta Turnstile, expusa in vechiul `PANDA_CONTEXT.md` (repo public), rotita in Cloudflare si inlocuita in Vercel (`TURNSTILE_SECRET_KEY`, Production + Preview), redeploy pe `main`. Verificat: `/api/propose` primeste `invalid-input-response` pentru un token fals, deci cheia noua e valida. Bifat in `SPRINTS/sprint-tehnic.md`.
- Fisiere: `SPRINTS/sprint-tehnic.md` (cheia propriu-zisa e doar in Vercel)
- Stare: in `main` (live)

## 2026-10-20 11:40 — Sprinturile in repo + CLAUDE.md
- Cine: Claude (laptop), cu acordul lui Antonio
- Branch: `main` (merge `bf4ab53`)
- Ce s-a facut: folderul `SPRINTS/` cu sprinturile proiectului si `CLAUDE.md` cu regulile pentru sesiunile de pe telefon/cloud.
- Fisiere: `CLAUDE.md`, `SPRINTS/*`
- Stare: in `main`

## 2026-10-18 09:23 — Banner nou, mai ingust
- Cine: Claude (laptop), cu acordul lui Antonio
- Branch: `main` (merge `de2b056`)
- Ce s-a facut: banner hero 2000x424, intreg si pe telefon.
- Fisiere: `panda-site/index.html`, `panda-site/img/banner.webp`, `panda-site/img/banner-1000.jpg`, `panda-site/sw.js`
- Stare: in `main` (live)

Istoricul mai vechi: `git log --oneline main`.
