/* Seite „Automatische Sicherung“: zeichnet den Zustand in #feld. Die eigentliche Arbeit macht ../sicherung.js, die Anleitung steht fest in index.html.
   ansicht = '' (Übersicht, je nach Zustand) | 'neu' (Code zum ersten Mal zeigen) | 'code' | 'eingeben' | 'liste' | 'pruefen' */
const feld=document.getElementById('feld'), S=Sicherung;
let ansicht='', code='', liste=[], wahl=null, meldung='', gut=false, sicher=false, beschaeftigt=false;
const esc=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
const NETZ='Keine Verbindung. Hast du Internet? Probier es bitte gleich noch einmal.';
const ZEICHEN={haken:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',wolke:'<path d="M7 18.5a4.5 4.5 0 0 1-.6-8.96 6 6 0 0 1 11.5 1.5A3.8 3.8 0 0 1 17.5 18.5zM12 16v-5m-2.2 2L12 10.8 14.2 13"/>',pause:'<path d="M9 6.5v11m6-11v11"/>',achtung:'<path d="M12 6.5v7m0 4v.01"/>'};
const zustand=(z,art,titel,text)=>`<div class="zustand"><span class="zeichen ${art}" aria-hidden="true"><svg viewBox="0 0 24 24">${ZEICHEN[z]}</svg></span><div><h2>${titel}</h2><p>${text}</p></div></div>`;
const btn=(was,text,cls='')=>`<button type="button" class="btn ${cls}" data-was="${was}" ${beschaeftigt?'disabled':''}>${text}</button>`;
const codeHtml=c=>`<div class="code" aria-label="Sicherungscode">${S.codeSchoen(c).split('-').map(x=>`<span>${x}</span>`).join('')}</div>`;

const seiten={
  ''(){
    const s=S.stand();
    if(!s)return zustand('wolke','','Ist noch aus','Einmal einschalten, danach sichert die App von selbst und verschlüsselt.')+btn('neu','Einschalten')+btn('eingeben','Ich habe schon einen Code','leer');
    if(s.pause)return zustand('pause','warn','Pausiert auf diesem Gerät','Ein anderes Gerät sichert jetzt mit deinem Code, oder die Sicherung wurde dort ausgeschaltet.')
      +`<p class="klein">Machst du hier weiter, pausiert das andere Gerät. Der Stand von diesem Gerät ersetzt dann den von heute.</p>`+btn('weiter','Auf diesem Gerät weiter sichern')+btn('zurueck','Stand vom anderen Gerät holen','leer')+btn('aus',sicher?'Sicher? Noch einmal tippen':'Hier ausschalten','leer');
    const schlecht=S.achtung(s);
    return (s.fehler==='gross'?zustand('achtung','warn','Zu viele Daten','Die Sicherung passt nicht mehr. Speichere bitte in den Tools eine Datei.')
      :schlecht?zustand('achtung','warn','Schon länger nicht gesichert',`${s.zuletzt?'Zuletzt '+S.wann(s.zuletzt):'Noch nichts gesichert'}. Tipp mit Internet auf „Jetzt sichern“.`)
      :zustand('haken','gut','Automatische Sicherung ist an',`Zuletzt gesichert ${S.wann(s.zuletzt)}.`))
      +btn('jetzt','Jetzt sichern')+btn('code','Code anzeigen','leer')+btn('zurueck','Früheren Stand zurückholen','leer')
      +btn('aus',sicher?'Alle Sicherungen im Internet löschen? Noch einmal tippen':'Ausschalten','leer');
  },
  neu:()=>`<h2>Dein Sicherungscode</h2><p>Bewahre ihn jetzt auf, am besten in der Passwörter-App. Nur damit kommst du auf einem neuen Handy an deine Daten.</p>${codeHtml(code)}${btn('kopieren','Code kopieren','leer')}${btn('an','Code ist aufbewahrt, jetzt einschalten')}${btn('start','Abbrechen','leer')}`,
  code:()=>`<h2>Dein Sicherungscode</h2><p>Gib ihn niemandem. Wer ihn hat, kann deine Daten lesen.</p>${codeHtml(S.stand().code)}${btn('kopieren','Code kopieren','leer')}${btn('start','Fertig')}`,
  eingeben:()=>`<h2>Mit Code zurückholen</h2><label for="ein">Dein Sicherungscode</label><textarea id="ein" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false">${esc(code&&S.codeSchoen(code))}</textarea><p class="klein">24 Zeichen. Striche und Leerzeichen sind egal.</p>${btn('suchen','Sicherung suchen')}${btn('start','Abbrechen','leer')}`,
  liste:()=>`<h2>Welchen Stand möchtest du?</h2><p>Im Zweifel den neuesten. Es wird noch nichts geändert.</p><div class="staende">${liste.map((x,i)=>`<button type="button" class="stand" data-was="stand" data-i="${i}" ${beschaeftigt?'disabled':''}>${esc(S.wann(x.zeit).replace(/^./,c=>c.toUpperCase()))}${i?'':'<small>Neuester</small>'}</button>`).join('')}</div>${btn('start','Abbrechen','leer')}`,
  pruefen(){
    const kasten=(t,d)=>`<div><b>${t}</b>${S.inhalt(d).map(x=>`<span>${esc(x)}</span>`).join('')||'<span>Noch leer</span>'}</div>`;
    return `<h2>Diesen Stand laden?</h2><p>Der Stand auf diesem Gerät wird dadurch ersetzt.</p><div class="vergleich">${kasten('Jetzt hier',S.daten())}${kasten('Sicherung '+S.wann(wahl.zeit),wahl.daten)}</div>${btn('laden','Ja, diesen Stand laden')}${btn('liste','Anderen Stand wählen','leer')}${btn('start','Abbrechen','leer')}`;
  },
};
function zeichne(){feld.innerHTML=`<div class="karte">${seiten[ansicht]()}${meldung?`<p class="meldung ${gut?'ok':''}" role="alert">${meldung}</p>`:''}</div>`}
function zu(a,m='',ok=false){ansicht=a;meldung=m;gut=ok;sicher=false;zeichne();feld.scrollIntoView({block:'nearest'})}
// Während etwas läuft, sind die Knöpfe gesperrt. fn sagt, wohin es danach geht
async function mach(fn){
  if(beschaeftigt)return;
  beschaeftigt=true;meldung='Moment …';gut=true;zeichne();
  try{await fn()}catch(e){meldung=e.message==='voll'?'Auf diesem Gerät ist kein Platz mehr. Es wurde nichts geändert.':e.name==='OperationError'||e.message==='Version'?'Dieser Stand lässt sich nicht lesen. Nimm bitte einen anderen.':NETZ;gut=false}
  beschaeftigt=false;zeichne();
}
const ergebnis=r=>r==='ok'?['Gesichert.',true]:r==='gleich'?['Es ist schon alles gesichert.',true]:r==='pause'?['',false]:r==='gross'?['',false]:[NETZ,false];
async function suchen(){
  liste=await S.uebersicht(code);
  if(liste.length)zu('liste');else{meldung='Zu diesem Code gibt es keine Sicherung. Stimmt jedes Zeichen?';gut=false}
}

const tun={
  start(){code='';zu('')},
  neu(){code=S.neuerCode();zu('neu')},
  an:()=>mach(async()=>{const r=await S.einschalten(code);code='';if(r==='ok')zu('','Eingeschaltet. Deine Daten sind gesichert.',true);else zu('',...ergebnis(r))}),
  jetzt:()=>mach(async()=>zu('',...ergebnis(await S.sichern(true)))),
  weiter:()=>mach(async()=>zu('',...ergebnis(await S.einschalten(S.stand().code)))),
  code:()=>zu('code'),
  eingeben(){zu('eingeben');document.getElementById('ein').focus()},
  suchen(){
    code=S.codeLesen(document.getElementById('ein').value);
    if(code.length<S.LANG){meldung=`Der Code hat ${S.LANG} Zeichen, eingegeben sind ${code.length}.`;gut=false;return zeichne()}
    return mach(suchen);
  },
  zurueck(){code=S.stand().code;return mach(suchen)},
  liste:()=>zu('liste'),
  stand:b=>mach(async()=>{const x=liste[b.dataset.i];wahl={zeit:x.zeit,daten:await S.holen(code,x.fach)};zu('pruefen')}),
  laden:()=>mach(async()=>{await S.einspielen(code,wahl.daten);sessionStorage.setItem('sicherung-geladen','1');location.reload()}),
  aus(){if(!sicher){sicher=true;meldung='';return zeichne()}return mach(async()=>{await S.ausschalten();zu('','Ausgeschaltet. Deine Daten auf diesem Gerät sind noch da.',true)})},
  async kopieren(b){try{await navigator.clipboard.writeText(S.codeSchoen(ansicht==='neu'?code:S.stand().code));b.textContent='Kopiert'}catch(e){b.textContent='Bitte abschreiben oder Bildschirmfoto machen'}},
};
feld.addEventListener('click',e=>{const b=e.target.closest('[data-was]');if(b)tun[b.dataset.was](b)});
S.beiAenderung(()=>{if(ansicht===''&&!beschaeftigt)zeichne()});             // z. B. von selbst gesichert, während die Seite offen ist
try{if(sessionStorage.getItem('sicherung-geladen')){sessionStorage.removeItem('sicherung-geladen');meldung='Alles ist wieder da. Dieses Gerät sichert ab jetzt von selbst weiter.';gut=true}}catch(e){}
zeichne();
if('serviceWorker' in navigator)navigator.serviceWorker.register('../sw.js').catch(()=>{});
