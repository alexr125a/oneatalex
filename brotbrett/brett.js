/* Das Bild zu Alex’ Brotbrett: Holz, Steckbrett, Board, Bauteile, Kamera (Heranzoomen) und wandernder Strom.
   Maß: 10 Einheiten = Abstand zwischen zwei Löchern. Aufbau von hinten nach vorne:
     .welt (wird von der Kamera als Ganzes bewegt, nur transform) → Holz (holz.jpg) → feste Zeichnung → Bauteile
     .welt.auf (zweite Ebene, fährt genauso mit) → Lichter und Ziele. Getrennt, weil das iPhone ein Bild unscharf lässt, solange sich darin etwas bewegt
     darüber eine Zeichenfläche (canvas) für die Strom-Punkte.
   So wird beim Leuchten und Blinken nichts neu gezeichnet, das hält es am Handy flüssig. */
const X0=-26,Y0=-14,BW=322,BH=370,UY=182,UH=160;
const REIHE={j:16,i:26,h:36,g:46,f:56,e:76,d:86,c:96,b:106,a:116,'+':137,'-':147};
const spX=c=>15+10*(c-1);
const OBEN={SCL:7.4,SDA:8.4,AREF:9.4,GND1:10.4,D13:11.4,D12:12.4,D11:13.4,D10:14.4,D9:15.4,D8:16.4,D7:18,D6:19,D5:20,D4:21,D3:22,D2:23,D1:24,D0:25};
const UNTEN={IOREF:12,RESET:13,'3V3':14,'5V':15,GND2:16,GND3:17,VIN:18,A0:20,A1:21,A2:22,A3:23,A4:24,A5:25};
const PWM=new Set(['D3','D5','D6','D9','D10','D11']);
const OY=UY+11,UYU=UY+UH-11;
/* Ort → [x,y], zum Beispiel „a14“, „-3“, „D13“ */
function platz(o){
  if(OBEN[o])return [OBEN[o]*10,OY];
  if(UNTEN[o])return [UNTEN[o]*10,UYU];
  return [spX(+o.slice(1)),REIHE[o[0]]];
}
const LOECHER=[...'abcdefghij+-'].flatMap(r=>[...Array(25)].map((_,i)=>r+(i+1)));
const PINS=[...Object.keys(OBEN),...Object.keys(UNTEN)].filter(p=>!['SCL','SDA','AREF','IOREF','RESET'].includes(p));
const ORTE=[...LOECHER,...PINS];
/* Flächen zum Antippen in den Lektionen: [x,y,breite,höhe] */
const FLAECHEN={USB:[-14,UY+28,62,44],CHIP:[126,UY+82,119,32],DIGITAL:[70,UY+3,186,31],POWER:[106,UY+UH-34,80,31],ANALOG:[194,UY+UH-34,62,31],BRETT:[0,0,270,156],BOARD:[0,UY,270,UH]};
const pinText=o=>o.startsWith('GND')?'GND':o==='3V3'?'3.3V':o==='D1'?'TX 1':o==='D0'?'RX 0':o[0]==='D'?(PWM.has(o)?'~':'')+o.slice(1):o;
const ortText=o=>o.startsWith('GND')?'GND':o==='5V'||o==='VIN'?o:o==='3V3'?'3.3V':/^[DA]\d/.test(o)?'Pin '+(o[0]==='D'?o.slice(1):o):o[0]==='+'?'die Plus-Schiene':o[0]==='-'?'die Minus-Schiene':'Loch '+o;

const txt=(x,y,t,s,f,m='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="middle" ${m}>${t}</text>`;
const loch=(x,y,g=1.9)=>`M${x-g} ${y-g}h${2*g}v${2*g}h${-2*g}z`;

/* ---------- Feste Zeichnung: Steckbrett und Board. Alle Löcher sind EIN Pfad, das zeichnet sich schnell ---------- */
function festesBild(){
  let s=`<defs>
  <linearGradient id="gBrett" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3efe6"/><stop offset="1" stop-color="#dcd6c8"/></linearGradient>
  <linearGradient id="gUno" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#15586b"/><stop offset="1" stop-color="#0c3b49"/></linearGradient>
  <linearGradient id="gMetall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3e6e8"/><stop offset="1" stop-color="#8e9599"/></linearGradient></defs>`;
  // Steckbrett
  s+=`<rect width="270" height="156" rx="6" fill="url(#gBrett)"/><path d="M0 62.5h270v7H0z" fill="#c6bfae"/><path d="M0 62.5h270v1.5H0z" fill="#a79f8c"/><path d="M0 129h270v1H0z" fill="#b9b19e"/><path d="M12 131.6h246" stroke="#d2483a" stroke-width="1"/><path d="M12 152.6h246" stroke="#3f6ea8" stroke-width="1"/>`;
  s+=`<path d="${LOECHER.map(o=>loch(...platz(o))).join('')}" fill="#3b3832"/>`;
  for(const c of [1,5,10,15,20,25])s+=txt(spX(c),9,c,5.5,'#8a8272')+txt(spX(c),125.5,c,5.5,'#8a8272');
  for(const r in REIHE){const f=r==='+'?'#d2483a':r==='-'?'#3f6ea8':'#8a8272',g='+-'.includes(r)?8:5.5;s+=txt(6,REIHE[r]+g*.35,r==='-'?'−':r,g,f)+txt(264.5,REIHE[r]+g*.35,r==='-'?'−':r,g,f)}
  // Board
  const u=UY,uu=u+UH;
  s+=`<path d="M6 ${u}H254l6 6v22l10 9V${uu-22}l-8 8v14H6a6 6 0 0 1-6-6V${u+6}a6 6 0 0 1 6-6z" fill="url(#gUno)"/>`;
  s+=`<g fill="none" stroke="#5fb0c4" stroke-opacity=".22"><path d="M114 ${u+34}v14l12 12h20M124 ${u+34}v8l16 16M180 ${u+34}v16l-14 14M200 ${u+34}v22l-18 18M220 ${u+34}v36l-14 14M150 ${uu-34}v-8l12-10M200 ${uu-34}v-10M210 ${uu-34}v-14M64 ${u+60}h40l18 18"/></g>`;
  for(const [x,y] of [[60,u+14],[258,u+60],[258,u+112],[56,uu-9]])s+=`<circle cx="${x}" cy="${y}" r="5" fill="#0d0d0d" stroke="#d9c98f" stroke-width="1.5"/>`;
  s+=`<rect x="-14" y="${u+30}" width="60" height="40" rx="2.5" fill="url(#gMetall)"/><path d="M-14 ${u+32.5}a2.5 2.5 0 0 1 2.5-2.5h2.5v40h-2.5a2.5 2.5 0 0 1-2.5-2.5z" fill="#7c8387"/><path d="M4 ${u+43}h26M4 ${u+57}h26" stroke="#7c8387" stroke-width="1.5"/>`+txt(56,u+52,'USB',6,'#cfe6ec',`transform="rotate(-90 56 ${u+50})"`);
  s+=`<rect x="-6" y="${u+107}" width="50" height="34" rx="3" fill="#161616"/><rect x="-6" y="${u+107}" width="12" height="34" rx="2" fill="#262626"/>`;
  s+=`<rect x="20" y="${u+7}" width="15" height="15" rx="2" fill="url(#gMetall)"/><circle cx="27.5" cy="${u+14.5}" r="4.5" fill="#b3372d"/>`+txt(27.5,u+28.4,'RESET',4.6,'#cfe6ec');
  let b='';for(let i=0;i<14;i++)b+=`M${130+i*8.3} ${u+83}h3v30h-3z`;
  s+=`<path d="${b}" fill="#b9bfc2"/><rect x="126" y="${u+86}" width="119" height="24" rx="2" fill="#191919"/><circle cx="133" cy="${u+98}" r="3" fill="#0c0c0c"/>`+txt(188,u+100.5,'ATMEGA328P',6.5,'#8b8b8b','letter-spacing="1"');
  s+=txt(188,u+60,'UNO R3',14,'#eef8fa','letter-spacing="1" font-weight="800"')+txt(188,u+70,'Einsteiger-Board',6.2,'#9fcbd6');
  s+=`<rect x="112" y="${u+46}" width="7" height="4" rx="1" fill="#6d6247"/><rect x="238" y="${u+50}" width="7" height="4" rx="1" fill="#3f5f48"/>`+txt(106,u+50.5,'L',6,'#cfe6ec')+txt(241.5,u+63,'ON',5.5,'#cfe6ec');
  const leiste=(y,a,e)=>`<rect x="${a*10-5}" y="${y-5}" width="${(e-a)*10+10}" height="10" rx="1.5" fill="#141414"/>`;
  s+=leiste(OY,7.4,16.4)+leiste(OY,18,25)+leiste(UYU,11,18)+leiste(UYU,20,25);
  s+=`<path d="${loch(110,UYU)+[...Object.keys(OBEN),...Object.keys(UNTEN)].map(o=>loch(...platz(o))).join('')}" stroke="#4d4d4d" stroke-width=".5"/>`;
  for(const o in OBEN)s+=`<text font-size="5.2" fill="#dff0f4" transform="translate(${OBEN[o]*10-1.8} ${OY+8}) rotate(90)">${pinText(o)}</text>`;
  for(const o in UNTEN)s+=`<text font-size="5.2" fill="#dff0f4" transform="translate(${UNTEN[o]*10+1.8} ${UYU-7.5}) rotate(-90)">${pinText(o)}</text>`;
  return s;
}

/* ---------- Bauteile ---------- */
const LEDF={rot:['#d9675c','#a8352c','#6f1c17','#ff6a4d','#ff2d14','255 58 32'],gelb:['#e3c069','#a8812a','#6d5115','#ffd75a','#ffab0a','255 176 32'],gruen:['#7fbf86','#34803f','#174a20','#7dff8f','#17d648','46 230 92'],blau:['#7fa6e0','#2f5fae','#163566','#7cc0ff','#1f7dff','58 138 255']};
const KABELF={rot:['#e0402f','#ffa396'],schwarz:['#33363b','#8b9098'],gelb:['#f0b323','#ffe39a'],gruen:['#2fa35a','#9be3b4'],blau:['#2f7fd6','#a5cdf7'],orange:['#f07a1f','#ffc894'],weiss:['#d9d9d4','#ffffff'],lila:['#8a5bd0','#cdb4f0']};
const RINGE={220:['#c8261c','#c8261c','#7a4320'],1000:['#7a4320','#161616','#c8261c'],10000:['#7a4320','#161616','#e07a1c']};
const aufBrett=o=>/^([a-j+-])\d+$/.test(o);
/* Verlauf eines Kabels als Kurve: [Anfang, Griff, Griff, Ende] */
function kurve(a,b){
  const [x1,y1]=platz(a),[x2,y2]=platz(b),d=Math.hypot(x2-x1,y2-y1);
  if(aufBrett(a)&&aufBrett(b)){const q=Math.min(16,4+d*.22),nx=(y2-y1)/d*q,ny=-(x2-x1)/d*q;return [[x1,y1],[x1+(x2-x1)*.25+nx,y1+(y2-y1)*.25+ny],[x1+(x2-x1)*.75+nx,y1+(y2-y1)*.75+ny],[x2,y2]]}
  const g=Math.max(16,Math.min(58,d*.4)),h=o=>aufBrett(o)?1:-1;
  return [[x1,y1],[x1,y1+g*h(a)],[x2,y2+g*h(b)],[x2,y2]];
}
const kf=([a,b,c,d])=>`M${a}C${b} ${c} ${d}`;
const mitteOben=t=>{const q=t.p.map(platz);return [q.reduce((s,x)=>s+x[0],0)/q.length,Math.min(...q.map(x=>x[1]))]};
function teilBild(t){
  const [x,y]=mitteOben(t),q=t.p.map(platz);
  if(t.t==='kabel'){const [f,h]=KABELF[t.farbe]||KABELF.gelb,d=kf(kurve(...t.p));
    return `<path class="k" pathLength="1" d="${d}" stroke="#000" stroke-opacity=".26" stroke-width="5" transform="translate(1.2 2)"/><path class="k" pathLength="1" d="${d}" stroke="${f}" stroke-width="4.2"/><path class="k" pathLength="1" d="${d}" stroke="${h}" stroke-opacity=".6" stroke-width="1.1" transform="translate(-.8 -.6)"/>`+q.map(([a,b])=>`<circle cx="${a}" cy="${b}" r="2.9" fill="${f}" stroke="#000" stroke-opacity=".35" stroke-width=".7"/>`).join('')}
  if(t.t==='widerstand'){
    const [[a,b],[c,d]]=q,l=Math.hypot(c-a,d-b),w=Math.atan2(d-b,c-a)*180/Math.PI,k=Math.min(1,(l-4)/28),r=RINGE[t.ohm||220]||RINGE[220];
    return `<g transform="translate(${(a+c)/2} ${(b+d)/2}) rotate(${w})"><path d="M${-l/2} 0H${l/2}" stroke="#aab1b5" stroke-width="1.8"/><g transform="scale(${k.toFixed(2)} 1)"><path d="M-12-4.5q4-1.5 6 .8h12q2-2.3 6-.8q2 4.5 0 9q-4 1.5-6-.8h-12q-2 2.3-6 .8q-2-4.5 0-9z" fill="#dfc08d" stroke="#8f7443" stroke-width=".6"/>${r.map((f,i)=>`<path d="M${-9.7+i*4.8} -4.3h2.3v8.6h-2.3z" fill="${f}"/>`).join('')}<path d="M8.5-4.3h2.3v8.6h-2.3z" fill="#c9a227"/></g></g>`}
  if(t.t==='led'){
    const [p,m]=q,f=LEDF[t.farbe]||LEDF.rot,s=p[0]>m[0]?1:-1,hin=t.hin;
    return `<path d="M${m[0]} ${m[1]}V${y-20}M${p[0]} ${p[1]}v-7l${-1.5*s}-3V${y-20}" stroke="#aab1b5" stroke-width="1.8" fill="none"/>${ledKorpus(x,y,hin?['#4a4543','#2b2725','#141211']:f,'a'+(hin?'hin':t.farbe||'rot'))}<path d="M${x-6.5} ${y-36}a6.5 6.5 0 0 1 5-6" stroke="#fff" stroke-opacity=".65" stroke-width="1.8" fill="none" stroke-linecap="round"/>`+txt(p[0]+5*s,y-13,'+',7,'#7b7364')}
  if(t.t==='taster')return `<rect x="${x-12}" y="53" width="24" height="26" rx="2.5" fill="#2c2f33"/><rect x="${x-10.5}" y="54.5" width="21" height="23" rx="2" fill="#3b3f44"/><circle cx="${x}" cy="66" r="7.5" fill="#1b1d20"/><circle class="kappe" cx="${x}" cy="66" r="6.2" fill="${{gelb:'#e8b02a',gruen:'#3aa35c',blau:'#3b82d6'}[t.farbe]||'#d2483a'}"/>`;
  if(t.t==='poti')return `<path d="${q.map(([a,b])=>`M${a} ${b}V${b-12}`).join('')}" stroke="#aab1b5" stroke-width="1.8"/><rect x="${x-17}" y="${y-43}" width="34" height="33" rx="4" fill="#24528f"/><rect x="${x-17}" y="${y-43}" width="34" height="4" rx="2" fill="#3a6db1"/><circle cx="${x}" cy="${y-26}" r="13" fill="#e9e6de"/><circle cx="${x}" cy="${y-26}" r="13" fill="none" stroke="#b5b0a3"/><g class="zeiger" transform="rotate(0 ${x} ${y-26})"><path d="M${x} ${y-28}v-8.5" stroke="#d2483a" stroke-width="3" stroke-linecap="round"/></g>`;
  if(t.t==='summer')return `<path d="${q.map(([a,b])=>`M${a} ${b}V${b-8}`).join('')}" stroke="#aab1b5" stroke-width="1.8"/><circle cx="${x}" cy="${y-19}" r="16" fill="#1b1b1d"/><circle cx="${x}" cy="${y-19}" r="15" fill="none" stroke="#3a3a3e"/><circle cx="${x}" cy="${y-19}" r="4" fill="#050505" stroke="#444"/>`+txt(q[0][0]-1,y-23,'+',8,'#d9d9d4');
  if(t.t==='abstand')return `<path d="${q.map(([a,b])=>`M${a} ${b}V${b-12}`).join('')}" stroke="#aab1b5" stroke-width="1.8"/><rect x="${x-50}" y="${y-60}" width="100" height="50" rx="3" fill="#1d5fa3"/>${[-26,26].map(d=>`<circle cx="${x+d}" cy="${y-38}" r="19" fill="#b9bfc2"/><circle cx="${x+d}" cy="${y-38}" r="15.5" fill="#2a2d30"/><circle cx="${x+d}" cy="${y-38}" r="10" fill="#3d4246"/><circle cx="${x+d}" cy="${y-38}" r="3.5" fill="#16181a"/>`).join('')}${['VCC','TRIG','ECHO','GND'].map((n,i)=>`<text font-size="4.3" fill="#e6f0fb" transform="translate(${q[i][0]+1.5} ${y-12}) rotate(-90)">${n}</text>`).join('')}`;
  return '';
}
function ledKorpus(x,y,f,id){
  return `<defs><radialGradient id="led${id}" cx=".4" cy=".35"><stop offset="0" stop-color="${f[0]}"/><stop offset=".45" stop-color="${f[1]}"/><stop offset="1" stop-color="${f[2]}"/></radialGradient></defs><path d="M${x-10.5} ${y-36}a10.5 10.5 0 0 1 21 0v13h-21z" fill="url(#led${id})"/><rect x="${x-12.5}" y="${y-24}" width="25" height="5" rx="1.5" fill="${f[1]}"/>`;
}
/* Kasten um ein Bauteil (für Antippen und Kamera): [x,y,b,h] */
function kasten(t){
  const q=t.p.map(platz),x1=Math.min(...q.map(a=>a[0])),x2=Math.max(...q.map(a=>a[0])),y1=Math.min(...q.map(a=>a[1])),y2=Math.max(...q.map(a=>a[1])),m=(x1+x2)/2;
  if(t.t==='led')return [m-13,y1-48,26,48+4];
  if(t.t==='poti')return [m-18,y1-45,36,49];
  if(t.t==='summer')return [m-17,y1-37,34,41];
  if(t.t==='abstand')return [m-51,y1-62,102,66];
  if(t.t==='taster')return [m-13,52,26,28];
  return [x1-4,y1-4,x2-x1+8,y2-y1+8];
}

/* ---------- Die Bühne ---------- */
const NS='http://www.w3.org/2000/svg',ruhig=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
class Brett{
  constructor(host,{tipp}={}){
    this.host=host;this.tipp=tipp;this.teile=[];this.bild={};this.lichter={};this.wege=[];this.blick='alles';
    const vb=`viewBox="${X0} ${Y0} ${BW} ${BH}" xmlns="${NS}"`;
    host.insertAdjacentHTML('afterbegin',`<div class="welt"><div class="holz"></div><svg class="fest" ${vb} aria-hidden="true">${festesBild()}</svg><svg class="stecks" ${vb} aria-hidden="true"><g class="marken"></g><g class="alle"></g></svg></div><div class="welt auf"><div class="oben"><i class="onled"></i><i class="lled"></i></div><div class="ziele"></div></div><canvas></canvas>`);
    this.welt=host.querySelector('.welt');this.welten=[...host.querySelectorAll('.welt')];this.alle=host.querySelector('.alle');this.marken=host.querySelector('.marken');this.oben=host.querySelector('.oben');this.zieleEl=host.querySelector('.ziele');this.cv=host.querySelector('canvas');this.ctx=this.cv.getContext('2d');
    this.setzPos(host.querySelector('.onled'),241.5,UY+52,18);this.setzPos(this.lled=host.querySelector('.lled'),115.5,UY+48,24);
    this.ro=new ResizeObserver(()=>this.messen());this.ro.observe(host);
    this.messen();this.gesten();
  }
  weg(){this.ro.disconnect();this.tot=true}
  setzPos(el,x,y,d){el.style.cssText+=`;left:${(x-X0-d/2)/BW*100}%;top:${(y-Y0-d/2)/BH*100}%;width:${d/BW*100}%;height:${d/BH*100}%`}
  messen(){
    const W=this.host.clientWidth,H=this.host.clientHeight;if(!W||!H||W===this.W&&H===this.H)return;
    this.W=W;this.H=H;this.F=Math.min(W/BW,H/BH);
    for(const w of this.welten){w.style.width=BW*this.F+'px';w.style.height=BH*this.F+'px'}
    this.dpr=Math.min(2,devicePixelRatio||1)*(window.lupe?lupe(this.host):1);this.cv.width=W*this.dpr;this.cv.height=H*this.dpr;
    this.kamera(this.blick,true,this.pitch);
  }
  /* Kamera: 'alles', 'schaltung' oder ein Kasten [x,y,b,h] in Einheiten. pitch = gewünschter Lochabstand in Pixeln (höchstens) */
  kamera(ziel,sofort,pitch=46){
    this.blick=ziel;this.pitch=pitch;if(!this.W)return;
    let s=1,tx,ty;const F=this.F;
    let k=ziel==='schaltung'?this.umfang():ziel;
    if(k!=='alles'){s=Math.max(1,Math.min(this.W/(k[2]*F),this.H/(k[3]*F),pitch/(10*F)));tx=this.W/2-(k[0]+k[2]/2-X0)*F*s;ty=this.H/2-(k[1]+k[3]/2-Y0)*F*s}
    const w=BW*F*s,h=BH*F*s;
    tx=w<=this.W+1||k==='alles'?(this.W-w)/2:Math.min(0,Math.max(this.W-w,tx));ty=h<=this.H+1||k==='alles'?(this.H-h)/2:Math.min(0,Math.max(this.H-h,ty));
    this.stell(s,tx,ty,sofort);
  }
  stell(s,tx,ty,sofort){
    const vor=this.k;this.k={s,tx,ty};
    const gleich=vor&&Math.abs(vor.s-s)<.001&&Math.abs(vor.tx-tx)<.5&&Math.abs(vor.ty-ty)<.5;if(gleich)return;
    sofort=sofort||!vor||ruhig();
    for(const w of this.welten)w.style.transition=sofort?'none':'';
    if(!sofort){for(const w of this.welten)w.classList.add('faehrt');this.cv.style.opacity=0;clearTimeout(this.kt);this.kt=setTimeout(()=>{for(const w of this.welten)w.classList.remove('faehrt');this.cv.style.opacity=1},680)}
    for(const w of this.welten)w.style.transform=`translate(${tx}px,${ty}px) scale(${s})`;
    this.host.classList.toggle('nah',s>1.15);this.beiKamera?.(s);
  }
  umfang(){                                             // Kasten um die ganze Schaltung
    const l=this.teile.map(kasten);if(!l.length)return [0,0,270,156];
    const flach=this.W/this.H>1.2;                          // breites, flaches Bild: Pins am unteren Rand weglassen, sonst wird alles winzig
    for(const t of this.teile){const oben=t.p.filter(o=>!UNTEN[o]);if(flach&&oben.length<t.p.length&&t.t==='kabel')l[this.teile.indexOf(t)]=[platz(oben[0]||'a13')[0]-4,100,8,40]}
    for(const t of this.teile)for(const o of t.p)if(!aufBrett(o)&&!(flach&&UNTEN[o])){const [x,y]=platz(o);l.push([x-6,y-6,12,OBEN[o]?30:14])}
    const x=Math.min(...l.map(k=>k[0]))-6,y=Math.min(...l.map(k=>k[1]))-4;return [x,y,Math.max(...l.map(k=>k[0]+k[2]))+6-x,Math.max(...l.map(k=>k[1]+k[3]))+4-y];
  }
  /* An Löcher heranfahren, bis man sie gut treffen kann. Rückgabe: passen alle zusammen ins Bild? */
  hin(orte,pitch=32){
    const q=orte.map(platz),x1=Math.min(...q.map(a=>a[0])),x2=Math.max(...q.map(a=>a[0])),y1=Math.min(...q.map(a=>a[1])),y2=Math.max(...q.map(a=>a[1])),r=26;
    const passt=Math.min(this.W/(x2-x1+2*r),this.H/(y2-y1+2*r))>=2.3;
    if(orte.length>1&&!passt)return false;
    this.kamera([x1-r,y1-r,x2-x1+2*r,y2-y1+2*r],false,pitch);return true;
  }

  /* Bauteile zeigen. neu = ids, die mit Bewegung erscheinen (pause = Abstand zwischen ihnen in ms) */
  setze(teile,neu=[],pause=90){
    this.teile=teile;const da=new Set(teile.map(t=>t.id));
    for(const id in this.bild)if(!da.has(id)){const g=this.bild[id];delete this.bild[id];if(ruhig())g.remove();else{g.setAttribute('class','teil fort');setTimeout(()=>g.remove(),260)}}
    // Kabel liegen immer über den Bauteilen
    const reihe=[...teile].sort((a,b)=>(a.t==='kabel')-(b.t==='kabel'));
    for(const t of reihe){
      const sig=JSON.stringify([t.t,t.p,t.farbe,t.ohm,t.hin]);let g=this.bild[t.id];
      if(!g){g=this.bild[t.id]=document.createElementNS(NS,'g');g.dataset.id=t.id}
      if(g.sig!==sig){g.sig=sig;g.innerHTML=teilBild(t)}
      const i=neu.indexOf(t.id);
      g.setAttribute('class','teil '+(t.t==='kabel'?'kabel':'')+(i>=0&&!ruhig()?' neu':''));g.style.setProperty('--w',(i>=0?i*pause:0)+'ms');
      this.alle.append(g);
    }
    // Lichter der LEDs: je ein HTML-Element über der Zeichnung, dessen Durchsichtigkeit die Helligkeit ist
    for(const id in this.lichter)if(!da.has(id)){this.lichter[id].remove();delete this.lichter[id]}
    for(const t of teile)if(t.t==='led'||t.t==='summer'){
      const sig=t.p+(t.farbe||'');let l=this.lichter[t.id];
      if(l&&l.sig!==sig){l.remove();l=null}
      if(!l){
        l=this.lichter[t.id]=document.createElement('i');l.sig=sig;const [x,y]=mitteOben(t);
        if(t.t==='led'){const f=LEDF[t.farbe]||LEDF.rot;l.className='licht';l.style.setProperty('--c',f[5]);l.innerHTML=`<svg viewBox="${x-52} ${y-82} 104 104">${ledKorpus(x,y,['#fff6ea',f[3],f[4]],'n'+(t.farbe||'rot'))}</svg>`;this.setzPos(l,x,y-30,104)}
        else{l.className='toene';l.innerHTML='<b></b><b></b><b></b>';this.setzPos(l,x,y-19,70)}
        this.oben.append(l);
      }
    }
  }
  drehe(id,wert){const t=this.teile.find(x=>x.id===id);if(!t)return;const g=this.bild[id]?.querySelector('.zeiger');if(g){const [x,y]=mitteOben(t);g.setAttribute('transform',`rotate(${(-135+wert*270).toFixed(1)} ${x} ${y-26})`)}}
  druck(id,an){this.bild[id]?.classList.toggle('gedrueckt',!!an)}
  /* Helligkeit aller LEDs, L-Lämpchen am Board, Summer */
  licht(led,l,summer={},an=true){
    for(const id in this.lichter){const e=this.lichter[id],v=led[id]?.hell||0;
      if(e.className.startsWith('toene')){const s=!!summer[id];if(e.an!==s){e.an=s;e.classList.toggle('an',s)}}
      else{const o=v<.02?0:Math.min(1,.22+v*.78).toFixed(2);if(e.o!==o){e.o=o;e.style.opacity=o}}}
    if(this.lled.o!==l){this.lled.o=l;this.lled.style.opacity=l}
    if(this.an!==an){this.an=an;this.host.querySelector('.onled').style.opacity=an?1:0}
  }
  /* Orange Hervorhebungen: Spalten/Schienen (als Streifen), Flächen am Board, Ziele zum Antippen */
  zeig({streifen=[],flaeche=[],pins=[],ziele=[],linie}={}){
    let s='';
    for(const o of streifen){
      if('+-'.includes(o[0]))s+=`<rect x="10" y="${REIHE[o[0]]-4.2}" width="250" height="8.4" rx="4.2"/>`;
      else{const x=platz(o)[0],u=o[0]<='e';s+=`<rect x="${x-4.2}" y="${u?71.8:11.8}" width="8.4" height="48.4" rx="4.2"/>`}}
    for(const f of flaeche){const [x,y,b,h]=FLAECHEN[f];s+=`<rect class="fl" x="${x-3}" y="${y-3}" width="${b+6}" height="${h+6}" rx="6"/>`}
    for(const o of pins){const [x,y]=platz(o),n=pinText(o),l=n.length>3?15:n.length>2?17:n.length>1?11:8;s+=OBEN[o]?`<g class="pin"><rect x="${x-4.2}" y="${y+6.4}" width="8.4" height="${l}" rx="3"/><text transform="translate(${x-2.4} ${y+8.4}) rotate(90)">${n}</text></g>`:`<g class="pin"><rect x="${x-4.2}" y="${y-6.4-l}" width="8.4" height="${l}" rx="3"/><text transform="translate(${x+2.4} ${y-8.4}) rotate(-90)">${n}</text></g>`}
    if(linie){s+=`<path class="linie" d="${kf(kurve(...linie))}"/>`}
    if(this.mk!==s){this.mk=s;this.marken.innerHTML=s}
    const z=ziele.join();if(this.zk!==z){this.zk=z;this.zieleEl.innerHTML='';for(const o of ziele){const e=document.createElement('i');e.className='ziel';this.setzPos(e,...platz(o),ziele.length>1?11:16);this.zieleEl.append(e)}}
  }
  /* Ein Bauteil auswählen (freies Basteln) */
  waehle(id){for(const k in this.bild)this.bild[k].classList.toggle('gewaehlt',k===id)}
  schuettel(o){const e=document.createElement('i');e.className='falsch';this.setzPos(e,...platz(o),14);this.zieleEl.append(e);setTimeout(()=>e.remove(),500)}
  rauch(id){const t=this.teile.find(x=>x.id===id);if(!t||ruhig())return;const [x,y]=mitteOben(t),e=document.createElement('i');e.className='rauch';e.innerHTML='<b></b><b></b><b></b><b></b>';this.setzPos(e,x,y-34,60);this.oben.append(e);setTimeout(()=>e.remove(),1900)}

  /* ---------- Antippen und (wenn herangezoomt) Verschieben ---------- */
  punkt(e){const r=this.welt.getBoundingClientRect();return [(e.clientX-r.left)/r.width*BW+X0,(e.clientY-r.top)/r.height*BH+Y0]}
  naechster(x,y,orte=ORTE,weit=9){let b=null,d=weit;for(const o of orte){const [a,c]=platz(o),k=Math.hypot(a-x,c-y);if(k<d){d=k;b=o}}return b}
  treffer(x,y){let b=null;for(const t of this.teile){if(t.t==='kabel'){for(let i=1;i<12;i++){const [a,c]=this.aufKurve(kurve(...t.p),i/12);if(Math.hypot(a-x,c-y)<7)b=t}}else{const k=kasten(t);if(t.t==='widerstand'){const [p,q]=t.p.map(platz),mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2;if(Math.hypot(mx-x,my-y)<12)b=t}else if(x>k[0]&&x<k[0]+k[2]&&y>k[1]&&y<k[1]+k[3]-2)b=t}}return b}
  gesten(){
    let p=null;const h=this.host;
    h.addEventListener('pointerdown',e=>{p={x:e.clientX,y:e.clientY,k:{...this.k},id:e.pointerId,zieht:false}});
    h.addEventListener('pointermove',e=>{
      if(!p||e.pointerId!==p.id||this.k.s<=1.02)return;const z=window.lupe?lupe(h):1,dx=(e.clientX-p.x)/z,dy=(e.clientY-p.y)/z;
      if(!p.zieht&&Math.hypot(dx,dy)<8)return;p.zieht=true;
      const w=BW*this.F*p.k.s,hh=BH*this.F*p.k.s,tx=w<=this.W?this.k.tx:Math.min(0,Math.max(this.W-w,p.k.tx+dx)),ty=hh<=this.H?this.k.ty:Math.min(0,Math.max(this.H-hh,p.k.ty+dy));
      this.stell(p.k.s,tx,ty,true);
    });
    h.addEventListener('pointerup',()=>{if(p?.zieht)this.gezogen=Date.now();p=null});h.addEventListener('pointercancel',()=>p=null);
    h.addEventListener('click',e=>{if(e.target.closest('button')||Date.now()-(this.gezogen||0)<80)return;const [x,y]=this.punkt(e);this.tipp?.(x,y)});
  }

  /* ---------- Wandernde Strom-Punkte ---------- */
  aufKurve([a,b,c,d],t){const m=1-t;return [0,1].map(i=>m*m*m*a[i]+3*m*m*t*b[i]+3*m*t*t*c[i]+t*t*t*d[i])}
  /* wege: [{schritte (von Strom.weg), hell}] → Linienzüge in Einheiten */
  fluss(wege){
    this.wege=wege.map(({schritte,hell})=>{
      const l=[];const dazu=(x,y)=>{const v=l.at(-1);if(!v||Math.hypot(v[0]-x,v[1]-y)>.5)l.push([x,y])};
      for(const s of schritte){
        const t=s.id&&this.teile.find(q=>q.id===s.id);
        if(t?.t==='kabel'){const k=kurve(...t.p),um=t.p[0]!==s.von;for(let i=0;i<=14;i++)dazu(...this.aufKurve(k,um?1-i/14:i/14))}
        else if(t?.t==='led'||t?.t==='summer'){const [x,y]=mitteOben(t),a=platz(s.von),b=platz(s.nach);dazu(...a);dazu(a[0],y-18);dazu(x,y-26);dazu(b[0],y-18);dazu(...b)}
        else{dazu(...platz(s.von));dazu(...platz(s.nach))}
      }
      let w=0;const m=[0];for(let i=1;i<l.length;i++)m.push(w+=Math.hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]));
      return {l,m,lang:w,hell};
    });
    if(!this.wege.length)this.leer=false;
  }
  malen(ms){
    if(!this.wege.length){if(!this.leer){this.ctx.clearRect(0,0,this.cv.width,this.cv.height);this.leer=true}return}
    if(!Brett.punktBild){const c=Brett.punktBild=document.createElement('canvas');c.width=c.height=48;const x=c.getContext('2d'),g=x.createRadialGradient(24,24,0,24,24,24);g.addColorStop(0,'#fffbe6');g.addColorStop(.3,'#fff0b0');g.addColorStop(.42,'rgba(255,196,60,.55)');g.addColorStop(1,'rgba(255,170,40,0)');x.fillStyle=g;x.fillRect(0,0,48,48)}
    const {ctx,dpr,F}=this,{s,tx,ty}=this.k,z=F*s*dpr,d=Math.max(7*dpr,7.5*z),off=ruhig()?6:ms*.018%12;
    ctx.clearRect(0,0,this.cv.width,this.cv.height);
    const schon=new Set();
    for(const w of this.wege){
      ctx.globalAlpha=Math.min(1,.35+w.hell*.65);let i=1;
      for(let q=off;q<w.lang;q+=12){
        while(i<w.m.length-1&&w.m[i]<q)i++;
        const a=w.l[i-1],b=w.l[i],t=(q-w.m[i-1])/(w.m[i]-w.m[i-1]||1),x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;
        ctx.drawImage(Brett.punktBild,(x-X0)*z+tx*dpr-d/2,(y-Y0)*z+ty*dpr-d/2,d,d);
      }
    }
    ctx.globalAlpha=1;
  }
}
