/* Freundesliste mit Freundescode und Einladungen. Seite #profil/freunde (Link mit Code: #profil/freunde/<CODE>), Aussehen in profil.css (fr-).
   Wird erst geladen, wenn man die Seite öffnet oder schon einen Freundescode hat (Profil.start). Braucht online.js für die Datenbank.

   So läuft es ab:
     1. Dein Handy würfelt einen Freundescode (8 Zeichen) und ein Schlüsselpaar: einen öffentlichen Schlüssel, der unter dem Code im Internet steht,
        und einen geheimen, der das Handy nie verlässt (nur in deiner Sicherung steht er auch).
     2. Zwei Freunde rechnen aus dem eigenen geheimen und dem öffentlichen Schlüssel des anderen beide DIESELBE Zahl aus (heißt ECDH, kann jeder Browser).
        Diese Zahl ist die Adresse ihres gemeinsamen Eintrags in der Datenbank. Andere können sie nicht ausrechnen, auch wenn sie beide Codes kennen.
        Deshalb braucht es weder Anmeldung noch Passwort.
     3. Befreundet ist man, wenn in diesem Eintrag BEIDE Seiten stehen. Wer jemanden entfernt, löscht seine Seite.
   In der Datenbank:
     leute/<CODE>  = {k: öffentlicher Schlüssel, t: Klingel (Zeit), a:{0…19:{c: Code, n: Name}}}   a = Freundschafts-Anfragen
     paare/<Zahl>  = {0:{n: Name mit Bild, e:{s: Spiel, c: Raum-Code, z: Zeit}}, 1:{…}}            e = Einladung VON dieser Seite. Seite 0 hat den kleineren Code
   Klingel: Jedes Handy hört nur bei seinem eigenen Code zu. Ändert ein Freund etwas im gemeinsamen Eintrag, klingelt er dort, dann schaut das Handy nach.
   Einen Online-Status gibt es absichtlich nicht.

   Auf dem Handy (store.profil, geprüft in profil.js): name · ich:{code,pub,d} · leute:[{code,k: Adresse des Eintrags,s: meine Seite,name,bild,da: befreundet,weg: hat mich entfernt,ein: Raum, in den ich ihn eingeladen habe}] */
const Freunde=(()=>{
  const O=Online, {esc,hole,schreib,schreibSicher,NETZ}=O, LANG=8, FAECHER=20, HOECHSTENS=50, GILT=12*36e5;   // GILT: Einladungen verfallen nach 12 Stunden
  const P=Profil.stand, JETZT={'.sv':'timestamp'}, leute=c=>'leute/'+c, paar=f=>'paare/'+f.k;
  const lesen=t=>O.lesen(t,LANG), schoen=c=>c.slice(0,4)+'-'+c.slice(4), ONLINE=SPIELE_LISTE.filter(s=>s.dateien.includes('online.js'));
  const mein=()=>O.mitBild(Profil.name()), plakette=(name,bild,cls)=>Profil.plakette({buchstabe:[...name||'?'][0].toUpperCase(),zeichen:bild,cls});
  const freund=c=>P().leute.find(f=>f.code===c), echte=()=>P().leute.filter(f=>f.da);

  /* ---------- Schlüssel ---------- */
  const EC={name:'ECDH',namedCurve:'P-256'}, S=crypto.subtle;
  const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''), bytes=h=>Uint8Array.from(h.match(/../g),x=>parseInt(x,16));
  const b64=b=>btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  async function neuesPaar(){const p=await S.generateKey(EC,true,['deriveBits']);return {pub:hex(await S.exportKey('raw',p.publicKey)),d:(await S.exportKey('jwk',p.privateKey)).d}}
  async function gemeinsam(pub){                                            // die gemeinsame Zahl mit dem Freund, dem dieser öffentliche Schlüssel gehört
    const {pub:ich,d}=P().ich, a=bytes(ich);
    const geheim=await S.importKey('jwk',{kty:'EC',crv:'P-256',d,x:b64(a.slice(1,33)),y:b64(a.slice(33))},EC,false,['deriveBits']);
    return hex(await S.digest('SHA-256',await S.deriveBits({name:'ECDH',public:await S.importKey('raw',bytes(pub),EC,false,[])},geheim,256)));
  }

  /* ---------- Was man tun kann. Gibt '' zurück, wenn alles geklappt hat, sonst einen Text für den Nutzer. Ohne Internet: Fehler (siehe versuch) ---------- */
  const klingeln=c=>schreib(leute(c),'/t',JETZT).catch(()=>{});             // klappt es nicht, sieht der Freund es beim nächsten Öffnen trotzdem
  async function anlegen(){
    for(let i=0;i<4&&!P().ich;i++){
      const code=O.neuerCode(LANG), s=await neuesPaar();
      if(await schreibSicher(leute(code),'/k',s.pub,x=>x?.k===s.pub)){if(P().ich)break;P().ich={code,...s};save();start()}
    }
    return P().ich?'':'Das hat nicht geklappt. Probier es bitte später noch einmal.';
  }
  // Eigene Seite in den gemeinsamen Eintrag schreiben. → {f, da: steht der andere schon drin?} oder null (den Code gibt es nicht)
  async function verbinden(code){
    const l=await hole(leute(code));if(typeof l?.k!=='string'||!/^04[0-9a-f]{128}$/.test(l.k))return null;
    const f={code,k:await gemeinsam(l.k),s:P().ich.code<code?0:1,name:'',bild:'',da:0,weg:0,ein:''}, r=await hole(paar(f));
    return {f,l,da:typeof r?.[1-f.s]?.n==='string'&&r[1-f.s].n};
  }
  function merken(f,roh){
    const p=P(), alt=freund(f.code);if(alt)p.leute.splice(p.leute.indexOf(alt),1);
    if(roh)f.da=1;p.leute.push(f);if(roh)benennen(f,roh);save();
  }
  async function hinzufuegen(code){
    if(code.length<LANG)return `Ein Freundescode hat ${LANG} Zeichen.`;
    if(code===P().ich.code)return 'Das ist dein eigener Code. Tipp hier den von deinem Freund ein.';
    if(freund(code)?.da)return `${freund(code).name} ist schon in deiner Liste.`;
    if(P().leute.length>=HOECHSTENS&&!freund(code))return `Mehr als ${HOECHSTENS} Freunde passen nicht in die Liste.`;
    const v=await verbinden(code);if(!v)return `Den Code ${schoen(code)} gibt es nicht. Stimmt er?`;
    if(!v.da){                                                              // normal: Anfrage in ein freies Fach legen, der Freund bestätigt sie
      const voll=i=>v.l.a?.[i]!=null, meine=Array.from({length:FAECHER},(_,i)=>i).some(i=>v.l.a?.[i]?.c===P().ich.code);let ok=meine;
      if(!await schreib(paar(v.f),`/${v.f.s}/n`,mein()))return 'Das hat nicht geklappt. Probier es bitte später noch einmal.';
      for(let i=0;i<FAECHER&&!ok;i++)if(!voll(i))ok=await schreib(leute(code),'/a/'+i,{c:P().ich.code,n:mein()});
      if(!ok)return 'Bei deinem Freund warten gerade zu viele Anfragen. Er muss erst ein paar beantworten.';
    }else if(!await schreib(paar(v.f),`/${v.f.s}/n`,mein()))return 'Das hat nicht geklappt. Probier es bitte später noch einmal.';
    merken(v.f,v.da);klingeln(code);
    const a=anfragen.find(x=>x.c===code);if(a&&v.da)await fachLeeren(a).catch(()=>{});return '';
  }
  async function annehmen(a){
    const v=await verbinden(a.c);
    if(!v?.da){await fachLeeren(a);return 'Diese Anfrage gilt nicht mehr.'}  // steht er nicht im gemeinsamen Eintrag, hat er zurückgezogen (oder gibt sich als jemand anderes aus)
    if(!await schreib(paar(v.f),`/${v.f.s}/n`,mein()))return 'Das hat nicht geklappt. Probier es bitte später noch einmal.';
    merken(v.f,v.da);await fachLeeren(a);klingeln(a.c);return '';
  }
  async function fachLeeren(a){await schreib(leute(P().ich.code),'/a/'+a.i,null);anfragen=anfragen.filter(x=>x!==a)}
  async function entfernen(f){
    if(!f.da){                                                              // noch nicht bestätigt: die eigene Anfrage zurücknehmen
      const l=await hole(leute(f.code));
      for(let i=0;i<FAECHER;i++)if(l?.a?.[i]?.c===P().ich.code)await schreib(leute(f.code),'/a/'+i,null);
    }
    await schreib(paar(f),'/'+f.s,null);
    P().leute=P().leute.filter(x=>x.code!==f.code);save();post=post.filter(e=>e.f.code!==f.code);klingeln(f.code);return '';
  }
  async function allesLoeschen(){for(const f of [...P().leute])await entfernen(f);horch?.zu();horch=null;anfragen=[];post=[];P().ich=null;save();return ''}

  /* ---------- Nachschauen, was es Neues gibt ---------- */
  let horch=null, anfragen=[], post=[], klingel=null, schaut=false, nochmal=false, zeichnen=null;   // anfragen: [{i: Fach,c,n,bild}] · post = Einladungen an mich: [{f,spiel,code,zeit}]
  const raumDa=new Map();                                                   // Raum-Code → gibt es ihn noch?
  // Name und Bild eines Freundes übernehmen. Heißt er jetzt anders, zieht seine Statistik mit um
  function benennen(f,roh){
    const {zeichen}=Profil.lies(roh), name=Profil.sauber(Profil.ohne(roh))||f.name||'Freund';
    if(f.name&&f.name!==name)Profil.umbenennen(f.name,name,P().leute.some(x=>x!==f&&x.name===f.name));
    f.name=name;f.bild=zeichen;
  }
  function eigenerEintrag(l){                                               // etwas an leute/<mein Code> hat sich geändert
    if(!l||!P().ich)return;
    const ich=P().ich.code, neu=[];
    for(const [i,a] of Object.entries(l.a||{})){
      const c=a&&typeof a.c==='string'?a.c:'', n=a&&typeof a.n==='string'?Profil.sauber(Profil.ohne(a.n)):'';
      if(!/^[A-Z2-9]{8}$/.test(c)||c===ich||neu.some(x=>x.c===c))continue;
      neu.push({i,c,n:n||'Freund',bild:Profil.lies(a.n).zeichen});
    }
    const vorher=anfragen.map(a=>a.c+a.n).join();
    anfragen=neu.filter(a=>!freund(a.c));
    for(const a of neu){const f=freund(a.c);if(f)annehmen(a).then(zeige).catch(()=>{})}          // ihr habt euch gegenseitig eingetragen: Dann seid ihr euch einig
    if(l.t!==klingel){klingel=l.t;nachschauen()}else if(vorher!==anfragen.map(a=>a.c+a.n).join())zeige();
  }
  async function nachschauen(){
    if(schaut){nochmal=true;return}
    schaut=true;
    do{
      nochmal=false;const neu=[];let ohneNetz=false;
      await Promise.all(P().leute.map(async f=>{
        let r;try{r=await hole(paar(f))}catch(e){ohneNetz=true;neu.push(...post.filter(e=>e.f.code===f.code).map(e=>({...e,f})));return}
        if(!P().leute.includes(f))return;                                   // inzwischen entfernt
        const ich=r?.[f.s], er=r?.[1-f.s];
        if(ich?.n!==mein()&&!(f.weg&&!er))schreib(paar(f),`/${f.s}/n`,mein()).catch(()=>{});       // mein Name oder Bild ist neu
        if(typeof er?.n==='string'){benennen(f,er.n);f.da=1;f.weg=0}else if(f.da){f.da=0;f.weg=1}
        const e=er?.e;if(!f.da||!e||!ONLINE.some(s=>s.id===e.s)||!/^[A-Z2-9]{6}$/.test(e.c)||typeof e.z!=='number')return;
        const x={f,spiel:e.s,code:e.c,zeit:e.z};
        if(Date.now()-e.z>GILT||store[e.s]?.online?.code===e.c)return erledigt(x);
        if(!raumDa.has(e.c))try{const da=await hole(e.c);if(da?.spiel!==e.s)return erledigt(x);raumDa.set(e.c,true)}catch(e){}
        neu.push(x);
      }));
      post=neu.filter(e=>P().leute.includes(e.f)).sort((a,b)=>b.zeit-a.zeit);save();zeige();
    }while(nochmal);
    schaut=false;
  }
  function erledigt(e){                                                     // Einladung angenommen, abgelehnt oder verfallen: beim Absender wegnehmen
    post=post.filter(x=>x!==e);
    hole(paar(e.f)).then(r=>{if(r?.[1-e.f.s]?.e?.c===e.code)return schreib(paar(e.f),`/${1-e.f.s}/e`,null)}).catch(()=>{});
  }

  /* ---------- Einladen ---------- */
  let wunsch=null, gleich='';                                               // wunsch = {spiel, code des Freundes}: lädt ihn ein, sobald der Raum offen ist · gleich = diesem Raum ohne Nachfrage beitreten
  async function laden(f,spiel,code){
    try{if(!await schreib(paar(f),`/${f.s}/e`,{s:spiel,c:code,z:JETZT}))return false}catch(e){return false}
    f.ein=code;save();klingeln(f.code);return true;
  }
  const ladeKnopf=(f,code,spiel)=>`<button type="button" class="btn ghost" data-lad="${f.code}" data-raum="${code}" data-spiel="${spiel}" ${f.ein===code?'disabled':''}>${f.ein===code?'Eingeladen':'Einladen'}</button>`;
  // Karte im Warteraum: Freunde mit einem Tipp einladen
  const ladenHtml=(code,spiel)=>echte().length?`<div class="card el-card fr-laden"><h3>Freunde einladen</h3><ul class="el-list on-sitze">${echte().map(f=>`<li>${plakette(f.name,f.bild)}<span><b>${esc(f.name)}</b></span>${ladeKnopf(f,code,spiel)}</li>`).join('')}</ul><p class="hint">Die Einladung erscheint, sobald dein Freund die App öffnet.</p></div>`:'';
  const gastHtml=spiel=>{const f=wunsch?.spiel===spiel&&freund(wunsch.code);return f?`<p class="on-fehler">Du lädst ${esc(f.name)} ein. Öffne einen Raum, dann geht die Einladung von selbst raus.</p>`:''};
  async function raumOffen(spiel,code){
    const f=wunsch?.spiel===spiel&&freund(wunsch.code);wunsch=null;if(f)await tippen(f,spiel,code);
  }
  async function tippen(f,spiel,code){
    const knoepfe=()=>document.querySelectorAll(`[data-lad="${f.code}"][data-raum="${code}"]`);
    knoepfe().forEach(b=>{b.disabled=true;b.textContent='Wird gesendet …'});
    const ok=await laden(f,spiel,code);
    knoepfe().forEach(b=>{b.disabled=ok;b.textContent=ok?'Eingeladen':'Nochmal'});
  }
  document.addEventListener('click',e=>{const b=e.target.closest?.('[data-lad]'), f=b&&freund(b.dataset.lad);if(f)tippen(f,b.dataset.spiel,b.dataset.raum)});
  function zurueck(code){                                                   // Raum verlassen: offene Einladungen dorthin zurücknehmen
    for(const f of P().leute)if(f.ein===code){f.ein='';schreib(paar(f),`/${f.s}/e`,null).then(()=>klingeln(f.code)).catch(()=>{})}
    save();
  }
  function mitspielen(e){gleich=e.code;erledigt(e);zeige();const h=`#${e.spiel}/online/${e.code}`;if(location.hash===h)route();else location.hash=h}
  const sofort=code=>{const ja=gleich===code;gleich='';return ja};
  function spielWahl(f){
    openDlg(`<div class="sheet-head"><h2>${esc(f.name)} einladen</h2><button type="button" class="btn ghost" data-close>Abbrechen</button></div><p>Was wollt ihr spielen?</p>
      <div class="fr-spiele">${ONLINE.map(s=>{const o=store[s.id]?.online, voll=o?.code&&!s.dateien.includes('online-runde.js')&&o.raum?.n?.[1]!=null;
        return `<button type="button" class="card" data-thema="${s.id}" data-id="${s.id}" ${voll?'disabled':''}><span class="g-ico" aria-hidden="true">${s.icon}</span><b>${s.name}</b>${voll?'<small>Partie läuft</small>':o?.code?'<small>Raum ist offen</small>':''}</button>`}).join('')}</div>`);
    $('dlg').querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{wunsch={spiel:b.dataset.id,code:f.code};closeDlg();location.hash=`#${b.dataset.id}/online`});
  }

  /* ---------- Post: Einladungen und Anfragen, auf jeder Seite ----------
     Auf Start- und Übersichtsseiten steht sie über dem Inhalt. Mitten im Spiel schweben nur Einladungen oben und gehen nach 10 Sekunden von selbst weg, damit nichts verdeckt bleibt */
  const kasten=$('post'), gesehen=new Set();let postUhr=null;
  const vor=z=>{const m=Math.max(0,Math.floor((Date.now()-z)/6e4));return m<1?'gerade eben':m<60?`vor ${m} ${m===1?'Minute':'Minuten'}`:`vor ${Math.floor(m/60)} ${m<120?'Stunde':'Stunden'}`};
  function postZeigen(){
    const v=document.body.dataset.view||'start', fest=!['start','uebersicht','stufen','freunde','shop'].includes(v), seite=v==='freunde';
    const l=[...post.map(e=>({id:e.f.code+e.code,e})),...seite||fest||!anfragen.length?[]:[{id:'a'+anfragen.map(a=>a.c).join(),a:anfragen}]].filter(x=>!fest||!gesehen.has(x.id));
    const zeigen=fest?l.slice(0,1):l;
    kasten.className='wrap'+(fest?' fr-fest':'');
    const html=zeigen.map(({id,e,a})=>e?`<div class="card fr-post" role="status">${plakette(e.f.name,e.f.bild)}<span><b>${esc(e.f.name)}</b><small>lädt dich zu ${eintrag(e.spiel).name} ein, ${vor(e.zeit)}</small></span><button type="button" class="btn" data-mit="${id}">Mitspielen</button><button type="button" class="fr-x" data-nein="${id}" aria-label="Einladung ablehnen">✕</button></div>`
      :`<div class="card fr-post" role="status">${plakette(a[0].n,a[0].bild)}<span><b>${a.length>1?`${a.length} Anfragen`:esc(a[0].n)}</b><small>${a.length>1?'möchten':'möchte'} dein Freund sein</small></span><a class="btn" href="#profil/freunde">Ansehen</a></div>`).join('');
    if(kasten.innerHTML===postZeigen.html&&html===postZeigen.neu)return;
    kasten.innerHTML=html;postZeigen.neu=html;postZeigen.html=kasten.innerHTML;clearTimeout(postUhr);
    if(fest&&zeigen.length){rise(kasten.children);postUhr=setTimeout(()=>{zeigen.forEach(x=>gesehen.add(x.id));postZeigen()},10000)}
  }
  kasten.onclick=e=>{
    const mit=e.target.closest('[data-mit]'), nein=e.target.closest('[data-nein]'), x=post.find(x=>x.f.code+x.code===(mit?.dataset.mit||nein?.dataset.nein));if(!x)return;
    if(mit)mitspielen(x);else{erledigt(x);zeige()}
  };
  new MutationObserver(postZeigen).observe(document.body,{attributes:true,attributeFilter:['data-view','data-spiel']});
  const zeige=()=>{postZeigen();zeichnen?.()};

  /* ---------- Seite #profil/freunde ---------- */
  function seite(rest=[]){
    const link=lesen(rest[0]);let meldung='', sicher='', offen=true;
    const stat=f=>P().freunde[Profil.schluessel(f.name)];
    const spiele=s=>`<ul>${SPIELE_LISTE.filter(x=>s.spiele[x.id]).sort((a,b)=>s.spiele[b.id].n-s.spiele[a.id].n).map(x=>{const z=s.spiele[x.id];return `<li><span>${x.name}<small>${Profil.partien(z.n)}${z.u?`, ${z.u} unentschieden`:''}</small></span><b>${z.w} : ${z.l}</b></li>`}).join('')}</ul>`;
    const knopf=(was,id,text,frage)=>`<button type="button" class="btn ghost wide" data-fr="${was}" data-id="${id}">${sicher===was+id?frage:text}</button>`;   // fragt beim ersten Tipp nach
    function karte(f){
      const s=f.name&&stat(f), g=s&&Profil.summe(s), name=esc(f.name||schoen(f.code));
      const unter=f.da?g?`Du ${g.w} : ${g.l} ${name}`:'Noch keine Partie':f.weg?'Hat die Verbindung gelöst':'Wartet auf Bestätigung';
      return `<div class="card fr-karte" data-id="${f.code}"><div class="fr-zeile">${plakette(f.name,f.bild)}<span><b>${name}</b><small>${unter}</small></span>${f.da?`<button type="button" class="btn" data-fr="spiel" data-id="${f.code}">Einladen</button>`:''}</div>
        <details><summary>${f.da&&g?'Statistik und mehr':'Mehr'}</summary>${g?spiele(s):''}<p class="hint">Freundescode ${schoen(f.code)}</p>${knopf('weg',f.code,f.da||f.weg?'Aus der Liste entfernen':'Anfrage zurückziehen',f.da?`${name} wirklich entfernen? Noch einmal tippen`:'Sicher? Noch einmal tippen')}</details></div>`;
    }
    function html(){
      const p=P(), l=[...p.leute].sort((a,b)=>b.da-a.da||a.name.localeCompare(b.name,'de')), namen=new Set(p.leute.map(f=>f.name&&Profil.schluessel(f.name)));
      const rest=Object.entries(p.freunde).filter(([k])=>!namen.has(k)).map(([,f])=>({...f,g:Profil.summe(f)})).sort((a,b)=>b.g.n-a.g.n);
      const name=`<label class="set-row on-name"><span>Dein Name<small>So sehen dich deine Freunde</small></span><input class="el-in zz-name" id="frName" maxlength="12" autocomplete="off" spellcheck="false" placeholder="Name" value="${esc(p.name)}"></label>`;
      return `<div class="pf-seite pf-freunde"><div class="pf-kopf"><div><h2>Freunde</h2><p>Einmal hinzufügen, danach mit einem Tipp einladen.</p></div></div>
        <p class="on-fehler" role="alert" ${meldung?'':'hidden'}>${esc(meldung)}</p>
        ${!ONLINE_DB?'':!p.ich?`<form class="card el-card" id="frAn"><h3>Dein Freundescode</h3><p>${link?`Um ${schoen(link)} hinzuzufügen, brauchst du auch einen eigenen Code. `:''}Mit dem Code finden dich deine Freunde. Du brauchst dafür kein Konto und kein Passwort.</p>${name}
            <button type="submit" class="btn wide">Meinen Code holen</button><p class="hint">Dein Name und dein Bild liegen dann bei Google Firebase im Internet, damit deine Freunde sie sehen. Du kannst den Code jederzeit wieder löschen.</p></form>`
          :`${anfragen.length?`<div class="card el-card fr-anfragen"><h3>Anfragen</h3><ul class="el-list on-sitze">${anfragen.map(a=>`<li>${plakette(a.n,a.bild)}<span><b>${esc(a.n)}</b><small>${schoen(a.c)}</small></span><button type="button" class="btn" data-fr="ja" data-id="${a.c}">Annehmen</button><button type="button" class="fr-x" data-fr="nein" data-id="${a.c}" aria-label="Anfrage von ${esc(a.n)} ablehnen">✕</button></li>`).join('')}</ul></div>`:''}
          ${l.length?`<div class="fr-liste">${l.map(karte).join('')}</div>`:''}
          <div class="fr-zwei"><div class="card el-card"><h3>Dein Freundescode</h3><p class="fr-code" aria-label="Code ${[...p.ich.code].join(' ')}">${schoen(p.ich.code)}</p><button type="button" class="btn wide" data-fr="teilen">Code verschicken</button>${name}</div>
          <form class="card el-card" id="frNeu"><h3><label for="frCode">Freund hinzufügen</label></h3><p>Tipp den Code von deinem Freund ein. Er muss dich dann nur noch bestätigen.</p>
            <input class="on-code fr-ein" id="frCode" maxlength="9" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="CODE" value="${link&&!freund(link)&&link!==p.ich.code?schoen(link):''}"><button type="submit" class="btn wide ghost">Hinzufügen</button></form></div>`}
        ${rest.length?`<h3 class="fr-titel">Auch schon gespielt</h3><div class="pf-liste">${rest.map(f=>`<details class="card pf-freund"><summary><span class="pf-stand"><span>Du</span><b>${f.g.w} : ${f.g.l}</b><span class="pf-name">${esc(f.name)}</span></span><small>${Profil.partien(f.g.n)}${f.g.u?`, ${f.g.u} unentschieden`:''}</small></summary>${spiele(f)}</details>`).join('')}</div>`:''}
        <div class="card pf-info"><h3>Gut zu wissen</h3><ul class="pf-regeln"><li><b>Einladungen</b> sieht dein Freund, sobald er die App öffnet. Sie gelten 12 Stunden.</li>
          <li><b>Siege</b> zählt jedes Handy für sich, am Namen. Zwei Freunde sollten deshalb nicht gleich heißen.</li>
          <li><b>App auf dem Home-Bildschirm?</b> Ein Link öffnet am iPhone immer Safari, und das ist wie ein anderes Gerät. Tipp den Code deshalb in der App ein.</li>
          ${p.ich?'<li><b>Neues Handy:</b> Dein Code steckt mit in der Datei von „Fortschritt sichern“. Gib diese Datei deshalb nicht weiter.</li>':''}</ul>${p.ich?knopf('alles','','Freundescode löschen','Alle Freunde und dein Code sind dann weg. Noch einmal tippen'):''}</div></div>`;
    }
    const neu=()=>{if(offen)umbau(html())};
    // Während gefragt wird, sind die Knöpfe gesperrt
    async function versuch(fn){
      const b=[...main.querySelectorAll('button')];b.forEach(x=>x.disabled=true);meldung='';sicher='';
      let t;try{t=await fn()}catch(e){t=NETZ}
      b.forEach(x=>x.disabled=false);meldung=t||'';neu();postZeigen();
      if(t&&offen){const f=main.querySelector('.on-fehler');shake(f);f.scrollIntoView({block:'nearest'})}
      return !t;
    }
    const name=()=>{const n=Profil.sauber($('frName').value);if(n)Profil.setName(n);return n};
    main.innerHTML=html();rise(main.firstElementChild.children);zeichnen=neu;
    main.onsubmit=e=>{
      e.preventDefault();
      if(e.target.id==='frAn'){if(!name()){meldung='Trag bitte erst deinen Namen ein.';neu();return $('frName').focus()}versuch(anlegen)}
      if(e.target.id==='frNeu'){const c=lesen($('frCode').value);versuch(()=>hinzufuegen(c)).then(ok=>{if(ok&&offen&&$('frCode'))$('frCode').value=''})}
    };
    main.onchange=e=>{if(e.target.id==='frName'&&!name())e.target.value=P().name};
    main.onclick=e=>{
      const b=e.target.closest('[data-fr]');if(!b)return;
      const {fr,id}=b.dataset, f=freund(id), a=anfragen.find(x=>x.c===id);
      if(fr==='spiel'&&f)return spielWahl(f);
      if(fr==='teilen')return teilen(b);
      if(fr==='ja'&&a)return versuch(()=>annehmen(a));
      if(fr==='nein'&&a)return versuch(async()=>{await fachLeeren(a);return ''});
      if(fr!=='weg'&&fr!=='alles')return;
      if(sicher!==fr+id){sicher=fr+id;return neu()}
      versuch(()=>fr==='alles'?allesLoeschen():f?entfernen(f):'');
    };
    if(P().ich)nachschauen();
    return ()=>{offen=false;zeichnen=null;main.onclick=main.onsubmit=main.onchange=null};
  }
  async function teilen(b){
    const c=P().ich.code, url=`${location.origin}${location.pathname}#profil/freunde/${c}`, text=`Füge mich in Alex’ Spielesammlung als Freund hinzu! Mein Freundescode: ${schoen(c)}`;
    try{if(navigator.share)await navigator.share({text,url});else{await navigator.clipboard.writeText(`${text}\n${url}`);b.textContent='Kopiert!'}}catch(e){}
  }

  /* ---------- Start: beim eigenen Code zuhören. Kommt man zur App zurück, fragt zuhoeren von selbst frisch nach ---------- */
  function start(){
    if(horch||!ONLINE_DB||!P().ich)return;
    klingel=null;horch=O.zuhoeren(leute(P().ich.code),{netz(){},neu:eigenerEintrag});
  }
  let ichUhr=null;
  const ichNeu=()=>{clearTimeout(ichUhr);if(P().ich)ichUhr=setTimeout(nachschauen,1200)};     // Name oder Bild geändert: den Freunden sagen
  start();
  return {seite,start,ichNeu,ladenHtml,gastHtml,raumOffen,zurueck,sofort};
})();
