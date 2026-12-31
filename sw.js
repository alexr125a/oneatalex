/* Hintergrund-Helfer („Service Worker“) für das ganze Toolkit:
   legt die Dateien ALLER Tools auf dem Gerät ab, damit sie auch ohne Internet starten.
   Regel: Mit Internet immer die neueste Version holen (und ablegen),
   ohne Internet die abgelegte Version nehmen. So kommen Updates automatisch an.
   Die Daten der Tools (z. B. deine Fixkosten) liegen NICHT hier, sondern im localStorage.

   Neues Tool? → seine Dateien unten in FILES ergänzen. */
const CACHE = 'alex-toolkit';   // eigener Name, damit er nicht mit der alten Fixkosten-App kollidiert
const FILES = [
  // Startseite
  './', 'index.html', 'style.css', 'manifest.json', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon.svg', 'bg.svg', 'theme.js', 'desktop.css', 'handy.css',
  // Automatische Sicherung
  'sicherung.js', 'sicherung/', 'sicherung/index.html', 'sicherung/style.css', 'sicherung/app.js',
  // Patch Notes
  'neues.js', 'neues/', 'neues/index.html', 'neues/style.css',
  // Fixkosten-Optimierer
  'fixkosten/', 'fixkosten/index.html', 'fixkosten/style.css', 'fixkosten/app.js', 'fixkosten/logo.png',
  // Trainingstracker
  'training/', 'training/index.html', 'training/style.css', 'training/app.js', 'training/logo.svg',
  // Alex’ Brotbrett
  'brotbrett/', 'brotbrett/index.html', 'brotbrett/style.css', 'brotbrett/logo.svg', 'brotbrett/holz.jpg', 'brotbrett/holz-esp.jpg', 'brotbrett/boards.js', 'brotbrett/sprache.js', 'brotbrett/strom.js', 'brotbrett/brett.js', 'brotbrett/simulator.js', 'brotbrett/code.js', 'brotbrett/lektionen.js', 'brotbrett/lektionen-esp.js', 'brotbrett/lexikon.js', 'brotbrett/handy.js',
  'brotbrett/fotos/vsc-fenster.webp', 'brotbrett/fotos/vsc-ini.webp', 'brotbrett/fotos/vsc-ok.webp', 'brotbrett/fotos/vsc-fehler.webp', 'brotbrett/app.js',
  // Alex’ Spielesammlung
  'spiele/', 'spiele/index.html', 'spiele/style.css', 'spiele/liste.js', 'spiele/app.js', 'spiele/effekte.js','spiele/ordnen.js', 'spiele/lernen.js', 'spiele/zuzweit.js', 'spiele/online.js', 'spiele/online-runde.js', 'spiele/sichern.js', 'spiele/einstellungen.js', 'spiele/denker.js',
  'spiele/durak-regeln.js', 'spiele/durak.js', 'spiele/themen.css', 'spiele/zauber.js', 'spiele/avatare.js', 'spiele/folie.js', 'spiele/folie.css', 'spiele/erfolge.js', 'spiele/erfolge.css', 'spiele/profil-bilder.js', 'spiele/profil.js', 'spiele/freunde.js', 'spiele/profil.css', 'spiele/durak.css', 'spiele/schach.css', 'spiele/holz-schach.png', 'spiele/glassteine.png', 'spiele/schafkopf.css', 'spiele/watten.css', 'spiele/dame.css', 'spiele/mancala.css', 'spiele/schach-regeln.js', 'spiele/schach-ueben.js', 'spiele/schach-bullet.js', 'spiele/schach.js', 'spiele/schafkopf-regeln.js', 'spiele/schafkopf.js', 'spiele/dame-regeln.js', 'spiele/dame.js', 'spiele/mancala-regeln.js', 'spiele/mancala.js', 'spiele/watten-regeln.js', 'spiele/watten.js', 'spiele/logo.svg', 'spiele/korn.png',
  'spiele/casino.css', 'spiele/casino.js', 'spiele/poker.css', 'spiele/poker-regeln.js', 'spiele/poker.js', 'spiele/blackjack.css', 'spiele/blackjack-regeln.js', 'spiele/blackjack-freunde.js', 'spiele/blackjack.js',
  // Vier gezeichnete Kartendesigns für Durak, Poker, Blackjack und Rommé (Klassisch = fr, Traditionell = tradition, Dunkle Sage = sage, Dracula = dracula): je S2 bis C14 und die Rückseite; außer bei „fr“ sind Bube bis Ass (11 bis 14) PNG
  // „Goldener Kranich“ (kranich) fehlt hier mit Absicht: Das kauft nicht jeder. Er wird abgelegt, sobald man ihn benutzt
  ...['fr', 'tradition', 'sage', 'dracula'].flatMap(d => [`spiele/karten/${d}/back.png`, ...[...'SHDC'].flatMap(s => Array.from({ length: 13 }, (_, i) => `spiele/karten/${d}/${s}${i + 2}.${d !== 'fr' && i > 8 ? 'png' : 'svg'}`))]),
  // Drei Reihen: Programm und die gezeichneten Karten (Volk: Karten)
  'spiele/dreireihen.css', 'spiele/dreireihen-karten.js', 'spiele/dreireihen-regeln.js', 'spiele/dreireihen.js',
  ...Object.entries({
    berg: 'adler alphorn back berggeist chef-gletscher chef-salzbaron chef-zwerg holzknecht jaegerin kraeuterfrau krampus moosmann percht schmuggler steinbock steinschleuder wilderer wolpertinger',
    feld: 'holz pergament',
    frei: 'drachenei drachentoeter drachin fremder jungdrache spielmann sternleserin',
    kron: 'adelind armbrust back chef-albrecht chef-gernot chef-mechthild feldscherin ilva katapult kundschafter landwehr narr ritter roderich schildwache turm zauberer zeugmeister',
    nacht: 'ahnin back braut chef-fuerst chef-kraehe chef-tod fledermaus grabriese graf hexe knochenwerfer moorkoenigin nachtmahr strigoi totengraeber wasserspeier werwolf wolf',
    see: 'back chef-jarl chef-meerhexe drachenboot fangarme harpunier heilerin jungbaer klabauter kraken leuchtturm mondtang raubfahrer ruderer schiffsjunge seebaer sirene steuermann sturmauge taucher trommler wildbaer',
    uhr: 'back blechsoldat chef-linse chef-regula chef-zeiger kuckuck lampe luftschiff maus mechanikerin meisterin nussknacker oeler pendel schuetze stundenriese taenzerin walze',
    x: 'brand frost horn nebel puppe regen sonne',
  }).flatMap(([v, l]) => l.split(' ').map(n => `spiele/karten/dreireihen/${v}-${n}.png`)),
  // Liar’s Dice: Programm und Zeichnungen
  'spiele/liarsdice-bilder.css', 'spiele/liarsdice-lernen.css', 'spiele/liarsdice.css', 'spiele/liarsdice-regeln.js', 'spiele/liarsdice-bilder.js', 'spiele/liarsdice-lernen.js', 'spiele/liarsdice.js',
  ...'wuerfel becher planken windrose rahmen'.split(' ').map(n => `spiele/karten/liarsdice/${n}.png`),
  // Rommé: Programm und die Joker (die übrigen Karten sind die drei Kartendesigns oben)
  'spiele/romme.css', 'spiele/romme-regeln.js', 'spiele/romme-lernen.js', 'spiele/romme.js', 'spiele/karten/fr/J.svg', 'spiele/karten/tradition/J.png', 'spiele/karten/sage/J.png', 'spiele/karten/dracula/J.png',
  // 32 Schafkopf-Karten: spiele/karten/eA.svg bis s7.svg
  ...[...'eghs'].flatMap(s => [...'AZKOU987'].map(r => `spiele/karten/${s}${r}.svg`)),
];

// Bilder der Spiele (Karten, Würfel, Holz …)
const SPIELBILD = /(^|\/)spiele\/.+\.(png|svg)$/;

// Beim ersten Öffnen: alle Dateien einmal ablegen. Nach einem Update: Bilder, die schon da sind, nicht noch einmal laden
// (das waren jedes Mal über 5 MB, während man vielleicht gerade spielt). Geänderte Bilder kommen unten im Hintergrund nach
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE), da = new Set((await c.keys()).map(r => new URL(r.url).pathname));
    await c.addAll(FILES.filter(f => !SPIELBILD.test(f) || !da.has(new URL(f, self.registration.scope).pathname)).map(f => new Request(f, { cache: 'no-cache' })));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

// Ein Spielbild bekommt den Vermerk „bleibt gültig“. GitHub sagt nur „10 Minuten“: Danach oder nach einem Neuladen fragte Safari
// jede Karte beim ersten Erscheinen noch einmal an, und sie blieb kurz leer
const bleibt = res => {
  const h = new Headers(res.headers);
  h.set('Cache-Control', 'max-age=31536000, immutable'); h.set('Date', new Date().toUTCString()); h.delete('Expires'); h.delete('Age');
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
};
const frisch = new Set();   // Bilder, die seit dem Start dieses Helfers schon aufgefrischt wurden
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Schrift von Google: einmal holen, danach aus der Ablage (ändert sich nie)
  if (url.hostname.endsWith('fonts.googleapis.com') || url.hostname.endsWith('fonts.gstatic.com')) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(req, copy));
      return res;
    })));
    return;
  }
  if (url.origin !== location.origin) return;

  // Bilder der Spiele (Karten, Würfel, Holz …): sofort aus der Ablage, sonst erscheint eine Karte erst, wenn das Internet geantwortet hat.
  // Im Hintergrund wird jedes Bild ab und zu neu geholt: Ein geändertes Bild sieht man deshalb beim übernächsten Öffnen.
  if (SPIELBILD.test(url.pathname)) {
    const neu = () => fetch(req, { cache: 'no-cache' }).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    });
    e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => {
      if (!hit) return neu().then(res => res.ok ? bleibt(res) : res);
      if (!frisch.has(url.pathname)) { frisch.add(url.pathname); e.waitUntil(neu().catch(() => {})); }
      return bleibt(hit);
    }));
    return;
  }

  // Eigene Dateien: erst Internet, sonst Ablage.
  // Liefert GitHub eine Fehlerseite (z. B. während ein Update veröffentlicht wird), nehmen wir lieber die abgelegte
  // funktionierende Version – sonst fehlt z. B. die Gestaltung (style.css) und die Seite sieht „nackt“ aus.
  // Die Startseite als Notlösung nur für ganze Seiten, nie für CSS/JS/Bilder.
  const stored = () => caches.match(req, { ignoreSearch: true });
  // no-cache = immer kurz beim Server nachfragen, ob es etwas Neues gibt. GitHub erlaubt dem Browser sonst, 10 Minuten lang die alte Datei zu zeigen
  e.respondWith(fetch(req, { cache: 'no-cache' }).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return res; }
    return stored().then(hit => hit || res);
  }).catch(() => stored().then(hit => hit || (req.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
