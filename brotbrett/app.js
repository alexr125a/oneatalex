/* Alex’ Brotbrett: Seiten (Lernpfad, Starterkit, Lektion, freies Basteln, Nachschlagen), Ablauf und Speichern.
   Es gibt zwei Boards (boards.js): Jede Lektion mit board:'esp' gehört zum ESP32, alle anderen zum Uno. store.board = welches man zuletzt gewählt hat.
   Die Teile: sprache.js (Arduino-Code) · strom.js (Stromkreis) · simulator.js (beides zusammen) · brett.js (Zeichnung) · code.js (Programm anzeigen) · lektionen.js und lektionen-esp.js (Inhalte) · handy.js (gespieltes Handy für das WLAN) · lexikon.js (Begriffe, Befehle, Board-Karte) */
const $=id=>document.getElementById(id),KEY='brotbrett-v1',haupt=$('seite');
/* ---------- Speichern ---------- */
let store={fertig:{},stand:{},einst:{ton:false},bast:null,bastEsp:null,board:'uno'};
try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&typeof s==='object')store={...store,...s,fertig:{...s.fertig},stand:{...s.stand},einst:{...store.einst,...s.einst}}}catch(e){}
const sichern=()=>{try{localStorage.setItem(KEY,JSON.stringify(store))}catch(e){}};
navigator.storage?.persist?.().catch(()=>{});

const vomBoard=b=>LEKTIONEN.filter(l=>(l.board||'uno')===(b||BOARD.id)),BAST=()=>BOARD.id==='esp'?'bastEsp':'bast';
const I={                                               // kleine Symbole
  zurueck:'<svg viewBox="0 0 16 16"><path d="M10 3 5 8l5 5"/></svg>',play:'<svg viewBox="0 0 16 16"><path d="M5 3.2v9.6L12.5 8z" fill="currentColor" stroke-width="1.5"/></svg>',stopp:'<svg viewBox="0 0 16 16"><rect x="4" y="4" width="8" height="8" rx="1.5" fill="currentColor"/></svg>',
  schritt:'<svg viewBox="0 0 16 16"><path d="M4 3.8v8.4L10 8z" fill="currentColor" stroke-width="1.5"/><path d="M12.6 3.6v8.8"/></svg>',stift:'<svg viewBox="0 0 16 16"><path d="m3 13 .7-3L10.5 3.2a1.5 1.5 0 0 1 2.3 2.3L6 12.3z"/></svg>',plus:'<svg viewBox="0 0 16 16"><path d="M8 3v10M3 8h10"/></svg>',
  undo:'<svg viewBox="0 0 16 16"><path d="M5.5 3 2.8 5.7l2.7 2.7M3 5.7h6.5a3.5 3.5 0 0 1 0 7H6"/></svg>',nah:'<svg viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.6"/><path d="m10.5 10.5 3.2 3.2M7 5v4M5 7h4"/></svg>',weg:'<svg viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.6"/><path d="m10.5 10.5 3.2 3.2M5 7h4"/></svg>',ok:'<svg viewBox="0 0 16 16"><path d="m3.2 8.5 3.1 3.1 6.5-7"/></svg>',x:'<svg viewBox="0 0 16 16"><path d="m4 4 8 8M12 4l-8 8"/></svg>',
  pfeil:'<svg viewBox="0 0 16 16"><path d="M2.8 8h10M9 4l4 4-4 4"/></svg>',buch:'<svg viewBox="0 0 16 16"><path d="M8 4.2C6.6 3.1 4.7 2.8 2.2 2.9v9.3c2.5-.1 4.4.2 5.8 1.3 1.4-1.1 3.3-1.4 5.8-1.3V2.9C11.3 2.8 9.4 3.1 8 4.2zM8 4.2v9.3"/></svg>',
  neu:'<svg viewBox="0 0 16 16"><path d="M13 8a5 5 0 1 1-1.6-3.7M13 2.6v2.9h-2.9"/></svg>',
  mehr:'<svg viewBox="0 0 16 16"><g fill="currentColor" stroke="none"><circle cx="3" cy="8" r="1.5"/><circle cx="8" cy="8" r="1.5"/><circle cx="13" cy="8" r="1.5"/></g></svg>'};
/* Das Logo steht direkt hier statt als Datei, so ist es sofort da und muss nicht erst geladen werden (gleiche Zeichnung wie logo.svg) */
const logo=g=>`<svg class="logo" viewBox="0 0 64 64" width="${g}" height="${g}" aria-hidden="true"><rect width="64" height="64" rx="15" fill="#ff6b00"/><path d="M14 25c-5-9 3-14 18-14s23 5 18 14c-1.5 2.5-2 4-2 7v16c0 3-2 5-5 5H21c-3 0-5-2-5-5V32c0-3-.5-4.5-2-7z" fill="#f6e3c3" stroke="#7a4218" stroke-width="3.5" stroke-linejoin="round"/><path d="M21.8 21.8h4.4v4.4h-4.4zm8 0h4.4v4.4h-4.4zm8 0h4.4v4.4h-4.4zm-16 8h4.4v4.4h-4.4zm8 0h4.4v4.4h-4.4zm8 0h4.4v4.4h-4.4zm-16 8h4.4v4.4h-4.4zm8 0h4.4v4.4h-4.4zm8 0h4.4v4.4h-4.4z" fill="#5a2f10"/></svg>`;
const NAME={kabel:'Kabel',led:'LED',widerstand:'Widerstand',taster:'Taster',poti:'Drehregler',summer:'Summer',abstand:'Abstandssensor',rgb:'RGB-LED',ldr:'Lichtsensor',joystick:'Joystick',pir:'Bewegungsmelder',ntc:'Temperaturfühler',servo:'Servo'};
const teilName=t=>NAME[t.t]+(t.t==='widerstand'?` ${(t.ohm||220)>=1000?t.ohm/1000+' k':(t.ohm||220)+' '}Ω`:'');
/* Bild eines Bauteils für Listen */
const symbol={};
function teilSymbol(t,farbe,ohm){
  const k=t+(farbe||'')+(ohm||'');if(symbol[k])return symbol[k];
  const m={kabel:[{t:'kabel',p:['a3','a7'],farbe:farbe||'gelb'},[28,92,54,30]],led:[{t:'led',p:['e10','e9'],farbe:farbe||'rot'},[80,24,40,56]],widerstand:[{t:'widerstand',p:['c10','c14'],ohm:ohm||220},[100,84,50,24]],taster:[{t:'taster',p:['e9','f9','e11','f11'],farbe},[86,48,38,36]],
    poti:[{t:'poti',p:['e9','e10','e11']},[84,28,42,52]],summer:[{t:'summer',p:['e9','e11']},[84,38,42,42]],abstand:[{t:'abstand',p:['e9','e10','e11','e12']},[56,14,108,66]],
    rgb:[{t:'rgb',p:['e9','e10','e11','e12']},[88,26,44,54]],ldr:[{t:'ldr',p:['e9','e11']},[86,38,38,42]],ntc:[{t:'ntc',p:['e9','e11']},[86,37,38,42]],joystick:[{t:'joystick',p:['e8','e9','e10','e11','e12']},[68,-4,74,84]],pir:[{t:'pir',p:['e9','e10','e11']},[70,13,70,66]],servo:[{t:'servo',p:['e9','e10','e11']},[62,-3,86,84]]}[t];
  return symbol[k]=`<svg class="sym" viewBox="${m[1].join(' ')}" aria-hidden="true">${teilBild(m[0]).replace(/leda/g,'sy'+k)}</svg>`;
}

/* ---------- Meldung, Fenster ---------- */
let mT;function melde(text,art=''){const e=$('melde');e.textContent=text;e.className='melde '+art;e.hidden=false;void e.offsetWidth;e.classList.add('da');clearTimeout(mT);mT=setTimeout(()=>{e.classList.remove('da');mT=setTimeout(()=>e.hidden=true,300)},art==='warn'?4200:2600)}
function fenster(titel,html,an){
  const d=$('fenster');d.innerHTML=`<div class="sheet-head"><h2>${titel}</h2><button type="button" class="btn ghost sheet-x" data-zu>Fertig</button></div>${html}`;d.classList.remove('out');
  d.onclick=e=>{if(e.target===d||e.target.closest('[data-zu]'))return zu();const b=e.target.closest('[data-tu]');if(b)an?.(b.dataset.tu,b)};d.oncancel=e=>{e.preventDefault();zu()};if(!d.open)d.showModal();d.scrollTop=0;return d;
}
function zu(){const d=$('fenster');if(!d.open)return;if(ruhig()){d.close();return}d.classList.add('out');setTimeout(()=>{d.close();d.classList.remove('out')},190)}

/* ---------- Ton des Summers (nur wenn eingeschaltet) ---------- */
const Ton={an(hz){if(!store.einst.ton||!hz){this.osz&&this.hz&&(this.laut.gain.value=0);this.hz=0;return}try{if(!this.ctx){this.ctx=new (window.AudioContext||webkitAudioContext)();this.osz=this.ctx.createOscillator();this.osz.type='square';this.laut=this.ctx.createGain();this.laut.gain.value=0;this.osz.connect(this.laut).connect(this.ctx.destination);this.osz.start()}if(this.ctx.state!=='running')this.ctx.resume();if(this.hz!==hz){this.osz.frequency.value=hz;this.laut.gain.value=.04;this.hz=hz}}catch(e){}}};

/* Einzelne Befehle zu einem ganzen Programm machen. Alles Unsichtbare steht vor der ersten Zeile, damit die Zeilennummern stimmen */
const kurzGanz=(vor,code)=>`void setup(){${vor}${code}\n}void loop(){}`;
/* ---------- Werk: lässt ein Programm auf dem Brett laufen und zeigt alles an ----------
   ui = {code:CodeBlick, monitor:El, werte:El, spur:El, fehler(e), stand(modus), takt(werk)} */
class Werk{
  constructor(brett,ui={}){this.brett=brett;this.ui=ui;this.regler={};this.modus='aus';this.sim=null;this.bild=this.bild.bind(this)}
  setTeile(t){this.teile=t;if(this.sim){this.sim.teile=t;this.sim.neu=true}else this.ruhe();this.wecken()}
  /* Board ohne Programm: nur feste Spannungen (5V, GND) */
  ruhe(strom=this.strom){this.strom=strom;this.statisch=new Simulator(this.teile||[],null,this.regler);this.zeigen(this.statisch);this.wecken()}
  zeigen(S){
    const an=!!(this.sim||this.strom),r=an?S.rechne():{led:{},warnung:null};S.anders=false;
    this.erg=r;this.summ=an&&S.lauf?S.summer():{};
    this.brett.licht(r.led,S.pins[BOARD.lampe]?.art===1&&S.pins[BOARD.lampe].an?1:0,{...this.summ,...S.wach},an||!!this.boardAn);if(an&&S.lauf)this.brett.servo(S.winkel());
    this.brett.fluss(an?S.wege():[]);Ton.an(this.modus==='laeuft'?Object.values(this.summ)[0]:0);
    if(r.warnung&&an)this.warnen(r.warnung);else this.warnT=0;
  }
  warnen(w){
    if(w.art==='led'){const t=this.teile.find(x=>x.id===w.id);if(t.hin)return;t.hin=true;this.brett.rauch(t.id);this.brett.setze(this.teile);(this.sim||this.statisch).neu=true;setTimeout(()=>this.zeigen(this.sim||this.statisch),0);if(this.ui.brennt)this.ui.brennt(t);else melde(w.t,'warn')}
    else if(this.modus==='laeuft'){this.stopp();melde(w.t,'warn')}
    else if(this.warnT!==w.t){this.warnT=w.t;melde(w.t,'warn')}
  }
  /* ui.kurz = Zeile, die unsichtbar davor läuft: So kann eine Lektion einzelne Befehle ohne setup und loop zeigen */
  laden(code){
    this.ui.code?.fehler();this.bereit=false;const k=this.ui.kurz;
    try{this.sim=new Simulator(this.teile,k?kurzGanz(k,code):code,this.regler);if(k)for(let i=k.split(';').length;i-->1;)this.sim.zeile();this.sim.beiSpur=()=>this.spurNeu=true;this.sim.beiAntwort=(...a)=>this.ui.handy?.kam(...a);this.ui.handy?.start();this.n=0;this.lief=0;this.text=null;
      for(const h of this.sim.lauf.prog.hinweise)melde(`Zeile ${h.z}: ${h.t}`);return true}
    catch(e){this.fehler(e);return false}
  }
  fehler(e){if(!(e instanceof Sprache.Fehler)){console.error(e);e={message:'Da ist etwas schiefgelaufen.',zeile:1}}this.modus='aus';this.sim=null;if(e.fix&&this.ui.kurz){const n=kurzGanz(this.ui.kurz,'').indexOf('\n');e.fix={...e.fix,s:e.fix.s-n,e:e.fix.e-n}}this.ruhe();this.ui.code?.zeile(0);this.ui.code?.fehler(e.zeile,e.message,e.fix);this.ui.stand?.('aus');this.ui.fehler?.(e)}
  start(code){if(!this.sim||this.modus==='aus'){if(!this.laden(code))return false}this.modus='laeuft';this.bereit=false;this.vor=0;this.ui.stand?.('laeuft');this.wecken();return true}
  /* Eine Zeile zeigen, erklären und gleich ausführen: So sieht man sofort, was sie bewirkt */
  schritt(code){
    if(!this.sim&&!this.laden(code))return false;this.modus='schritt';this.ui.stand?.('schritt');const S=this.sim;
    try{
      if(!this.bereit&&!S.zeile()){melde(this.ui.kurz?'Das Programm ist zu Ende.':'In loop steht noch nichts.');return false}
      this.sagt=Sprache.erklaere(S.lauf);this.zz=S.lauf.jetzt.z;this.bereit=S.zeile();
    }catch(e){this.fehler(e);return false}
    this.n++;this.anzeigen(true);this.wecken();return true;
  }
  stopp(){if(this.modus==='aus'&&!this.sim)return;this.ui.handy?.stopp();this.modus='aus';this.sim=null;this.ui.code?.zeile(0);this.ui.stand?.('aus');this.ruhe()}
  /* Alles auf den Bildschirm bringen, aber nur, was sich geändert hat */
  anzeigen(alles,ms=0){
    const S=this.sim;if(!S)return;
    if(S.neu||S.anders||alles)this.zeigen(S);
    // Aktuelle Zeile: beim Abspielen höchstens 10 Wechsel pro Sekunde, schneller kann es niemand mitlesen und es würde nur ruckeln
    if(this.modus!=='aus'&&this.sim&&S.lauf.jetzt&&this.ui.code&&!(this.ui.ruhig&&this.modus==='laeuft')){
      const c=this.ui.code,z=this.modus==='schritt'?this.zz:this.ui.kurz&&S.lauf.runden?0:S.lauf.jetzt.z;
      if(c.z!==z&&(this.modus!=='laeuft'||ms-(this.zZeit||0)>100)){this.zZeit=ms;c.zeile(z)}
    }
    if(S.hinweis&&!S.gesagt){S.gesagt=true;melde(S.hinweis)}
    if(this.ui.monitor&&this.text!==S.text){this.text=S.text;const m=this.ui.monitor;m.textContent=S.text.split('\n').slice(-60).join('\n');m.scrollTop=m.scrollHeight}
    if(alles||ms-(this.wZeit||0)>130){this.wZeit=ms;
      if(this.ui.werte){const t=S.lauf.werte().filter(w=>!w.fest).slice(0,6).map(w=>`<span>${esc(w.n)} <b>${esc(w.w)}</b></span>`).join('');if(t!==this.wText){this.wText=t;this.ui.werte.innerHTML=t}}
      this.ui.spur?.(S)}
    this.ui.takt?.(this);
  }
  wecken(){if(!this.lauft&&!this.tot){this.lauft=true;requestAnimationFrame(this.bild)}}
  bild(ms){
    this.lauft=false;if(this.tot)return;
    if(this.modus==='laeuft'){
      const d=this.vor?Math.min(50,ms-this.vor):16;this.vor=ms;this.lief+=d;
      try{this.sim.bis(this.sim.lauf.t+d*1000,6000)}catch(e){this.fehler(e)}
      this.anzeigen(false,ms);
    }
    if(this.modus==='laeuft')this.wecken();
  }
  stell(id,v){this.regler[id]=v;const S=this.sim||this.statisch;if(S){S.regler=this.regler;S.neu=true}const t=this.teile.find(x=>x.id===id);if(t?.t==='poti')this.brett.drehe(id,v);if(t?.t==='taster')this.brett.druck(id,v);if(t?.t==='joystick')this.brett.knauf(id,v);if(this.modus!=='laeuft'&&S)this.zeigen(S);this.bewegt?.(id,v);this.wecken()}
  weg(){this.tot=true;Ton.an(0);this.brett.weg()}
}
/* Bedienung für Taster, Regler und Sensoren. SCHIEBER: Name, von, bis, Anfang, Teiler, Einheit (null = Prozent) */
const SCHIEBER={poti:['Drehregler',0,1000,.5,1000],ldr:['Licht',0,1000,.5,1000],abstand:['Hindernis',3,200,150,1,'cm'],ntc:['Temperatur',0,50,22,1,'°C']};
function reglerBauen(host,werk,rasten){
  const l=werk.teile.filter(t=>SCHIEBER[t.t]||['taster','joystick','pir'].includes(t.t)),sig=l.map(t=>t.id+t.farbe).join()+rasten;if(host.sig===sig)return;host.sig=sig;host.hidden=!l.length;host.innerHTML='';
  for(const t of l){
    if(t.t==='joystick')host.append(stickBauen(t,werk));
    if(!SCHIEBER[t.t]){
      const stick=t.t==='joystick',rast=rasten&&t.t==='taster';
      const b=document.createElement('button');b.type='button';b.className='taste';b.dataset.id=t.id;b.innerHTML=stick?'Drücken':t.t==='pir'?'<i class="f-gelb"></i>Bewegen':`<i class="f-${t.farbe||'rot'}"></i>${rast?'Einschalten':'Gedrückt halten'}`;
      const setz=v=>{b.classList.toggle('an',!!v);werk.stell(t.id,stick?{...werk.regler[t.id],k:v}:v)};
      if(rast)b.onclick=()=>{const v=werk.regler[t.id]?0:1;setz(v);b.lastChild.textContent=v?'Ausschalten':'Einschalten'};
      else{b.onpointerdown=e=>{try{b.setPointerCapture(e.pointerId)}catch(_){}setz(1)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{if(b.classList.contains('an'))setTimeout(()=>setz(0),60)};b.oncontextmenu=e=>e.preventDefault();b.onkeydown=e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat)setz(1)};b.onkeyup=()=>setz(0)}
      host.append(b);
    }else{
      const w=document.createElement('label'),[n,von,bis,an,teiler,einheit]=SCHIEBER[t.t],v=werk.regler[t.id]??=an;w.className='schieber';
      w.innerHTML=`<span>${n}</span><input type="range" min="${von}" max="${bis}" value="${v*teiler}" aria-label="${n}"><b></b>`;
      const i=w.querySelector('input'),z=()=>w.querySelector('b').textContent=einheit?i.value+' '+einheit:Math.round(i.value/10)+' %',f=()=>i.style.setProperty('--v',(i.value-i.min)/(i.max-i.min)*100+'%');
      i.oninput=()=>{werk.stell(t.id,i.value/teiler);z();f()};z();f();werk.stell(t.id,v);host.append(w)}
  }
}
/* Joystick: vom Feld aus in jede Richtung ziehen. Beim Loslassen springt er in die Mitte zurück, wie der echte */
function stickBauen(t,werk){
  const b=document.createElement('div'),setz=(x,y)=>{b.style.setProperty('--x',((x-.5)*26).toFixed(1)+'px');b.style.setProperty('--y',((.5-y)*26).toFixed(1)+'px');werk.stell(t.id,{...werk.regler[t.id],x,y})};let von=null;
  b.className='stick';b.tabIndex=0;b.setAttribute('role','application');b.setAttribute('aria-label','Joystick, auch mit den Pfeiltasten');b.innerHTML='<i></i><span>Stick ziehen</span>';werk.regler[t.id]={x:.5,y:.5,k:0};setz(.5,.5);
  const zu=e=>{const z=window.lupe?lupe(b):1,g=v=>Math.min(1,Math.max(0,.5+v/z/80));setz(g(e.clientX-von[0]),g(von[1]-e.clientY))};
  b.onpointerdown=e=>{try{b.setPointerCapture(e.pointerId)}catch(_){}von=[e.clientX,e.clientY];b.classList.add('an')};b.onpointermove=e=>{if(von)zu(e)};b.onpointerup=b.onpointercancel=()=>{if(von){von=null;b.classList.remove('an');setz(.5,.5)}};b.oncontextmenu=e=>e.preventDefault();
  b.onkeydown=e=>{const r={ArrowLeft:[0,.5],ArrowRight:[1,.5],ArrowUp:[.5,1],ArrowDown:[.5,0]}[e.key];if(r){e.preventDefault();if(!e.repeat)setz(...r)}};b.onkeyup=()=>setz(.5,.5);
  return b;
}
/* Verlauf der Pins als Linie (letzte 4 Sekunden) */
function spurZeichner(host){
  host.innerHTML='';const zeilen={};
  return S=>{
    const t1=S.lauf.t/1000,t0=t1-4000;
    for(const n of Object.keys(S.spur).slice(0,4)){
      let z=zeilen[n];if(!z){z=zeilen[n]=document.createElement('div');z.className='pin-zeile';z.innerHTML=`<span>Pin ${BOARD.name(+n)}</span><svg viewBox="0 0 400 30" preserveAspectRatio="none"><path/></svg><b></b>`;host.append(z)}
      let v=0,d='';const y=x=>27-x*24;for(const [t,x] of S.spur[n]){if(t<=t0){v=x;continue}if(!d)d=`M0 ${y(v)}`;const px=((t-t0)/10).toFixed(1);d+=`H${px}V${y(x)}`;v=x}
      z.querySelector('path').setAttribute('d',(d||`M0 ${y(v)}`)+'H400');z.lastChild.textContent=v===0?'0 V':v===1?String(BOARD.volt).replace('.',',')+' V':Math.round(v*100)+' %'}
  };
}

/* ---------- Seite 1: Lernpfad ---------- */
const PSYM={funkthermo:'<svg viewBox="0 0 44 34"><path d="M14 20V7a4 4 0 0 1 8 0v13a7 7 0 1 1-8 0z" fill="#cfd4d8"/><path d="M18 12v13" stroke="#ff4b3a" stroke-width="3.4" stroke-linecap="round"/><circle cx="18" cy="25.5" r="4" fill="#ff4b3a"/><path d="M28 9q5 5 0 11M33 5q9 9.500 0 19" stroke="#ff6b00" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>',ampel:'<svg viewBox="0 0 44 34"><rect x="15" width="14" height="34" rx="5" fill="#2c2c2c"/><circle cx="22" cy="7" r="3.8" fill="#ff4b3a"/><circle cx="22" cy="17" r="3.8" fill="#7a5f1d"/><circle cx="22" cy="27" r="3.8" fill="#1e5a30"/></svg>',blinker:'<svg viewBox="0 0 44 34"><path d="M2 17 15 6v6h5v10h-5v6zM42 17 29 6v6h-5v10h5v6z" fill="#ff9d2e"/></svg>',park:'<svg viewBox="0 0 44 34"><path d="M6 25v-7l4-9h12l4 9v7z" fill="#8f979b"/><path d="M31 12q4 6 0 12M36 9q6 8 0 18" stroke="#ff6b00" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>'};
function lernpfad(){
  document.title='Alex’ Brotbrett · One@Alex';haupt.className='wrap start';
  nimmBoard(store.board);const uno=BOARD.id==='uno',alle=vomBoard(),lek=alle.filter(l=>!['Projekte','Starterkit'].includes(l.gruppe)),n=lek.findIndex(l=>!store.fertig[l.id]),fertig=lek.filter(l=>store.fertig[l.id]).length;
  let nr=0;const gruppen=[...new Set(lek.map(l=>l.gruppe))].map(g=>`<section class="gruppe"><h2>${g}</h2><div class="pfad">${lek.filter(l=>l.gruppe===g).map(l=>{const i=nr++,f=store.fertig[l.id],a=i===n,s=store.stand[l.id];
    return `<a class="lek${f?' fertig':''}${a?' dran':''}" href="#${l.id}" style="--i:${i}"><i>${f?I.ok:i+1}</i><span><b>${l.titel}</b><small>${a&&s?`Weiter bei Schritt ${s+1} von ${l.schritte.length}`:l.kurz}</small></span><em aria-hidden="true">${I.zurueck}</em></a>`}).join('')}</div></section>`).join('');
  haupt.innerHTML=`<div class="top-row"><a class="home-btn" href="../">${I.zurueck}<img src="../icon.svg" alt="" width="24" height="24">One@Alex</a><button class="gear" type="button" id="zahnrad" data-neues aria-label="Einstellungen">${$('gearIcon').innerHTML}</button></div>
  <header class="kopf">${logo(60)}<div><h1>Alex’ Brotbrett</h1><p>Einstieg in Arduino Uno und ESP32</p></div></header>
  <div class="boards" role="group" aria-label="Board wählen">${Object.values(BOARDS).map(b=>`<button type="button" data-board="${b.id}" aria-pressed="${b===BOARD}"><b>${b.titel}</b><small>${{uno:'Der einfache Einstieg',esp:'Mit WLAN und VS Code'}[b.id]}</small></button>`).join('')}</div>
  <div class="stand" role="img" aria-label="${fertig} von ${lek.length} Lektionen geschafft"><i style="transform:scaleX(${fertig/lek.length})"></i></div>
  <div class="spalten"><div>${gruppen}</div><div><section class="gruppe"><h2>${uno?'Projekte':'Projekt'}</h2><div class="projekte">${alle.filter(l=>l.gruppe==='Projekte').map((l,i)=>`<a class="pro${store.fertig[l.id]?' fertig':''}" href="#${l.id}" style="--i:${i+4}">${PSYM[l.symbol]}<b>${l.titel}</b>${store.fertig[l.id]?`<i>${I.ok}</i>`:''}</a>`).join('')}</div>${uno?store.fertig.lauflicht?'':'<p class="hint">Am leichtesten, wenn du das Lauflicht geschafft hast.</p>':store.fertig['esp-messwert']?'':'<p class="hint">Am leichtesten nach allen Lektionen.</p>'}</section>
  ${uno?`<section class="gruppe"><h2>Mit echtem Bausatz</h2><a class="frei" href="#starterkit" style="--i:7"><span class="frei-bild kit">${teilSymbol('servo')}${teilSymbol('rgb')}</span><span><b>Starterkit nachbauen</b><small>${STARTERKIT.filter(k=>store.fertig[k[3]]).length} von ${STARTERKIT.length} geschafft</small></span><em aria-hidden="true">${I.zurueck}</em></a></section>`:''}
  <section class="gruppe"><h2>Nachschlagen</h2><a class="frei" href="#wissen" style="--i:8"><span class="frei-bild buch">${I.buch}</span><span><b>Begriffe und Befehle</b><small>Kurz erklärt, dazu das Board zum Antippen</small></span><em aria-hidden="true">${I.zurueck}</em></a></section>
  <section class="gruppe"><h2>Selbst ausprobieren</h2><a class="frei" href="#basteln" style="--i:7"><span class="frei-bild">${teilSymbol('led','gruen')}${teilSymbol('poti')}${teilSymbol('taster')}</span><span><b>Freies Basteln</b><small>Eigene Schaltungen bauen und programmieren</small></span><em aria-hidden="true">${I.zurueck}</em></a></section></div></div>`;
  $('zahnrad').onclick=einstellungen;window.Neues?.melden();
  haupt.onclick=e=>{const b=e.target.closest('[data-board]');if(b&&b.dataset.board!==store.board){store.board=b.dataset.board;sichern();const y=scrollY;lernpfad();scrollTo(0,y)}};
}
function einstellungen(){
  const s=()=>{const d=$('fenster');d.querySelectorAll('[data-th]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.th===getTheme()));d.querySelector('#tonWahl').checked=store.einst.ton};
  const d=fenster('Einstellungen',`<h3 class="set-h">Darstellung</h3><div class="seg3"><button type="button" data-tu="th" data-th="dark">Dunkel</button><button type="button" data-tu="th" data-th="light">Hell</button><button type="button" data-tu="th" data-th="auto">Auto</button></div>
  <h3 class="set-h">Simulator</h3><label class="set-row"><span>Summer ist hörbar<small>Sonst siehst du nur Wellen</small></span><span class="switch"><input type="checkbox" id="tonWahl"></span></label>
  <h3 class="set-h">Daten</h3><a class="set-row" href="../sicherung/"><span>Automatische Sicherung<small data-sicherung></small></span><span aria-hidden="true">→</span></a>
  <button type="button" class="set-row" data-tu="neu"><span>Fortschritt zurücksetzen<small>Lektionen beginnen wieder von vorne</small></span><span aria-hidden="true">→</span></button>
  <h3 class="set-h">Über die App</h3><a class="set-row" href="../neues/#brotbrett" data-neues><span><b>Was ist neu?</b><small>Die letzten Änderungen</small></span><span aria-hidden="true">→</span></a>`,
  (t,b)=>{if(t==='th'){setTheme(b.dataset.th);s()}if(t==='neu')frage('Fortschritt zurücksetzen?','Deine Schaltung im freien Basteln bleibt erhalten.','Zurücksetzen',()=>{store.fertig={};store.stand={};sichern();lernpfad()})});
  d.querySelector('#tonWahl').onchange=e=>{store.einst.ton=e.target.checked;sichern()};s();window.Neues?.melden();window.Sicherung?.melden();
}
function frage(titel,text,ja,tu){fenster(titel,`<p class="hint">${text}</p><div class="zwei-kn"><button type="button" class="btn ghost" data-zu>Abbrechen</button><button type="button" class="btn rot" data-tu="ja">${ja}</button></div>`,()=>{zu();tu()});$('fenster').querySelector('.sheet-x').remove()}

/* ---------- Starterkit: die Schaltungen in der Reihenfolge des Hefts, das dem Bausatz beiliegt ---------- */
let her='start';                                        // von welcher Übersicht man kommt: dorthin führt „zurück“
const HER={start:'Lernpfad',starterkit:'Starterkit'};
function starterkit(){
  nimmBoard('uno');
  document.title='Starterkit · Alex’ Brotbrett';haupt.className='wrap start unter';
  const n=STARTERKIT.findIndex(k=>!store.fertig[k[3]]);
  haupt.innerHTML=leiste('Lernpfad','Starterkit')+`<p class="vor">Du hast einen Bausatz mit dem Uno R3 zu Hause? Hier baust du ihn Stück für Stück nach, erst im Simulator, dann am echten Board. Die Zahlen sind die Lektionen im beiliegenden Heft.</p>
  <div class="stand"><i style="transform:scaleX(${STARTERKIT.filter(k=>store.fertig[k[3]]).length/STARTERKIT.length})"></i></div>
  <section class="gruppe"><div class="pfad zwei">${STARTERKIT.map(([nr,name,kurz,id],i)=>`<a class="lek${store.fertig[id]?' fertig':''}${i===n?' dran':''}" href="#${id}" style="--i:${i}"><i>${store.fertig[id]?I.ok:nr}</i><span><b>${name}</b><small>${kurz}</small></span><em aria-hidden="true">${I.zurueck}</em></a>`).join('')}</div></section>
  <section class="gruppe"><h2>Fehlt noch</h2><div class="marken-l">${SPAETER.map(t=>`<span>${t}</span>`).join('')}</div><p class="hint">Einzelne Pins können vom Heft abweichen. Richte dich am besten nach dem Bild hier, Schaltung und Programm passen immer zusammen.</p></section>`;
}

/* ---------- Seite 2: Lektion ---------- */
let seite=null;                                         // gerade offene Seite mit Werk, damit sie sauber aufgeräumt wird
const ohneSag=({sag,...t})=>({...t,p:[...t.p]});
function teileBei(l,i){let t=l.start.map(ohneSag);for(const s of l.schritte.slice(0,i)){if(s.weg)t=t.filter(x=>!s.weg.includes(x.id));if(s.art==='stecke')t=[...t,...s.teile.map(ohneSag),...(s.rest||[]).map(ohneSag)]}return t}
function codeBei(l,i){for(let k=i;k>=0;k--)if(l.schritte[k].code)return l.schritte[k].code;return ''}
/* Das letzte vollständige Programm einer Lektion, zum Weiterbasteln */
function programmBei(l,i){for(let k=i;k>=0;k--){const s=l.schritte[k];if(s.code)return s.kurz?ordnen(`void setup() {\n${s.kurz.replace(/;/g,';\n').replace(/,/g,', ')}${gefuellt(s.code)}\n}\n\nvoid loop() {\n}`):gefuellt(s.code)}return ''}
/* Knopf auf der Bühne: heran an die Stelle, um die es geht, oder zurück zum ganzen Brett */
const LUPE='<button type="button" class="ecke oben-r" data-act="weit"></button>';
function lupeBinden(brett,b){const f=()=>{const n=brett.nah;if(b.an===n)return;b.an=n;b.innerHTML=I[n?'weg':'nah'];b.setAttribute('aria-label',n?'Ganzes Brett zeigen':'Näher heran')};brett.beiKamera=f;f()}
const leiste=(links,titel,rechts='')=>`<div class="leiste"><a class="pill" href="#${links==='Starterkit'?'starterkit':'start'}">${I.zurueck}<span>${links}</span></a><h1>${titel}</h1>${rechts||'<span class="pill leer"></span>'}</div>`;
const codeKarte=(extra='')=>`<div class="code-karte"><div class="code-kopf"><span>Programm</span>${extra}<button type="button" class="rund" data-act="zeile" aria-label="Eine Zeile weiter">${I.schritt}Zeile</button><button type="button" class="rund an" data-act="play">${I.play}<span>Abspielen</span></button></div><div class="code-host"></div><div class="werte"></div></div>`;
function lektion(l){
  nimmBoard(l.board);fotosHolen(l);store.board=BOARD.id;document.title=l.titel+' · Alex’ Brotbrett';haupt.className='wrap arbeit';
  let i=store.fertig[l.id]?0:Math.min(store.stand[l.id]||0,l.schritte.length-1),z=0,uhren=[];
  haupt.innerHTML=leiste(HER[her],l.titel,`<button type="button" class="pill" data-act="wissen" aria-label="Nachschlagen">${I.buch}</button>`)+`<div class="fort">${l.schritte.map(()=>'<i></i>').join('')}</div><div class="feld"><div class="links"><div class="buehne">${LUPE}</div><div class="handyplatz" hidden></div><div class="regler" hidden></div></div><div class="rechts"><div class="text"></div><div class="mitte"></div></div></div><div class="fuss"><button type="button" class="btn ghost" data-act="vor" aria-label="Schritt zurück">${I.zurueck}</button><button type="button" class="btn" data-act="weiter">Weiter</button></div>`;
  const q=s=>haupt.querySelector(s),text=q('.text'),mitte=q('.mitte'),reg=q('.regler');
  const nach=(ms,f)=>{const n=z;uhren.push(setTimeout(()=>{if(n===z)f()},ruhig()?Math.min(ms,60):ms))};
  const brett=new Brett(q('.buehne'),{tipp:(x,y)=>tipp?.(x,y)}),werk=new Werk(brett,{stand:knopf});let tipp=null,s=null,handy=null;
  seite={weg(){z++;uhren.forEach(clearTimeout);handy?.weg();werk.weg()}};
  function knopf(m){const b=q('[data-act=play]');if(!b)return;b.innerHTML=m==='laeuft'?I.stopp+'<span>Stopp</span>':I.play+'<span>Abspielen</span>';b.classList.toggle('laeuft',m==='laeuft')}
  const weiterKn=an=>{const b=q('[data-act=weiter]');if(b.disabled===an){b.disabled=!an;if(an&&!ruhig()){b.classList.remove('bereit');void b.offsetWidth;b.classList.add('bereit')}}};
  /* Meldungen erscheinen im Textfeld ANSTELLE der Aufgabe. Der Platz für die längste ist von Anfang an frei (maß), deshalb rutscht nichts */
  function sage(art,html,dauer){
    const p=text.querySelector('.platz');p.querySelectorAll('.da').forEach(e=>e.remove());p.classList.toggle('voll',!!art);if(!art)return;
    const d=document.createElement('p');d.className=art+' da';d.innerHTML=(art==='gut'?`<i>${I.ok}</i>`:'')+`<span>${html}</span>`;p.append(d);
    if(dauer)nach(dauer,()=>{if(d.isConnected)sage()});
  }
  const masse=l=>{const p=text.querySelector('.platz');for(const [art,html] of l)if(html)p.insertAdjacentHTML('beforeend',`<p class="${art} maß" aria-hidden="true">${art==='gut'?'<i></i>':''}<span>${html}</span></p>`)};
  function geschafft(t,feier){if(s.ok)return;s.ok=true;if(t)sage('gut',t);weiterKn(true);if(feier)funken(q('.buehne'))}
  /* Bei Fragen bleibt der Hinweis stehen, sonst kommt nach kurzer Zeit wieder die Aufgabe */
  function hinweis(t){sage('hinweis',esc(t),s.art==='frage'||s.art==='aufgabe'?0:3600)}

  function zeigSchritt(richtung=1){
    z++;uhren.forEach(clearTimeout);uhren=[];tipp=null;werk.modus='aus';werk.sim=null;werk.ui={stand:knopf,kurz:l.schritte[i].kurz};werk.bewegt=null;zu();
    const roh=l.schritte[i];s={...roh,ok:false};const mitCode=['code','luecke','aufgabe'].includes(s.art);
    let teile=teileBei(l,i),neu=[];if(s.weg)teile=teile.filter(t=>!s.weg.includes(t.id));
    haupt.classList.toggle('mitcode',mitCode);haupt.classList.toggle('kurz',!!s.kurz);haupt.classList.toggle('mitmonitor',!!s.monitor);haupt.dataset.art=s.art;
    haupt.querySelectorAll('.fort i').forEach((e,k)=>e.className=k<i?'o':k===i?'h':'');
    q('[data-act=vor]').hidden=!i;q('[data-act=weiter]').textContent=i===l.schritte.length-1?'Fertig':'Weiter';
    for(const e of [text,mitte]){e.style.setProperty('--r',richtung*18+'px');if(!ruhig()){e.classList.remove('rein');void e.offsetWidth;e.classList.add('rein')}}
    text.innerHTML=`<h2>${s.titel}</h2><div class="platz"><p class="auf">${s.text||''}</p></div>`;mitte.innerHTML='';mitte.onclick=null;mitte.scrollTop=0;
    if(!brett.teile.length)neu=teile.map(t=>t.id);
    const lebt=mitCode||!!s.laeuft||['zerlege','finde','kette','messen'].includes(s.art);
    // Lektionen mit WLAN: Neben dem Brett liegt ein Handy. handy:true = leer, sonst die Adresse, die es gleich aufruft
    haupt.classList.toggle('mithandy',!!s.handy);haupt.classList.toggle('mitfoto',!!s.foto);haupt.classList.toggle('ohnebrett',!!s.foto&&!s.startet);handy?.weg();handy=null;const hp=q('.handyplatz');hp.hidden=!s.handy;if(s.handy){handy=new Handy(hp,werk,s.handy);werk.ui.handy=handy;handy.beiSeite=p=>{if(p==='/an')s.hand2=true}}
    werk.boardAn=s.strom||lebt;haupt.classList.toggle('lebt',lebt);werk.strom=!!s.strom;werk.regler={};brett.setze(teile,neu);werk.setTeile(teile);brett.zeig(s.zeig||{});
    reg.sig=null;if(mitCode||s.laeuft||s.art==='messen')reglerBauen(reg,werk,s.rasten);else reg.hidden=true;
    weiterKn(false);
    ({info(){geschafft();if(s.laeuft)s.dann=()=>werk.start(s.laeuft);if(s.feier)nach(300,()=>funken(q('.buehne')))},tipp:tippen,frage:fragen,stecke:stecken,versuch:versuchen,code:coden,aufgabe:coden,luecke:luecken,zerlege:zerlegen,finde:finden,kette:verketten,entdecke:entdecken,messen:messen,klick:klicken})[s.art]();
    // Erst wenn alles seinen Platz hat, fährt die Kamera. Beim Stecken führt stecken() sie selbst
    brett.stelle=null;brett.messen(true);if(s.art!=='stecke')brett.kamera(s.blick==='BOARD'?FLAECHEN.NAH:FLAECHEN[s.blick]||s.blick||(lebt?'schaltung':'alles'));else if(brett.k.s<1)brett.kamera('alles');s.dann?.();
    if(!store.fertig[l.id]){store.stand[l.id]=i;sichern()}
  }
  /* Etwas auf dem Bild antippen */
  function tippen(){
    masse([['gut',s.danach]]);
    const orte=Array.isArray(s.ziel)?s.ziel:null;
    tipp=(x,y)=>{
      const ok=orte?brett.beiPin(x,y,orte):(([a,b,w,h])=>x>a-5&&x<a+w+5&&y>b-5&&y<b+h+5)(FLAECHEN[s.ziel]);
      if(!ok){const n=Object.keys(FLAECHEN).find(f=>{const [a,b,w,h]=FLAECHEN[f];return x>a&&x<a+w&&y>b&&y<b+h});hinweis({USB:'Das ist der USB-Anschluss.',CHIP:'Das ist der Chip.',ANTENNE:'Das ist die Antenne.',BRETT:'Das ist das Steckbrett. Schau weiter unten auf das Board.',DIGITAL:'Fast. Hier sind die Pins, schau auf die Beschriftung.',POWER:'Fast. Schau auf die Beschriftung.',ANALOG:'Das sind die Messpins A0 bis A5.'}[n]||'Noch nicht ganz. Schau noch mal.');if(!s.ok&&++s.mal>=2||(s.mal??=1)>=2)brett.zeig(orte?{pins:orte}:{flaeche:[s.ziel]});return}
      tipp=null;brett.zeig(orte?{pins:orte}:{flaeche:[s.ziel]});geschafft(s.danach);
    };
  }
  function fragen(){
    // Die Erklärung kommt dorthin, wo vorher die falschen Antworten standen: Die angetippte Antwort bleibt an ihrer Stelle
    const n=s.antworten.length,k0=s.antworten.findIndex(a=>a[2]),reihe=k0===n-1?`1/${n}`:`${k0+2}/${n+1}`;
    masse(s.antworten.filter(a=>!a[2]).map(a=>['hinweis',a[1]]));
    mitte.innerHTML=`<div class="antworten">${s.antworten.map((a,k)=>`<button type="button" class="antwort" data-k="${k}" style="--i:${k};grid-row:${k+1}"><i></i><span>${a[0]}</span></button>`).join('')}<p class="gut" style="grid-row:${reihe}${k0===n-1?';align-self:end':''}"><span>${s.antworten[k0][1]}</span></p></div>`;
    mitte.onclick=e=>{
      const b=e.target.closest('.antwort');if(!b||s.ok||b.disabled||s.art!=='frage')return;const a=s.antworten[b.dataset.k];
      if(a[2]){b.classList.add('richtig');b.firstChild.innerHTML=I.ok;mitte.querySelectorAll('.antwort').forEach(x=>x.disabled=true);mitte.firstChild.classList.add('geloest');sage();geschafft();if(s.zeig2)brett.zeig(s.zeig2);if(s.teile2){const t=s.teile2(teileBei(l,i));brett.setze(t,['led']);werk.setTeile(t)}}
      else{b.classList.add('daneben');b.disabled=true;b.firstChild.innerHTML=I.x;hinweis(a[1])}
    };
  }
  /* Ein Stück Programm verstehen: jeden Teil einmal antippen. teile:[{s|z, t:Erklärung, wort?:Übersetzung für die Zeile darunter}] */
  const tafel=()=>{mitte.innerHTML='<div class="code-karte still"><div class="code-host"></div></div>';return mitte.querySelector('.code-host')};
  function zerlegen(){
    const da=new Set(),worte=s.teile.some(t=>t.wort),b=new CodeBlick(tafel(),{tippTeil(k){
      da.add(k);b.host.querySelectorAll('.stueck').forEach(e=>{const x=+e.dataset.teil;e.classList.toggle('an',x===k);e.classList.toggle('war',da.has(x))});
      sage('sagt',s.teile[k].t);const w=mitte.querySelector(`.satz [data-k="${k}"]`);if(w)w.classList.add('da');
      if(da.size===s.teile.length)geschafft()}});
    b.zeig(s.zeile,{teile:s.teile});b.host.classList.toggle('gross',s.zeile.length<25);
    if(worte)mitte.insertAdjacentHTML('beforeend',`<div class="satz">${s.teile.map((t,k)=>t.wort?`<span data-k="${k}">${t.wort}</span>`:'').join('')}</div>`);
    masse(s.teile.map(t=>['sagt',t.t]));
  }
  /* Die richtige Zeile antippen. zeilen:[richtige], block:[von,bis] leuchtet danach, richtig = Programm danach */
  function finden(){
    const b=new CodeBlick(tafel(),{tippZeile(n){
      if(s.ok)return;if(!s.zeilen.includes(n))return hinweis(s.falsch?.[n]||s.daneben);
      if(s.richtig)b.zeig(s.richtig);b.block(s.block||[n,n]);geschafft(s.danach)}});
    b.zeig(s.zeile);b.host.classList.add('waehlbar');masse([['gut',s.danach],['hinweis',s.daneben],...Object.values(s.falsch||{}).map(t=>['hinweis',t])]);
  }
  /* Eine Kette leuchtet Glied für Glied auf, auf dem Brett und darunter. glieder:[{n:Name, zeig}] */
  function verketten(){
    mitte.innerHTML=`<div class="kette">${s.glieder.map((g,k)=>`${k?`<em>${I.zurueck}</em>`:''}<button type="button" class="glied" data-k="${k}">${g.n}</button>`).join('')}</div>`;masse([['gut',s.danach]]);
    const los=(k,runde)=>{mitte.querySelectorAll('.glied').forEach((e,x)=>{e.classList.toggle('an',x===k);if(x<=k)e.classList.add('war')});brett.zeig(s.glieder[k].zeig);
      if(runde!=null)nach(1150,()=>{if(k<s.glieder.length-1)los(k+1,runde);else{geschafft(s.danach);if(runde<1)los(0,runde+1);else mitte.querySelectorAll('.glied').forEach(e=>e.classList.remove('an')),brett.zeig({})}})};
    nach(1300,()=>{if(!s.hand)los(0,0)});mitte.onclick=e=>{const b=e.target.closest('.glied');if(b){z++;s.hand=true;los(+b.dataset.k);if(mitte.querySelectorAll('.war').length===s.glieder.length)geschafft(s.danach)}};
  }
  /* Mehrere Dinge antippen, auf dem Bild oder als Knopf. Was noch fehlt, ist auf dem Bild umrandet */
  function entdecken(){
    const da=new Set(),g=s.glieder;
    mitte.innerHTML=s.foto?foto(s.foto,g.map(x=>x.r)):s.ide?IDE:`<div class="dinge${s.code1?' mono':''}">${g.map((x,k)=>`<button type="button" class="glied" data-k="${k}">${x.n}</button>`).join('')}</div>`;
    if(s.ide)g.forEach((x,k)=>{const e=mitte.querySelector(`[data-m="${x.m}"]`);e.dataset.k=k;e.setAttribute('aria-label',x.n)});
    masse(g.map(x=>['sagt',`<b>${x.n}:</b> ${x.t}`]));
    const wahl=k=>{
      da.add(k);mitte.querySelectorAll('[data-k]').forEach(e=>{const x=+e.dataset.k;e.classList.toggle('an',x===k);e.classList.toggle('war',da.has(x))});
      brett.zeig({flaeche:[...new Set(g.flatMap((x,j)=>j===k||!da.has(j)?x.f||[]:[]))],wahl:g[k].f||[]});sage('sagt',s.ide||s.foto||g[k].f?`<b>${g[k].n}:</b> ${g[k].t}`:g[k].t);if(da.size===g.length)geschafft()};
    brett.zeig({flaeche:g.flatMap(x=>x.f||[]),wahl:[]});
    mitte.onclick=e=>{const b=e.target.closest('[data-k]');if(b)wahl(+b.dataset.k)};
    tipp=(x,y)=>{const f=flaecheBei(x,y,g.flatMap(x=>x.f||[]));if(f)wahl(g.findIndex(x=>x.f?.includes(f)))};
  }
  /* Auf dem Bildschirmfoto den richtigen Knopf antippen. ziel:[x,y,breite,höhe] in Prozent, danachFoto = Bild danach, startet = Programm, das dann läuft */
  function klicken(){
    mitte.innerHTML=foto(s.foto);masse([['gut',s.danach],['hinweis',s.daneben]]);const f=mitte.querySelector('.foto');let mal=0;if(s.ziel[1]>50)mitte.scrollTop=9999;   // ganz kleine Handys: gleich dorthin, wo der Knopf ist
    f.onclick=e=>{
      if(s.ok)return;const r=f.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100,[a,b,w,h]=s.ziel;
      if(x<a-2||x>a+w+2||y<b-2||y>b+h+2){if(++mal>1)f.insertAdjacentHTML('beforeend',`<i class="marke" style="${ort4(s.ziel)}"></i>`);return hinweis(s.daneben)}
      f.querySelector('.marke')?.remove();if(s.danachFoto)f.querySelector('img').src=fotoUrl(s.danachFoto);
      geschafft(s.danach);if(s.startet)nach(500,()=>{const k=werk.ui.kurz;werk.ui.kurz=null;werk.start(s.startet);werk.ui.kurz=k})};
  }
  /* Einen Pin live anschauen, ohne eigenes Programm */
  function messen(){
    mitte.innerHTML=`<div class="messwert"><span>${ortText(s.pin)}</span><b></b></div>`;const b=mitte.querySelector('b'),war=new Set();masse([['gut',s.danach]]);
    werk.ui.takt=()=>{const h=werk.sim?.rechne().u(s.pin)>BOARD.volt/2?'HIGH':'LOW';if(b.textContent!==h){b.textContent=h;b.className=h==='LOW'?'tief':'';if(b.isConnected&&werk.lief>200)war.add(h)}if(war.size>1&&!s.ok)nach(500,()=>geschafft(s.danach))};
    s.dann=()=>werk.start(`void setup(){pinMode(${s.pin.slice(1)},INPUT_PULLUP);}void loop(){delay(5);}`);
  }
  /* Teile nacheinander stecken: heranzoomen, orange Löcher antippen */
  function stecken(){
    let n=0;const alle=s.teile;
    function teil(){
      const t=alle[n],zwei=t.t==='kabel'||t.t==='widerstand';let ende=0;
      mitte.innerHTML=`<div class="teilkarte"><div class="dran-bild">${teilSymbol(t.t,t.farbe,t.ohm)}</div><div><b>${teilName(t)}</b><p>${t.sag}</p></div><small>${n+1}/${alle.length}</small></div>`;
      brett.messen(true);const p=text.querySelector('.auf');
      const ziel=erstes=>{
        const orte=zwei?[t.p[ende]]:t.p,pins=t.p.filter(o=>!aufBrett(o));
        p.innerHTML=zwei?(ende?'Jetzt das andere Ende: ':'Tippe auf ')+`<b class="orange">${ortText(t.p[ende])}</b>.`:`Tippe auf die <b class="orange">orangen Löcher</b>.`;
        brett.zeig({ziele:orte,pins,linie:zwei?[...t.p,t.bieg]:null});if(!(zwei&&brett.hin(t.p,erstes)))brett.hin(orte,erstes);
      };
      ziel(!n);
      tipp=(x,y)=>{
        const orte=zwei?[t.p[ende]]:t.p,o=brett.naechster(x,y,orte,16);
        if(!o){if(brett.reist)return brett.ankommen();const f=brett.naechster(x,y);if(f){brett.schuettel(f);hinweis(`Das ist ${ortText(f)}. Du suchst den orangen Ring.`)}return}
        sage();
        if(zwei&&!ende){ende=1;ziel();return}
        tipp=null;const jetzt=[...brett.teile,ohneSag(t)];brett.zeig({});brett.setze(jetzt,[t.id]);werk.setTeile(jetzt);n++;
        if(n<alle.length)nach(620,teil);else nach(520,fertig);
      };
    }
    function fertig(){
      const alles=[...brett.teile,...(s.rest||[]).map(ohneSag)];brett.kamera('schaltung',false,40);
      if(s.rest){brett.setze(alles,s.rest.map(t=>t.id),70);werk.setTeile(alles)}
      text.querySelector('.auf').textContent=s.rest?'Den Rest stecke ich dir dazu.':'Passt, alles steckt.';mitte.innerHTML=`<div class="teilkarte"><div class="dran-bild fertig">${I.ok}</div><div><b>Fertig aufgebaut</b><p>${alles.length} Teile auf dem Brett</p></div></div>`;nach(s.rest?s.rest.length*70+500:500,()=>geschafft());
    }
    masse([['hinweis','Das ist die Minus-Schiene. Du suchst den orangen Ring.']]);s.dann=teil;
  }
  function versuchen(){
    mitte.innerHTML=`<button type="button" class="btn ghost breit" data-act="versuch">${s.knopf}</button>`;
    masse([['gut',s.danach]]);werk.ui.brennt=()=>{nach(900,()=>geschafft(s.danach))};
    s.los=()=>{mitte.firstChild.classList.add('weg');const t=s.teile(teileBei(l,i)),da=new Set(brett.teile.map(x=>x.id));brett.setze(t,t.filter(x=>!da.has(x.id)).map(x=>x.id));nach(700,()=>werk.setTeile(t));if(s.pins)nach(1500,()=>{brett.zeig({pins:s.pins});geschafft(s.danach)})};
  }
  /* ----- Programme ----- */
  let code='',blick=null;
  const stellen=()=>{const l=[],ab=s.ab?Math.max(0,code.indexOf(s.ab)):0;for(const r of s.wichtig||[])for(const m of code.matchAll(r)){const e=m.index+m[0].length;if(m.index>=ab)l.push([e-m[1].length,e])}return l};
  const malCode=()=>blick.zeig(code,s.art==='luecke'&&!s.voll?{luecken:s.fach}:{stellen:s.art==='aufgabe'?stellen():[]});
  function codeAufbau(){
    mitte.innerHTML=codeKarte(s.art==='aufgabe'?`<button type="button" class="rund nur" data-act="stift" aria-label="Selbst tippen">${I.stift}</button>`:'')+(s.monitor?'<div class="monitor"><small>Serieller Monitor</small><pre></pre></div>':'')+(s.art==='luecke'?'<div class="wahl"></div>':'')+'<div class="spur"></div>';
    blick=new CodeBlick(mitte.querySelector('.code-host'),{tippWert:(a,b,t)=>wertAendern(code,a,b,t,neuerCode),tippLuecke:luecke,tippWort:w=>sage('sagt',wortText(w)),fix:f=>neuerCode(code.slice(0,f.s)+f.t+code.slice(f.e))});
    Object.assign(werk.ui,{code:blick,monitor:mitte.querySelector('pre'),werte:s.werte?mitte.querySelector('.werte'):null,spur:spurZeichner(mitte.querySelector('.spur')),takt:pruefFertig,ruhig:!!s.zweige});
    masse([[s.danach?'gut':'',s.danach]].filter(x=>x[0]));
    knopf('aus');
  }
  function neuerCode(c){werk.stopp();code=c;blick.fehler();malCode();if(!s.ok)sage()}
  function coden(){code=gefuellt(codeBei(l,i));codeAufbau();malCode();if(s.zweige)blick.host.scrollTop=999;werk.bewegt=()=>s.hand=(s.hand||0)+1}
  function pruefFertig(w){
    if(s.zweige){const t=w.teile.find(t=>t.t==='taster');blick.block(w.modus==='laeuft'?s.zweige[w.regler[t.id]?0:1]:null)}   // welcher Teil läuft gerade?
    if(s.ok||s.art!=='code')return;const lang=w.modus==='laeuft'?w.lief:0,ende=w.sim?.lauf.runden!=null&&(!lang||w.sim.lauf.runden>0);
    if(s.fertig==='zeilen'&&(w.n>=6||lang>3200)||s.fertig==='ende'&&ende&&(!lang||lang>600)||s.fertig==='druck'&&lang>900&&s.hand>1||s.fertig==='dreh'&&lang>700&&s.hand>5||s.fertig==='text'&&w.sim?.text.split('\n').length>5||s.fertig==='ip'&&w.sim?.text.includes(WLAN.ip)||s.fertig==='seite'&&handy?.zahl>0||s.fertig==='schalten'&&s.hand2||s.fertig==='mehrmals'&&handy?.zahl>1&&s.hand>3)geschafft(s.danach||{zeilen:'Genau so arbeitet das Board, nur viel schneller.',druck:'Dein Board reagiert auf dich.',dreh:'Die LED folgt deinem Regler.',text:'Die Werte kommen an.'}[s.fertig]);
  }
  function abspielen(){
    if(werk.modus==='laeuft')return werk.stopp();
    if(s.art==='luecke'&&!s.voll)return hinweis('Fülle erst alle Lücken.');
    if(s.art==='aufgabe'&&!s.ok){
      const e=s.pruefe(s.kurz?kurzGanz(s.kurz,code):code);
      if(e===true)nach(1500,()=>geschafft(s.danach,true));
      else if(typeof e==='string')nach(900,()=>hinweis(e));
      else hinweis('Da stimmt noch etwas nicht. Die rote Zeile sagt dir, wo.');
    }
    werk.start(code);
  }
  /* Lücken füllen */
  function luecken(){
    code=s.code;s.soll=[...code.matchAll(LUECKE)].map(m=>m[1]);s.fach=s.soll.map(()=>null);s.frei=s.wahl.map(t=>({t,weg:false}));s.dran=0;codeAufbau();malCode();wahlMalen();
  }
  function wahlMalen(){const w=mitte.querySelector('.wahl');if(w)w.innerHTML=s.voll?'':s.frei.map((f,k)=>`<button type="button" class="stein${f.weg?' weg':''}" data-act="stein" data-k="${k}" ${f.weg?'disabled':''}>${esc(f.t)}</button>`).join('');blick.host.querySelectorAll('.luecke').forEach((e,k)=>e.classList.toggle('offen',!s.voll&&k===s.dran));const d=blick.host.querySelector('.luecke.offen');if(d)blick.insBild(d.closest('.zl'))}
  function luecke(k){if(s.voll)return;const v=s.fach[k];if(v!=null){s.frei.find(f=>f.weg&&f.t===v).weg=false;s.fach[k]=null}s.dran=k;malCode();wahlMalen()}
  function stein(k){
    const f=s.frei[k];if(f.weg||s.dran<0)return;f.weg=true;s.fach[s.dran]=f.t;s.dran=s.fach.indexOf(null);malCode();wahlMalen();if(s.dran>=0)return;
    const falsch=s.fach.map((v,j)=>v!==s.soll[j]?j:-1).filter(j=>j>=0);
    if(!falsch.length){nach(350,()=>{s.voll=true;code=gefuellt(s.code);malCode();wahlMalen();werk.start(code);nach(1300,()=>geschafft(s.danach,true))});return}
    blick.host.querySelectorAll('.luecke').forEach((e,j)=>{if(falsch.includes(j))e.classList.add('falsch')});
    nach(650,()=>{for(const j of falsch){s.frei.find(f=>f.weg&&f.t===s.fach[j]).weg=false;s.fach[j]=null}s.dran=falsch[0];malCode();wahlMalen();hinweis(falsch.length===1?'Eine passt noch nicht.':`${falsch.length} passen noch nicht.`)});
  }
  haupt.onclick=e=>{
    const b=e.target.closest('[data-act]');if(!b||b.disabled)return;const a=b.dataset.act;
    if(a==='weiter'){if(i<l.schritte.length-1){i++;zeigSchritt(1)}else ende()}
    if(a==='vor'&&i){i--;zeigSchritt(-1)}
    if(a==='weit')brett.zoomen();
    if(a==='wissen')wissenFenster();
    if(a==='play')abspielen();
    if(a==='zeile'){if(s.art==='luecke'&&!s.voll)return hinweis('Fülle erst alle Lücken.');if(werk.modus==='laeuft')werk.modus='schritt';const ok=s.ok;if(werk.schritt(code)&&ok===s.ok)sage('sagt',esc(werk.sagt))}
    if(a==='versuch')s.los();
    if(a==='stein')stein(+b.dataset.k);
    if(a==='stift')selbstTippen(code,neuerCode);
  };
  function ende(){
    store.fertig[l.id]=true;delete store.stand[l.id];sichern();
    const teile=teileBei(l,l.schritte.length),c=programmBei(l,l.schritte.length-1),kit=her==='starterkit',k=STARTERKIT.findIndex(x=>x[3]===l.id),nn=vomBoard(),nk=nn[nn.indexOf(l)+1],nx=kit?LEKTIONEN.find(x=>x.id===STARTERKIT[k+1]?.[3]):nk?.gruppe==='Starterkit'?null:nk;
    seite.weg();seite=null;haupt.className='wrap schluss';const fach=BAST();
    haupt.innerHTML=`<div class="pokal">${logo(104)}<i>${I.ok}</i></div><h1>${l.gruppe==='Projekte'?'Projekt geschafft!':'Geschafft!'}</h1><p>Das kannst du jetzt:</p><ul>${l.kannst.map((t,j)=>`<li style="--i:${j}"><i>${I.ok}</i>${t}</li>`).join('')}</ul><div class="schluss-kn">${nx?`<a class="btn" href="#${nx.id}">Weiter: ${nx.titel}</a>`:''}${c?`<button type="button" class="btn ghost" data-act="mit">Damit weiterbasteln</button>`:''}<a class="btn ghost" href="#${her}">${kit?'Zum Starterkit':'Zum Lernpfad'}</a></div>`;
    funken(haupt.querySelector('.pokal'),22);
    haupt.onclick=e=>{if(e.target.closest('[data-act=mit]')){const tu=()=>{store[fach]={teile,code:c};sichern();location.hash='basteln'};store[fach]?.teile?.length?frage('Schaltung ersetzen?','Im freien Basteln liegt schon eine Schaltung. Sie wird überschrieben.','Ersetzen',tu):tu()}};
  }
  lupeBinden(brett,q('.oben-r'));zeigSchritt();
}
/* Unter dem Text: was die aktuelle Zeile tut */
function sagZeile(text,werk){                            // werk oder ein fertiger Text
  text.querySelectorAll('.hinweis,.gut').forEach(e=>e.remove());let p=text.querySelector('.sagt');if(!p){p=document.createElement('p');p.className='sagt';text.append(p)}p.innerHTML=typeof werk==='string'?werk:esc(werk.sagt)}
function funken(host,n=16){
  if(ruhig()||!host)return;const f=document.createElement('div');f.className='funken';
  f.innerHTML=[...Array(n)].map((_,i)=>{const w=i/n*6.283+Math.random()*.4,d=70+Math.random()*90;return `<i style="--x:${(Math.cos(w)*d).toFixed()}px;--y:${(Math.sin(w)*d-30).toFixed()}px;--d:${(Math.random()*.15).toFixed(2)}s;--g:${(.5+Math.random()*.8).toFixed(2)}"></i>`}).join('');host.append(f);setTimeout(()=>f.remove(),1300);
}
/* Einen Wert im Programm ändern */
function wertAendern(code,a,b,t,fertig){
  const setz=v=>fertig(code.slice(0,a)+v+code.slice(b));
  const paar={HIGH:'LOW',LOW:'HIGH'};if(paar[t])return setz(paar[t]);
  if(/^[A-Z_]+$/.test(t))return fenster('Was soll der Pin sein?',[['OUTPUT','Ausgang','Er schaltet etwas ein und aus'],['INPUT_PULLUP','Eingang für Taster','Er hört zu und steht sonst auf HIGH'],['INPUT','Eingang','Er hört nur zu']].map(x=>`<button type="button" class="set-row" data-tu="${x[0]}"><span>${x[1]}<small>${x[2]}</small></span><code>${x[0]}</code></button>`).join(''),v=>{zu();setz(v)});
  const pause=/delay\($/.test(code.slice(0,a)),d=fenster(pause?'Wie lange warten?':'Wert ändern',`<div class="zahl"><button type="button" class="btn ghost" data-tu="-" aria-label="weniger">−</button><input id="wertFeld" inputmode="decimal" value="${t}" aria-label="Wert"><button type="button" class="btn ghost" data-tu="+" aria-label="mehr">+</button></div>${pause?`<p class="hint">In Millisekunden: 1000 sind eine Sekunde.</p><div class="schnell">${[50,100,250,500,1000,2000,5000].map(x=>`<button type="button" data-tu="=${x}">${x}</button>`).join('')}</div>`:''}<button type="button" class="btn breit" data-tu="ok">Übernehmen</button>`,x=>{
    const f=$('wertFeld'),n=parseFloat(f.value.replace(',','.'))||0,s=pause?(n>=1000?250:50):1;
    if(x==='-')f.value=Math.max(0,n-s);else if(x==='+')f.value=n+s;else if(x[0]==='=')f.value=x.slice(1);else{const v=f.value.trim().replace(',','.');if(!/^\d+(\.\d+)?$/.test(v))return melde('Bitte nur eine Zahl eingeben.');zu();setz(v)}});
  d.querySelector('.sheet-x').textContent='Abbrechen';const f=$('wertFeld');f.onkeydown=e=>{if(e.key==='Enter')d.querySelector('[data-tu=ok]').click()};if(matchMedia('(hover:hover)').matches){f.focus();f.select()}
}
function selbstTippen(code,fertig){
  const d=fenster('Programm bearbeiten',`<textarea id="tippFeld" spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off"></textarea><button type="button" class="btn breit" data-tu="ok">Übernehmen</button>`,()=>{zu();fertig(ordnen($('tippFeld').value))});
  d.querySelector('.sheet-x').textContent='Abbrechen';const f=$('tippFeld');f.value=code;f.onkeydown=e=>{if(e.key==='Tab'){e.preventDefault();f.setRangeText('  ',f.selectionStart,f.selectionEnd,'end')}if(e.key==='Enter'){e.preventDefault();const v=f.value.slice(0,f.selectionStart),z=v.split('\n').at(-1);f.setRangeText('\n'+z.match(/^\s*/)[0]+(/{\s*$/.test(z)?'  ':''),f.selectionStart,f.selectionEnd,'end')}};
}

/* ---------- Seite 3: Freies Basteln ---------- */
const AUSWAHL_ALLE=['kabel','led','widerstand','taster','poti','summer','servo','rgb','ldr','ntc','pir','joystick','abstand'],AUSWAHL=()=>BOARD.id==='esp'?AUSWAHL_ALLE.filter(t=>t!=='servo'&&t!=='abstand'):AUSWAHL_ALLE,LEDFARBEN=['rot','gelb','gruen','blau'],KFARBEN=['gelb','gruen','blau','orange','weiss','lila'];
function basteln(){
  nimmBoard(store.board);const START=BOARD.id==='esp'?BLINK_ESP:BLINK;
  document.title='Freies Basteln · Alex’ Brotbrett';haupt.className='wrap arbeit basteln';haupt.dataset.reiter='aufbau';
  const B=store[BAST()]??={teile:[],code:START};B.teile=B.teile.filter(t=>t&&NAME[t.t]&&Array.isArray(t.p)&&t.p.every(o=>ORTE.includes(o)));B.teile.forEach(t=>delete t.hin);
  haupt.innerHTML=leiste('Lernpfad',BOARD.id==='esp'?'Basteln mit ESP32':'Freies Basteln',`<button type="button" class="pill" data-act="mehr" aria-label="Mehr">${I.mehr}</button>`)+`<div class="reiter"><button type="button" data-act="aufbau" aria-pressed="true">Aufbau</button><button type="button" data-act="programm" aria-pressed="false">Programm</button><i></i></div>
  <div class="feld"><div class="links"><div class="buehne">${LUPE}<button type="button" class="ecke oben-l" data-act="undo" aria-label="Rückgängig">${I.undo}</button><button type="button" class="ecke los" data-act="play">${I.play}<span>Start</span></button></div><div class="regler" hidden></div><div class="lade"></div></div><div class="rechts"><div class="text"></div><div class="mitte">${codeKarte(`<button type="button" class="rund nur" data-act="dazu" aria-label="Befehl einfügen">${I.plus}</button><button type="button" class="rund nur" data-act="stift" aria-label="Selbst tippen">${I.stift}</button>`)}<div class="zeilen-kn" hidden><button type="button" data-act="hoch">Hoch</button><button type="button" data-act="runter">Runter</button><button type="button" data-act="dazu">Einfügen</button><button type="button" data-act="weg-z">Löschen</button></div><div class="monitor" hidden><small>Serieller Monitor</small><pre></pre></div><div class="spur"></div></div></div></div>`;
  const q=s=>haupt.querySelector(s),lade=q('.lade'),reg=q('.regler'),text=q('.text');let wahl=null,ende1=null,aktiv=null,rueck=[],nr=Math.max(0,...B.teile.map(t=>+String(t.id).replace(/\D/g,'')||0));
  const brett=new Brett(q('.buehne'),{tipp});
  const blick=new CodeBlick(q('.code-host'),{tippWert:(a,b,t)=>wertAendern(B.code,a,b,t,neuerCode),tippWort:w=>sagZeile(text,wortText(w)),tippZeile:n=>{blick.waehle(blick.wahl===n?0:n);q('.zeilen-kn').hidden=!blick.wahl},fix:f=>neuerCode(B.code.slice(0,f.s)+f.t+B.code.slice(f.e))});
  const werk=new Werk(brett,{code:blick,monitor:q('pre'),werte:q('.werte'),spur:spurZeichner(q('.spur')),stand:m=>{haupt.querySelectorAll('[data-act=play]').forEach(b=>{b.innerHTML=(m==='laeuft'?I.stopp:I.play)+`<span>${m==='laeuft'?'Stopp':b.classList.contains('ecke')?'Start':'Abspielen'}</span>`;b.classList.toggle('laeuft',m==='laeuft')});if(m!=='schritt')text.innerHTML=''},fehler:()=>{if(haupt.dataset.reiter!=='programm'&&innerWidth<1000)reiter('programm')}});
  seite={weg(){werk.weg()}};
  const belegt=()=>new Set(B.teile.flatMap(t=>t.p));
  function neuerCode(c){werk.stopp();B.code=c;sichern();blick.fehler();blick.zeig(c,{alles:true});q('.monitor').hidden=!/Serial/.test(c)}
  function setz(teile,neu=[]){B.teile=teile;sichern();brett.setze(teile,neu);werk.setTeile(teile);reglerBauen(reg,werk);q('[data-act=undo]').hidden=!rueck.length}
  const merke=()=>{rueck.push(JSON.stringify(B.teile));if(rueck.length>30)rueck.shift()};
  const reiter=r=>{haupt.dataset.reiter=r;haupt.querySelectorAll('.reiter button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.act===r));brett.messen();brett.kamera(r==='programm'&&innerWidth<1000&&B.teile.length?'schaltung':'alles')};
  function ladeMalen(){
    brett.waehle(aktiv);
    if(wahl){lade.innerHTML=`<div class="teilkarte"><div class="dran-bild">${teilSymbol(wahl)}</div><div><b>${NAME[wahl]}</b><p>${({kabel:ende1?'Jetzt das andere Ende antippen.':'Tippe auf den Anfang, ein Loch oder einen Pin.',widerstand:ende1?'Jetzt das zweite Loch antippen.':'Tippe auf das erste Loch.',led:'Tippe auf das Loch für Minus. Plus steckt rechts daneben.',taster:'Tippe auf die Spalte, er sitzt über der Rille.',poti:'Tippe auf das Loch für das linke Bein.',summer:'Tippe auf das Loch für Plus.',abstand:'Tippe auf das Loch für das linke Bein (VCC).',rgb:'Tippe auf das Loch für das linke Bein (Rot).',ldr:'Tippe auf das Loch für das linke Bein.',ntc:'Tippe auf das Loch für das linke Bein.',joystick:'Tippe auf das Loch für das linke Bein (GND).',pir:'Tippe auf das Loch für das linke Bein (VCC).',servo:'Tippe auf das Loch für das braune Kabel (GND).'})[wahl]}</p></div><button type="button" class="rund nur" data-act="ab" aria-label="Abbrechen">${I.x}</button></div>`;return}
    const t=B.teile.find(x=>x.id===aktiv);
    if(t){lade.innerHTML=`<div class="teilkarte"><div class="dran-bild">${teilSymbol(t.t,t.farbe,t.ohm)}</div><div><b>${teilName(t)}</b><p>${t.p.length===2?`Von ${ortText(t.p[0])} nach ${ortText(t.p[1])}`.replace('die Plus','der Plus').replace('die Minus','der Minus'):'Ab '+ortText(t.p[0])}</p></div><button type="button" class="rund nur" data-act="ab" aria-label="Fertig">${I.x}</button></div><div class="tun">${t.t==='led'?`<button type="button" data-act="dreh">Umdrehen</button><button type="button" data-act="farbe">Farbe</button>${t.hin?'<button type="button" data-act="heil">Neue LED</button>':''}`:t.t==='rgb'&&t.hin?'<button type="button" data-act="heil">Neue LED</button>':t.t==='kabel'||t.t==='taster'?'<button type="button" data-act="farbe">Farbe</button>':t.t==='widerstand'?'<button type="button" data-act="ohm">Anderer Wert</button>':''}<button type="button" class="rot" data-act="weg-t">Entfernen</button></div>`;return}
    lade.innerHTML=`<div class="teile">${AUSWAHL().map((k,i)=>`<button type="button" data-act="nimm" data-t="${k}" style="--i:${i}">${teilSymbol(k)}<span>${{abstand:'Abstand',ldr:'Licht',ntc:'Wärme',pir:'Bewegung'}[k]||NAME[k]}</span></button>`).join('')}</div>`;
  }
  const pitch=()=>10*brett.F*brett.k.s;
  function tipp(x,y){
    if(!wahl){
      const t=brett.treffer(x,y);if(t?.t==='taster'&&werk.modus==='laeuft')return;
      aktiv=t&&t.id!==aktiv?t.id:null;if(haupt.dataset.reiter==='programm'&&innerWidth<1000){aktiv=null;return}ladeMalen();return}
    const da=belegt();
    if(pitch()<21){brett.kamera([x-60,y-60,120,120],false,32);return}      // erst heranzoomen, dann treffen
    const orte=(wahl==='kabel'?ORTE:LOECHER).filter(o=>wahl==='kabel'||wahl==='widerstand'||!'+-'.includes(o[0])),o=brett.naechster(x,y,orte,8);if(!o)return;
    let p;const r=o[0],c=+o.slice(1),neb=(...d)=>d.map(k=>r+(c+k));
    if(wahl==='kabel'||wahl==='widerstand'){
      if(da.has(o)||o===ende1)return nein(o,'Hier steckt schon etwas.');
      if(!ende1){ende1=o;brett.zeig({ziele:[o]});ladeMalen();brett.kamera('alles');return}
      if(wahl==='widerstand'&&Math.hypot(...platz(o).map((v,i)=>v-platz(ende1)[i]))<25)return nein(o,'Das ist zu eng. Er braucht mindestens drei Löcher Abstand.');
      p=[ende1,o];
    }else p=wahl==='led'?[r+(c+1),r+c]:wahl==='taster'?['e'+c,'f'+c,'e'+(c+2),'f'+(c+2)]:neb(...{poti:[0,1,2],summer:[0,2],ldr:[0,2],ntc:[0,2],pir:[0,1,2],servo:[0,1,2],joystick:[0,1,2,3,4]}[wahl]||[0,1,2,3]);
    if(p.some(k=>!ORTE.includes(k)))return nein(o,'Hier ist zu wenig Platz bis zum Rand.');
    if(p.some(k=>da.has(k)))return nein(o,'Hier steckt schon etwas.');
    merke();const t={id:'t'+(++nr),t:wahl,p};
    if(wahl==='kabel')t.farbe=p.some(k=>k.startsWith('GND')||k[0]==='-')?'schwarz':p.some(k=>k==='5V'||k==='3V3'||k==='VIN'||k[0]==='+')?'rot':KFARBEN[nr%KFARBEN.length];
    if(wahl==='led')t.farbe='rot';if(wahl==='widerstand')t.ohm=220;
    wahl=ende1=null;brett.zeig({});setz([...B.teile,t],[t.id]);ladeMalen();setTimeout(()=>{if(!werk.tot&&!wahl)brett.kamera('alles')},700);
  }
  function nein(o,t){brett.schuettel(o);melde(t)}
  const aendern=(f)=>{merke();setz(B.teile.map(t=>t.id===aktiv?f({...t}):t),[]);ladeMalen()};
  const zeilen=(f)=>{const z=B.code.split('\n'),n=blick.wahl-1,r=f(z,n);if(r==null)return;blick.wahl=r+1;neuerCode(z.join('\n'))};
  haupt.onclick=e=>{
    const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
    if(a==='aufbau'||a==='programm'){wahl=ende1=aktiv=null;brett.zeig({});ladeMalen();reiter(a)}
    if(a==='nimm'){wahl=b.dataset.t;ende1=aktiv=null;ladeMalen()}
    if(a==='ab'){wahl=ende1=aktiv=null;brett.zeig({});brett.kamera('alles');ladeMalen()}
    if(a==='weit')brett.zoomen();
    if(a==='undo'&&rueck.length){aktiv=null;setz(JSON.parse(rueck.pop()));ladeMalen()}
    if(a==='dreh')aendern(t=>({...t,p:[t.p[1],t.p[0]]}));
    if(a==='farbe')aendern(t=>{const l=t.t==='led'?LEDFARBEN:t.t==='taster'?LEDFARBEN:[...KFARBEN,'rot','schwarz'];t.farbe=l[(l.indexOf(t.farbe||'rot')+1)%l.length];return t});
    if(a==='ohm')aendern(t=>{const l=[220,1000,10000];t.ohm=l[(l.indexOf(t.ohm)+1)%3];return t});
    if(a==='heil')aendern(t=>{delete t.hin;return t});
    if(a==='weg-t'){merke();const id=aktiv;aktiv=null;setz(B.teile.filter(t=>t.id!==id));ladeMalen()}
    if(a==='play'){if(werk.modus==='laeuft')werk.stopp();else{if(B.teile.some(t=>t.hin))setz(B.teile.map(({hin,...t})=>t));werk.stopp();werk.start(B.code)}}
    if(a==='zeile'){if(werk.modus==='laeuft')werk.modus='schritt';if(werk.schritt(B.code))sagZeile(text,werk)}
    if(a==='stift')selbstTippen(B.code,neuerCode);
    if(a==='hoch')zeilen((z,n)=>{if(n<1)return;[z[n-1],z[n]]=[z[n],z[n-1]];return n-1});
    if(a==='runter')zeilen((z,n)=>{if(n>=z.length-1)return;[z[n+1],z[n]]=[z[n],z[n+1]];return n+1});
    if(a==='weg-z')zeilen((z,n)=>{z.splice(n,1);return Math.min(n,z.length-1)});
    if(a==='dazu')befehle();if(a==='mehr')mehr();
  };
  function befehle(){
    fenster('Befehl einfügen',`<p class="hint">${blick.wahl?`Kommt unter Zeile ${blick.wahl}.`:'Kommt ans Ende von loop. Tippe vorher eine Zeile an, um die Stelle zu wählen.'}</p>`+bausteine().map((g,i)=>`<h3 class="set-h">${g[0]}</h3>${g[1].map((x,j)=>`<button type="button" class="set-row" data-tu="${i},${j}"><span>${x[0]}<small class="mono">${esc(x[1].split('\n')[0].replace(/{$/,'{ … }'))}</small></span><em>${I.plus}</em></button>`).join('')}`).join(''),v=>{
      const [i,j]=v.split(',').map(Number),neu=bausteine()[i][1][j][1].split('\n'),ort=bausteine()[i][1][j][2]||(i===3?'setup':'loop'),z=B.code.split('\n');
      let n=ort==='oben'?0:blick.wahl;if(!n&&ort!=='oben'){const s=ort==='setup'?/void\s+setup/:/void\s+loop/;let k=z.findIndex(x=>s.test(x)),t=0;n=z.length;if(k>=0)for(;k<z.length;k++){t+=(z[k].match(/{/g)||[]).length-(z[k].match(/}/g)||[]).length;if(t===0&&/}/.test(z[k])){n=k;break}}}
      z.splice(n,0,...neu);blick.wahl=0;zu();neuerCode(ordnen(z.join('\n')));q('.zeilen-kn').hidden=true;blick.zl[n]?.classList.add('frisch');if(blick.zl[n])blick.insBild(blick.zl[n]);
    });
  }
  function mehr(){
    fenster('Freies Basteln',`<button type="button" class="set-row" data-tu="wissen"><span>Nachschlagen<small>Begriffe, Befehle und das Board</small></span><em>${I.buch}</em></button><h3 class="set-h">Beispiel laden</h3>${vomBoard().filter(l=>l.schritte.some(s=>s.code)).map(l=>`<button type="button" class="set-row" data-tu="${l.id}"><span>${l.titel}<small>${l.kurz}</small></span><span aria-hidden="true">→</span></button>`).join('')}<h3 class="set-h">Aufräumen</h3><button type="button" class="set-row rot" data-tu="leer"><span>Alles wegräumen<small>Brett leer, Programm wieder am Anfang</small></span></button>`,v=>{
      if(v==='wissen')return wissenFenster();
      const l=LEKTIONEN.find(x=>x.id===v),tu=()=>{werk.stopp();merke();aktiv=wahl=ende1=null;if(l){const t=teileBei(l,l.schritte.length);setz(t,t.map(x=>x.id));neuerCode(programmBei(l,l.schritte.length-1-(l.id==='monitor')))}else{setz([]);neuerCode(START)}nr=100+B.teile.length;ladeMalen();brett.kamera('alles')};
      if(B.teile.length)frage(l?'Schaltung ersetzen?':'Alles wegräumen?',l?'Deine jetzige Schaltung und dein Programm werden überschrieben.':'Schaltung und Programm werden gelöscht.',l?'Ersetzen':'Wegräumen',tu);else{zu();tu()}});
  }
  // Taster direkt auf dem Brett drücken, während das Programm läuft
  const bh=q('.buehne');bh.addEventListener('pointerdown',e=>{if(werk.modus!=='laeuft'||wahl)return;const t=brett.treffer(...brett.punkt(e));if(t?.t!=='taster')return;werk.stell(t.id,1);const los=()=>{werk.stell(t.id,0);removeEventListener('pointerup',los);removeEventListener('pointercancel',los)};addEventListener('pointerup',los);addEventListener('pointercancel',los)});
  lupeBinden(brett,q('.oben-r'));setz(B.teile,B.teile.map(t=>t.id));neuerCode(B.code);ladeMalen();reiter('aufbau');werk.boardAn=true;werk.ruhe(false);
}

/* ---------- Nachschlagen: als eigene Seite (#wissen) und als Fenster in Lektion und Basteln ----------
   Als Fenster, damit eine Lektion genau so stehen bleibt, wie sie war */
const klein=t=>t.toLowerCase().replace(/<[^>]*>/g,'');
function wissen(host,reiter='begriffe'){
  const KARTE=BOARD.id==='esp'?KARTE_ESP:KARTE_UNO,TABS=[['begriffe','Begriffe'],['befehle','Befehle'],['board','Board']];let karte=null;
  host.innerHTML=`<div class="wissen"><input type="search" class="suche" placeholder="Suchen, zum Beispiel Masse" aria-label="Suchen" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="search"><div class="reiter drei">${TABS.map(([id,n])=>`<button type="button" data-tab="${id}">${n}</button>`).join('')}<i></i></div><div class="inhalt"></div></div>`;
  const wz=host.querySelector('.wissen'),feld=host.querySelector('.suche'),inh=host.querySelector('.inhalt');
  const begriff=([w,t])=>`<div class="begriff"><b>${esc(w)}</b><p>${esc(t)}</p></div>`,ort=k=>`<div class="begriff"><b>${k.n}</b><p>${k.t}</p></div>`;
  const befehl=b=>`<details class="befehl"><summary><span><b class="mono">${esc(b.n)}</b><small>${b.k}</small></span><em>${I.zurueck}</em></summary><div><pre class="code zl">${bunt(b.form)}</pre>${b.an.length?`<dl>${b.an.map(([n,t])=>`<dt class="mono">${esc(n)}</dt><dd>${esc(t)}</dd>`).join('')}</dl>`:'<p>In die Klammer kommt nichts.</p>'}${b.gibt?`<p><b>Antwort:</b> ${b.gibt}</p>`:''}<p><b>Beispiel</b></p><pre class="code zl">${bunt(b.bsp)}</pre>${b.tipp?`<p class="tipp">${esc(b.tipp)}</p>`:''}</div></details>`;
  const gruppen=(l,f)=>Object.entries(l).map(([g,x])=>`<h3 class="set-h">${g}</h3>${x.map(f).join('')}`).join('');
  function zeig(t){
    reiter=t;karte?.weg();karte=null;wz.dataset.tab=t;wz.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===t));
    if(t==='board')return brettKarte();
    inh.innerHTML=t==='begriffe'?gruppen(BEGRIFFE,begriff):gruppen(BEFEHLE,befehl);
  }
  /* Suche über alles. Treffer im Namen stehen vor Treffern im Text */
  function suchen(){
    const s=klein(feld.value.trim());if(!s)return zeig(reiter);karte?.weg();karte=null;wz.dataset.tab='suche';wz.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',false));
    const finde=(l,namen,text)=>l.map(x=>[x,klein(namen(x)).startsWith(s)?0:klein(namen(x)).includes(s)?1:klein(text(x)).includes(s)?2:9]).filter(x=>x[1]<9).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
    const teile=[['Begriffe',finde(Object.values(BEGRIFFE).flat(),x=>x[0],x=>(x[2]||'')+' '+x[1]),begriff],['Befehle',finde(Object.values(BEFEHLE).flat(),x=>x.n,x=>x.k),befehl],['Am Board',finde(KARTE,x=>x.n,x=>x.t),ort]].filter(x=>x[1].length);
    inh.innerHTML=teile.map(([g,l,f])=>`<h3 class="set-h">${g}</h3>${l.map(f).join('')}`).join('')||'<p class="leer-t">Dazu habe ich nichts gefunden. Versuch es mit einem kürzeren Wort.</p>';
  }
  function brettKarte(){
    inh.innerHTML=`<div class="buehne karte"></div><div class="karte-t"><p class="da">Tippe auf ein Teil im Bild oder auf einen Namen.</p>${KARTE.map(k=>`<p class="maß" aria-hidden="true"><b>${k.n}</b>${k.t}</p>`).join('')}</div>${['Board','Steckbrett'].map(w=>`<h3 class="set-h">${w}</h3><div class="dinge">${KARTE.map((k,i)=>(k.wo||'Board')===w?`<button type="button" class="glied war" data-i="${i}">${k.n}</button>`:'').join('')}</div>`).join('')}`;
    const b=karte=new Brett(inh.querySelector('.buehne'),{tipp:(x,y)=>{const f=flaecheBei(x,y,KARTE.flatMap(k=>k.f));if(f)wahl(KARTE.findIndex(k=>k.f.includes(f)))}});
    const wahl=i=>{const k=KARTE[i];b.zeig({flaeche:k.f,wahl:k.f});b.kamera(k.wo?FLAECHEN.BRETT:FLAECHEN.NAH);inh.querySelectorAll('[data-i]').forEach(e=>e.classList.toggle('an',+e.dataset.i===i));inh.querySelector('.karte-t .da').innerHTML=`<b>${k.n}</b>${k.t}`};
    b.setze([]);b.licht({},0,{},true);b.kamera(FLAECHEN.NAH,true);inh.querySelectorAll('[data-i]').forEach(e=>e.onclick=()=>wahl(+e.dataset.i));
  }
  feld.oninput=suchen;wz.querySelector('.reiter').onclick=e=>{const t=e.target.closest('[data-tab]')?.dataset.tab;if(t){feld.value='';zeig(t)}};
  zeig(reiter);return {weg(){karte?.weg();karte=null}};
}
/* Welche der Flächen liegt unter dem Finger? Von mehreren die kleinste, sonst die nächste in Reichweite */
function flaecheBei(x,y,l){
  const m=l.map(f=>{const [a,b,w,h]=FLAECHEN[f];return [f,Math.hypot(Math.max(a-x,0,x-a-w),Math.max(b-y,0,y-b-h)),w*h]}).filter(e=>e[1]<9).sort((p,q)=>p[1]-q[1]||p[2]-q[2]);return m[0]?.[0];
}
function wissenFenster(){const d=fenster('Nachschlagen','<div id="wz"></div>'),w=wissen($('wz'));d.addEventListener('close',()=>w.weg(),{once:true})}
function wissenSeite(tab){
  nimmBoard(store.board);document.title='Nachschlagen · Alex’ Brotbrett';haupt.className='wrap start unter schmal';haupt.innerHTML=leiste('Lernpfad','Nachschlagen')+'<div id="wz"></div>';seite=wissen($('wz'),tab);
}
/* Vereinfachtes Programmfenster für die Lektion „Vom PC aufs Board“ */
const IDE=`<div class="ide"><div class="ide-kopf"><button type="button" data-m="pruef">${I.ok}</button><button type="button" data-m="hoch">${I.pfeil}</button><button type="button" data-m="board">Arduino Uno</button></div><button type="button" class="ide-code" data-m="code"><small>blinken.ino</small><span class="zl">${bunt('void loop() {')}</span><span class="zl">${bunt('  digitalWrite(13, HIGH);')}</span><span class="zl">${bunt('  delay(1000);')}</span></button><button type="button" class="ide-aus" data-m="aus">Hochladen abgeschlossen.</button></div>`;

/* Bildschirmfotos aus VS Code (FOTOS in lektionen-esp.js). Sie werden nie zugeschnitten oder verändert, die orangen Rahmen liegen nur darüber.
   stellen: [[x,y,breite,höhe], …] in Prozent des Bildes */
/* Fotos einer Lektion schon beim Öffnen laden und behalten, damit im Schritt kein leeres Bild steht */
const fotoDa=new Map(),fotosHolen=l=>{for(const n of l.schritte.flatMap(s=>[s.foto,s.danachFoto]))if(n&&!fotoDa.has(n)){const i=new Image();i.src=fotoUrl(n);i.decode?.().catch(()=>{});fotoDa.set(n,i)}};
const fotoUrl=n=>`fotos/${n}.webp`,ort4=([x,y,b,h])=>`left:${x}%;top:${y}%;width:${b}%;height:${h}%`;
const foto=(n,stellen=[])=>`<figure class="fotokasten"><div class="foto" style="--v:${FOTOS[n][0]/FOTOS[n][1]}"><img src="${fotoUrl(n)}" width="${FOTOS[n][0]}" height="${FOTOS[n][1]}" alt="${FOTOS[n][2]}" draggable="false">${stellen.map((r,k)=>`<button type="button" class="stelle" data-k="${k}" style="${ort4(r)}" aria-label="Stelle ${k+1}"></button>`).join('')}</div><figcaption>Visual Studio Code. Used with permission from Microsoft.</figcaption></figure>`;

/* ---------- Welche Seite? ---------- */
function route(){
  const h=location.hash.slice(1);seite?.weg();seite=null;haupt.onclick=null;zu();$('melde').hidden=true;scrollTo(0,0);
  const l=LEKTIONEN.find(x=>x.id===h);
  if(!l&&h!=='basteln')her=h==='starterkit'?h:'start';if(l?.gruppe==='Starterkit')her='starterkit';
  if(l)lektion(l);else if(h==='basteln')basteln();else if(h==='starterkit')starterkit();else if(h.startsWith('wissen'))wissenSeite(['befehle','board'].find(t=>h==='wissen/'+t));else lernpfad();
  if(!ruhig()){haupt.classList.remove('neu-da');void haupt.offsetWidth;haupt.classList.add('neu-da')}
}
addEventListener('hashchange',route);
document.addEventListener('visibilitychange',()=>{if(document.hidden)Ton.an(0)});
route();
if('serviceWorker' in navigator)navigator.serviceWorker.register('../sw.js').catch(()=>{});
