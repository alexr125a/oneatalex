/* Zwei Handys direkt verbinden (Peer-to-Peer), für „Gegen Freunde“. Kennt kein Spiel, schickt nur Nachrichten hin und her.
   So läuft es ab:
     1. Einer öffnet einen Raum und bekommt einen Code. Damit meldet er sich beim Vermittler von PeerJS (0.peerjs.com) an.
     2. Der andere gibt den Code ein. Der Vermittler gibt nur die Verbindungsdaten weiter.
     3. Ab dann reden die Handys direkt miteinander, verschlüsselt. Es gibt keinen Zwischen-Server für die Züge.
   peerjs.min.js ist fertiger Code von peerjs.com (Version 1.5.5, MIT-Lizenz) und wird erst geladen, wenn man ihn braucht. */

// Google-Server (STUN): sagt dem Handy nur, unter welcher Internet-Adresse es erreichbar ist. Nötig, wenn man nicht im selben WLAN ist
const NETZ={debug:0,config:{iceServers:[{urls:'stun:stun.l.google.com:19302'}]}};
const RAUM_ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789', RAUM_LANG=5;             // ohne I, O, 0 und 1, die verwechselt man leicht
const zufall=(n,abc)=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>abc[x%abc.length]).join('');
const raumCode=()=>zufall(RAUM_LANG,RAUM_ABC), raumSchluessel=()=>zufall(20,RAUM_ABC);
const raumLesen=t=>[...String(t||'').toUpperCase()].filter(c=>RAUM_ABC.includes(c)).join('').slice(0,RAUM_LANG);   // Eingabe säubern

let peerDatei=null;
const ladePeer=()=>peerDatei=peerDatei||new Promise((ok,nein)=>{
  const s=document.createElement('script');s.src='peerjs.min.js';s.onload=ok;
  s.onerror=()=>{peerDatei=null;s.remove();nein(new Error('nicht geladen'))};document.head.append(s)});

/* Verbindung aufbauen und halten. o:
     spiel, code  = welcher Raum
     host         = true: ich habe den Raum geöffnet
     platz        = Ausweis des Gastgebers beim Vermittler: Damit bekommt er nach einer Unterbrechung sofort seinen Raum zurück
     schluessel   = Geheimwort des Gastes. Der Raum merkt sich das vom ersten Gast (merken), danach kommt kein anderer mehr herein
     hallo()      = sobald die Verbindung steht (hier den eigenen Stand schicken)
     post(m)      = Nachricht vom anderen Handy. Achtung: immer prüfen, nie direkt anzeigen!
     zustand(z)   = laden · wartet (Raum offen, noch niemand da) · sucht · da · weg (verloren, versucht es weiter) · fehlt (Raum gerade nicht zu finden, sucht weiter)
                    · direkt (Raum gefunden, aber die Handys kommen nicht direkt zueinander, versucht es weiter)
                    · voll (Raum ist schon besetzt) · netz (kein Internet oder Vermittler nicht erreichbar)
   Rückgabe: {senden(m), zu()} */
function raumVerbinden(o){
  const id=`spielraum-${o.spiel}-${o.code}`, TAKT=4000, STILL=13000;         // alle 4 s ein Lebenszeichen; 13 s Stille = Verbindung weg
  let peer=null, leitung=null, ende=false, warten=null, zuletzt=0, takt=Date.now(), schluessel=o.schluessel, war=false;
  let stand='', spaet=null, lauf=0, schlecht=0, frisch=Date.now(), klopft=0, versteckt=0;
  const netz=o.platz?{...NETZ,token:o.platz}:NETZ;
  const melde=z=>{if(!ende){stand=z;o.zustand(z)}};
  const nochmal=(fn,ms)=>{clearTimeout(warten);warten=setTimeout(()=>{if(!ende)fn()},ms)};
  const offen=()=>!!leitung&&leitung.open;
  const wieder=()=>{if(!peer||peer.destroyed)anmelden();else if(peer.disconnected)peer.reconnect()};   // beim Vermittler wieder anmelden

  // Sind wir beim Vermittler wirklich noch angemeldet? Schläft das iPhone kurz ein, ist diese Leitung tot, und niemand findet den Raum
  const gemeldet=()=>!!peer&&!peer.destroyed&&peer.open&&!(peer.socket?._socket?.readyState>1);
  // Neu anmelden, ohne eine laufende direkte Leitung zu stören
  function auffrischen(){
    frisch=Date.now();schlecht=0;
    if(!peer||peer.destroyed)return anmelden();
    if(!peer.disconnected)peer.disconnect();
    nochmal(wieder,150);
  }

  async function anmelden(){
    const nr=++lauf;frisch=Date.now();
    if(!war&&!['fehlt','direkt','netz'].includes(stand))melde('laden');
    try{await ladePeer()}catch(e){if(nr!==lauf)return;melde('netz');return nochmal(anmelden,4000)}
    if(ende||nr!==lauf)return;
    if(peer)peer.destroy();
    const p=peer=o.host?new Peer(id,netz):new Peer(netz), gilt=f=>x=>{if(!ende&&p===peer)f(x)};
    p.on('open',gilt(()=>{schlecht=0;if(offen())return;if(o.host)melde(war?'weg':'wartet');else rufen()}));
    p.on('connection',gilt(c=>{klopft=Date.now();o.host?gast(c):c.close()}));
    // Vermittler weg: Die direkte Leitung läuft trotzdem weiter. Nur wieder anmelden, damit der andere uns später findet
    p.on('disconnected',gilt(()=>{
      nochmal(wieder,1500);clearTimeout(spaet);
      spaet=setTimeout(()=>{if(!offen()&&!gemeldet())melde(war?'weg':'laden')},3000);     // nur anzeigen, wenn es länger dauert
    }));
    p.on('error',gilt(e=>{
      if(e.type==='peer-unavailable'){melde(war?'weg':'fehlt');return nochmal(rufen,3000)}
      if(e.type==='webrtc')return nochmal(o.host?anmelden:rufen,3000);
      if(offen())return;
      // „unavailable-id“: Nach einem Neustart hält der Vermittler unseren alten Platz noch kurz besetzt
      melde(e.type==='unavailable-id'||war?(war?'weg':'laden'):'netz');
      if(p.destroyed||e.type==='unavailable-id')nochmal(anmelden,4000);
    }));
  }
  // Gast: im Raum anrufen
  function rufen(){
    if(offen())return;
    if(!peer||peer.destroyed)return anmelden();
    if(peer.disconnected)return wieder();                                   // „open“ ruft danach wieder hier an
    // Hat der andere beim letzten Versuch geantwortet, und trotzdem steht keine Leitung? Dann liegt es am Netz, nicht am Code
    const antwort=!!leitung?.peerConnection?.remoteDescription;
    if(!war){if(antwort)melde('direkt');else if(stand!=='fehlt'&&stand!=='direkt')melde('sucht')}
    if(leitung){const alt=leitung;leitung=null;alt.close()}
    const c=leitung=peer.connect(id,{serialization:'json',reliable:true});
    if(!c)return nochmal(anmelden,3000);
    nochmal(rufen,12000);                                                   // nicht durchgekommen? Neuer Versuch
    c.on('open',()=>{if(c===leitung)c.send({t:'hallo',schluessel})});
    c.on('data',m=>{
      if(c!==leitung||ende)return;
      if(m&&m.t==='voll'){melde('voll');return zu()}
      if(m&&m.t==='willkommen')return steht(c);
      empfang(m);
    });
    c.on('close',()=>{if(c===leitung)verloren()});
    c.on('error',()=>{if(c===leitung)verloren()});
  }
  // Gastgeber: Jemand klopft an. Erst nach dem richtigen Schlüssel gehört ihm die Leitung
  function gast(c){
    c.on('data',m=>{
      if(ende)return;
      if(c===leitung)return empfang(m);
      if(!m||m.t!=='hallo'||typeof m.schluessel!=='string'||m.schluessel.length>40)return c.close();
      if(schluessel&&schluessel!==m.schluessel){c.send({t:'voll'});setTimeout(()=>c.close(),1500);return}
      if(!schluessel){schluessel=m.schluessel;o.merken(schluessel)}
      const alt=leitung;leitung=c;if(alt)alt.close();
      c.send({t:'willkommen'});steht(c);
    });
    c.on('close',()=>{if(c===leitung)verloren()});
    c.on('error',()=>{if(c===leitung)verloren()});
  }
  function steht(){clearTimeout(warten);war=true;zuletzt=Date.now();melde('da');o.hallo()}
  function empfang(m){
    if(!war)return;
    zuletzt=Date.now();
    if(m&&typeof m==='object'&&m.t!=='da')o.post(m);
  }
  function verloren(){
    const c=leitung;leitung=null;if(c)c.close();
    if(ende)return;
    melde(war?'weg':'sucht');
    nochmal(o.host?wieder:rufen,1500);
  }
  // Lebenszeichen. War das Handy gesperrt, stand auch diese Uhr still: dann dem anderen erst noch ein paar Sekunden geben
  const uhr=setInterval(()=>{
    const jetzt=Date.now();if(jetzt-takt>TAKT*2)zuletzt=Math.max(zuletzt,jetzt-STILL+TAKT*1.5);takt=jetzt;
    // Beim Vermittler abgemeldet, ohne es zu merken? Neu anmelden. Wer noch auf den Gast wartet, frischt die Anmeldung alle 30 s auf
    if(!document.hidden){
      if(gemeldet())schlecht=0;else if(++schlecht>=3){schlecht=0;offen()?auffrischen():anmelden()}
      if(o.host&&!offen()&&gemeldet()&&jetzt-frisch>30000&&jetzt-klopft>15000)auffrischen();
    }
    if(!leitung||!war)return;
    if(offen())leitung.send({t:'da'});
    if(jetzt-zuletzt>STILL)verloren();
  },TAKT);
  // Zurück in der App (aus WhatsApp, den Einstellungen, nach der Bildschirmsperre) oder neues Netz: sofort neu anmelden, nicht erst abwarten
  const sehen=()=>{if(document.hidden){versteckt=Date.now();return}if(versteckt&&Date.now()-versteckt>1500)auffrischen();versteckt=0};
  const neuesNetz=()=>auffrischen();
  document.addEventListener('visibilitychange',sehen);window.addEventListener('online',neuesNetz);
  function zu(){document.removeEventListener('visibilitychange',sehen);window.removeEventListener('online',neuesNetz);clearTimeout(spaet);
    ende=true;clearTimeout(warten);clearInterval(uhr);leitung=null;if(peer)peer.destroy();peer=null}
  anmelden();
  return {senden:m=>{if(offen()&&war)leitung.send(m)},zu};
}
