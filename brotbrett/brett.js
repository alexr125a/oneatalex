/* Das Bild zu Alex’ Brotbrett: Holz, Steckbrett, Board, Bauteile, Kamera (Heranzoomen) und wandernder Strom.
   Maß: 10 Einheiten = Abstand zwischen zwei Löchern. Aufbau von hinten nach vorne:
     .welt (wird von der Kamera als Ganzes bewegt, nur transform) → Holz (holz.jpg) → feste Zeichnung → Bauteile
     .welt.auf (zweite Ebene, fährt genauso mit) → Lichter und Ziele. Getrennt, weil das iPhone ein Bild unscharf lässt, solange sich darin etwas bewegt
     In dieser zweiten Ebene liegen auch die Strom-Punkte (.strom), der Browser bewegt sie selbst.
   So wird beim Leuchten und Blinken nichts neu gezeichnet, das hält es am Handy flüssig. */
const X0=-26,Y0=-14,BW=322,BH=370,UY=182,UH=160;       // UH = Höhe des Uno
const REIHE={j:16,i:26,h:36,g:46,f:56,e:76,d:86,c:96,b:106,a:116,'+':137,'-':147};
const spX=c=>15+10*(c-1);
/* Anschlüsse der Boards: x in Lochabständen. OBEN und UNTEN gehören zu dem Board, um das es gerade geht (siehe BILD und nimmBoard) */
const UNO_O={SCL:7.4,SDA:8.4,AREF:9.4,GND1:10.4,D13:11.4,D12:12.4,D11:13.4,D10:14.4,D9:15.4,D8:16.4,D7:18,D6:19,D5:20,D4:21,D3:22,D2:23,D1:24,D0:25};
const UNO_U={IOREF:12,RESET:13,'3V3':14,'5V':15,GND2:16,GND3:17,VIN:18,A0:20,A1:21,A2:22,A3:23,A4:24,A5:25};
const reiheX=(a,l)=>Object.fromEntries(l.split(' ').map((o,i)=>[o,a+i]));
const ESP_O=reiheX(6.5,'VIN GND1 D13 D12 D14 D27 D26 D25 D33 D32 D35 D34 D39 D36 EN'),ESP_U=reiheX(6.5,'3V3 GND2 D15 D2 D4 D16 D17 D5 D18 D19 D21 D3 D1 D22 D23');
let OBEN=UNO_O,UNTEN=UNO_U,UYU=UY+UH-11,PINS,ORTE,FLAECHEN;
const PWM=new Set(['D3','D5','D6','D9','D10','D11']);
const OY=UY+11;
/* Ort → [x,y], zum Beispiel „a14“, „-3“, „D13“ */
function platz(o){
  if(OBEN[o])return [OBEN[o]*10,OY];
  if(UNTEN[o])return [UNTEN[o]*10,UYU];
  return [spX(+o.slice(1)),REIHE[o[0]]];
}
const LOECHER=[...'abcdefghij+-'].flatMap(r=>[...Array(25)].map((_,i)=>r+(i+1)));
/* Flächen zum Antippen in den Lektionen: [x,y,breite,höhe,rand]. rand = so viel größer wird der Rahmen gezeichnet (sonst 1 oder 3).
   Einzelne Pins (P…) haben einen negativen Rand, damit zwischen zwei Rahmen immer eine Lücke bleibt */
const FL_BRETT={BRETT:[0,0,270,156],REIHEN:[10,72,250,49],RILLE:[0,61,270,10],PLUS:[10,132.6,250,8.6],MINUS:[10,142.8,250,8.6]};
const FL_UNO={USB:[-14,UY+30,60,40,.8],CHIP:[126,UY+82,119,32],DIGITAL:[70,UY+3,186,31],POWER:[106,UY+UH-34,80,31],ANALOG:[194,UY+UH-34,62,31],BOARD:[0,UY,270,UH],NAH:[-17,UY-4,292,UH+8],
  // einzelne Teile des Boards (Lektion „Das Board“ und Nachschlagen)
  BUCHSE:[-6,UY+107,50,34],TASTE:[19,UY+6.4,17,21,.8],USBCHIP:[66,UY+43,15,15],TAKT:[65,UY+69,26,11],REGLER:[54,UY+112,15,19],ICSP:[249,UY+71,16,30],LEDL:[98,UY+44.2,23,7.6,0],LEDTX:[98,UY+53.9,23,14.8,0],LEDON:[232,UY+46,19,18],
  ...Object.fromEntries([['PSDA',7.4,8.4],['PAREF',9.4,9.4],['PGNDO',10.4,10.4],['P213',11.4,23],['P01',24,25]].map(([n,a,e])=>[n,[a*10-5,UY+3,(e-a)*10+10,31,-1.2]])),
  ...Object.fromEntries([['PIOREF',12,12],['PRESET',13,13],['P33',14,14],['P5V',15,15],['PGNDU',16,17],['PVIN',18,18],['PANALOG',20,25]].map(([n,a,e])=>[n,[a*10-5,UY+UH-35,(e-a)*10+10,32,-1.2]])),...FL_BRETT};
/* ESP32: 15 Pins oben, 15 unten. EH = Höhe der Platine */
const EH=122;
const FL_ESP={USB:[24,UY+45,38,32,.8],CHIP:[108,UY+36,96,50],ANTENNE:[206,UY+36,28,50],BOARD:[34,UY,202,EH],NAH:[6,UY-10,250,EH+20],EN:[40,UY+25,17,17,.8],BOOT:[40,UY+80,17,17,.8],USBCHIP:[68,UY+53,17,17],REGLER:[90,UY+51,13,20],LEDON:[65,UY+37,20,12,.4],LEDL:[65,UY+74,20,12,.4],
  ...Object.fromEntries([['PVIN',6.5,6.5],['PGNDO',7.5,7.5],['P13',8.5,8.5],['P12',9.5,9.5],['P14',10.5,10.5],['PGUTO',11.5,15.5],['PNUR',16.5,19.5],['PEN',20.5,20.5],['PMESS',14.5,19.5],['POBEN',6.5,20.5]].map(([n,a,e])=>[n,[a*10-5,UY+3,(e-a)*10+10,30,-1.2]])),
  ...Object.fromEntries([['P33',6.5,6.5],['PGNDU',7.5,7.5],['P152',8.5,9.5],['PRXTX',10.5,12.5],['P5',13.5,13.5],['PGUTU',14.5,16.5],['PSER',17.5,18.5],['PGUTU2',19.5,20.5],['PUNTEN',6.5,20.5]].map(([n,a,e])=>[n,[a*10-5,UY+EH-33,(e-a)*10+10,30,-1.2]])),...FL_BRETT};
const ESPN={D1:'TX0',D3:'RX0',D16:'RX2',D17:'TX2',D36:'VP',D39:'VN','3V3':'3V3'};
const pinText=o=>o.startsWith('GND')?'GND':BOARD.id==='esp'?ESPN[o]||o:o==='3V3'?'3.3V':o==='D1'?'TX 1':o==='D0'?'RX 0':o[0]==='D'?(PWM.has(o)?'~':'')+o.slice(1):o;
const ortText=o=>o.startsWith('GND')?'GND':o==='5V'||o==='VIN'?o:o==='EN'?o:o==='3V3'?(BOARD.id==='esp'?'3V3':'3.3V'):/^[DA]\d/.test(o)?'Pin '+(o[0]==='D'?o.slice(1):o):o[0]==='+'?'die Plus-Schiene':o[0]==='-'?'die Minus-Schiene':'Loch '+o;

const txt=(x,y,t,s,f,m='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="middle" ${m}>${t}</text>`;
const loch=(x,y,g=1.9)=>`M${x-g} ${y-g}h${2*g}v${2*g}h${-2*g}z`;

/* ---------- Feste Zeichnung: Steckbrett und Board. Alle Löcher sind EIN Pfad, das zeichnet sich schnell ---------- */
function festesBild(){
  let s=`<defs>
  <linearGradient id="gBrett" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3efe6"/><stop offset="1" stop-color="#dcd6c8"/></linearGradient>
  <linearGradient id="gUno" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#15586b"/><stop offset="1" stop-color="#0c3b49"/></linearGradient>
  <linearGradient id="gEsp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b2f38"/><stop offset="1" stop-color="#15171c"/></linearGradient>
  <linearGradient id="gMetall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3e6e8"/><stop offset="1" stop-color="#8e9599"/></linearGradient></defs>`;
  // Steckbrett
  s+=`<rect width="270" height="156" rx="6" fill="url(#gBrett)"/><path d="M0 62.5h270v7H0z" fill="#c6bfae"/><path d="M0 62.5h270v1.5H0z" fill="#a79f8c"/><path d="M0 129h270v1H0z" fill="#b9b19e"/><path d="M12 131.6h246" stroke="#d2483a" stroke-width="1"/><path d="M12 152.6h246" stroke="#3f6ea8" stroke-width="1"/>`;
  s+=`<path d="${LOECHER.map(o=>loch(...platz(o))).join('')}" fill="#3b3832"/>`;
  for(const c of [1,5,10,15,20,25])s+=txt(spX(c),9,c,5.5,'#8a8272')+txt(spX(c),125.5,c,5.5,'#8a8272');
  for(const r in REIHE){const f=r==='+'?'#d2483a':r==='-'?'#3f6ea8':'#8a8272',g='+-'.includes(r)?8:5.5;s+=txt(6,REIHE[r]+g*.35,r==='-'?'−':r,g,f)+txt(264.5,REIHE[r]+g*.35,r==='-'?'−':r,g,f)}
  return s+(BOARD.id==='esp'?espBild():unoBild());
}
function unoBild(){
  const u=UY,uu=u+UH;let s='';
  s+=`<path d="M6 ${u}H254l6 6v22l10 9V${uu-22}l-8 8v14H6a6 6 0 0 1-6-6V${u+6}a6 6 0 0 1 6-6z" fill="url(#gUno)"/>`;
  s+=`<g fill="none" stroke="#5fb0c4" stroke-opacity=".22"><path d="M114 ${u+34}v14l12 12h20M124 ${u+34}v8l16 16M180 ${u+34}v16l-14 14M200 ${u+34}v22l-18 18M220 ${u+34}v36l-14 14M150 ${uu-34}v-8l12-10M200 ${uu-34}v-10M210 ${uu-34}v-14M64 ${u+60}h40l18 18"/></g>`;
  for(const [x,y] of [[60,u+14],[258,u+60],[258,u+112],[56,uu-9]])s+=`<circle cx="${x}" cy="${y}" r="5" fill="#0d0d0d" stroke="#d9c98f" stroke-width="1.5"/>`;
  s+=`<rect x="-14" y="${u+30}" width="60" height="40" rx="2.5" fill="url(#gMetall)"/><path d="M-14 ${u+32.5}a2.5 2.5 0 0 1 2.5-2.5h2.5v40h-2.5a2.5 2.5 0 0 1-2.5-2.5z" fill="#7c8387"/><path d="M4 ${u+43}h26M4 ${u+57}h26" stroke="#7c8387" stroke-width="1.5"/>`+txt(56,u+52,'USB',6,'#cfe6ec',`transform="rotate(-90 56 ${u+50})"`);
  s+=`<rect x="-6" y="${u+107}" width="50" height="34" rx="3" fill="#161616"/><rect x="-6" y="${u+107}" width="12" height="34" rx="2" fill="#262626"/>`;
  s+=`<rect x="20" y="${u+7}" width="15" height="15" rx="2" fill="url(#gMetall)"/><circle cx="27.5" cy="${u+14.5}" r="4.5" fill="#b3372d"/>`+txt(27.5,u+27.2,'RESET',4.6,'#cfe6ec');
  let b='';for(let i=0;i<14;i++)b+=`M${130+i*8.3} ${u+83}h3v30h-3z`;
  s+=`<path d="${b}" fill="#b9bfc2"/><rect x="126" y="${u+86}" width="119" height="24" rx="2" fill="#191919"/><circle cx="133" cy="${u+98}" r="3" fill="#0c0c0c"/>`+txt(188,u+100.5,'ATMEGA328P',6.5,'#8b8b8b','letter-spacing="1"');
  s+=txt(188,u+60,'UNO R3',14,'#eef8fa','letter-spacing="1" font-weight="800"')+txt(188,u+70,'Einsteiger-Board',6.2,'#9fcbd6');
  // USB-Chip, Taktgeber, Spannungsregler, Stecker für Profis, Lämpchen TX und RX
  s+=`<rect x="67.5" y="${u+44.5}" width="12" height="12" rx="1" fill="#191919" stroke="#b9bfc2" stroke-width="1.6" stroke-dasharray="1.2 1.2"/><rect x="67" y="${u+70.5}" width="22" height="8" rx="4" fill="url(#gMetall)"/><rect x="55.5" y="${u+113}" width="4" height="17" rx="1" fill="#b9bfc2"/><rect x="58" y="${u+113}" width="10" height="17" rx="1" fill="#191919"/>`;
  s+=`<rect x="250" y="${u+72}" width="14" height="28" rx="1.5" fill="#141414"/>`+[0,1,2].map(i=>[254,260].map(x=>`<circle cx="${x}" cy="${u+77.5+i*8.5}" r="1.7" fill="#d9c98f"/>`).join('')).join('');
  s+=[['TX',55],['RX',63]].map(([n,y])=>`<rect x="112" y="${u+y}" width="7" height="4" rx="1" fill="#6d6247"/>`+txt(103.5,u+y+4.2,n,5.4,'#cfe6ec')).join('');
  s+=`<rect x="112" y="${u+46}" width="7" height="4" rx="1" fill="#6d6247"/><rect x="238" y="${u+50}" width="7" height="4" rx="1" fill="#3f5f48"/>`+txt(106,u+50.5,'L',6,'#cfe6ec')+txt(241.5,u+63,'ON',5.5,'#cfe6ec');
  const leiste=(y,a,e)=>`<rect x="${a*10-5}" y="${y-5}" width="${(e-a)*10+10}" height="10" rx="1.5" fill="#141414"/>`;
  s+=leiste(OY,7.4,16.4)+leiste(OY,18,25)+leiste(UYU,11,18)+leiste(UYU,20,25);
  s+=`<path d="${loch(110,UYU)+[...Object.keys(OBEN),...Object.keys(UNTEN)].map(o=>loch(...platz(o))).join('')}" stroke="#4d4d4d" stroke-width=".5"/>`;
  for(const o in OBEN)s+=`<text font-size="5.2" fill="#dff0f4" transform="translate(${OBEN[o]*10-1.8} ${OY+8}) rotate(90)">${pinText(o)}</text>`;
  for(const o in UNTEN)s+=`<text font-size="5.2" fill="#dff0f4" transform="translate(${UNTEN[o]*10+1.8} ${UYU-7.5}) rotate(-90)">${pinText(o)}</text>`;
  return s;
}

/* Ein übliches ESP32-Board mit 30 Pins, eigene Zeichnung. Pins, die beim Start eine Sonderaufgabe haben, sind grauer beschriftet */
function espBild(){
  const u=UY,uu=u+EH,VORSICHT=new Set(['D12','D15','D2','D5','D1','D3','EN','D14']);let s='';
  s+=`<path d="M40 ${u}H230a6 6 0 0 1 6 6V${uu-6}a6 6 0 0 1-6 6H40a6 6 0 0 1-6-6V${u+6}a6 6 0 0 1 6-6z" fill="url(#gEsp)"/>`;
  s+=`<g fill="none" stroke="#8a93a3" stroke-opacity=".2"><path d="M62 ${u+61}h6M85 ${u+58}h10l8-8h6M85 ${u+64}h18M75 ${u+30}v8M85 ${uu-30}v-6M135 ${u+30}v6M155 ${u+30}v6M175 ${u+30}v6M135 ${uu-30}v-6M155 ${uu-30}v-6M175 ${uu-30}v-6M195 ${uu-30}v-6"/></g>`;
  for(const [x,y] of [[43,u+9],[227,u+9],[43,uu-9],[227,uu-9]])s+=`<circle cx="${x}" cy="${y}" r="4.6" fill="#0a0a0a" stroke="#d9c98f" stroke-width="1.4"/>`;
  s+=`<rect x="24" y="${u+45}" width="38" height="32" rx="3" fill="url(#gMetall)"/><path d="M24 ${u+48}a3 3 0 0 1 3-3h2v32h-2a3 3 0 0 1-3-3z" fill="#7c8387"/><path d="M38 ${u+55}h18M38 ${u+67}h18" stroke="#7c8387" stroke-width="1.4"/>`;
  for(const [y,n,ty] of [[u+27,'EN',u+24.5],[u+82,'BOOT',u+102.5]])s+=`<rect x="42" y="${y}" width="13" height="13" rx="1.8" fill="url(#gMetall)"/><circle cx="48.5" cy="${y+6.5}" r="3.9" fill="#1b1c1f"/>`+txt(48.5,ty,n,4.6,'#c9d0da');
  s+=`<rect x="69.5" y="${u+54.5}" width="14" height="14" rx="1" fill="#1d1e21" stroke="#b9bfc2" stroke-width="1.6" stroke-dasharray="1.2 1.2"/><rect x="91" y="${u+53}" width="3.4" height="16" rx="1" fill="#b9bfc2"/><rect x="93.5" y="${u+52}" width="8.5" height="18" rx="1" fill="#1d1e21"/>`;
  s+=[['ON',40],['D2',77]].map(([n,y],i)=>`<rect x="76" y="${u+y}" width="7" height="4.4" rx="1" fill="${i?'#33486b':'#6d3a33'}"/>`+txt(70.5,u+y+4.2,n,4.8,'#c9d0da')).join('');
  s+=`<rect x="106" y="${u+34}" width="130" height="54" rx="2" fill="#14161a"/><rect x="108" y="${u+36}" width="96" height="50" rx="2.5" fill="url(#gMetall)"/><rect x="110.5" y="${u+38.5}" width="91" height="45" rx="2" fill="none" stroke="#fff" stroke-opacity=".4"/>`+txt(156,u+62,'ESP32',17,'#3a4045','letter-spacing="1.5" font-weight="800"')+txt(156,u+73.5,'WLAN und Bluetooth',6.4,'#5b6369','font-weight="700"');
  s+=`<path d="M210 ${u+82}V${u+42}h5.5v34h5.5V${u+42}h5.5v34h4.5V${u+42}" fill="none" stroke="#d9c98f" stroke-width="2.2" stroke-linejoin="round"/>`;
  const leiste=y=>`<rect x="60" y="${y-5}" width="150" height="10" rx="1.5" fill="#050505"/>`;s+=leiste(OY)+leiste(UYU);
  s+=`<path d="${[...Object.keys(OBEN),...Object.keys(UNTEN)].map(o=>loch(...platz(o))).join('')}" stroke="#4d4d4d" stroke-width=".5"/>`;
  const f=o=>VORSICHT.has(o)?'#8d97a6':'#eef2f7';
  for(const o in OBEN)s+=`<text font-size="5.4" font-weight="600" fill="${f(o)}" transform="translate(${OBEN[o]*10-1.8} ${OY+8}) rotate(90)">${pinText(o)}</text>`;
  for(const o in UNTEN)s+=`<text font-size="5.4" font-weight="600" fill="${f(o)}" transform="translate(${UNTEN[o]*10+1.8} ${UYU-7.5}) rotate(-90)">${pinText(o)}</text>`;
  return s;
}
/* Alles, was zur Zeichnung eines Boards gehört: Pins oben und unten, y der unteren Reihe, Flächen, Lampen [x,y,Größe], Pins ohne Funktion beim Basteln */
const BILD={uno:{o:UNO_O,u:UNO_U,y:UY+UH-11,f:FL_UNO,on:[241.5,UY+52,18],l:[115.5,UY+48,24],ohne:['SCL','SDA','AREF','IOREF','RESET']},
  esp:{o:ESP_O,u:ESP_U,y:UY+EH-11,f:FL_ESP,on:[79.5,UY+42.2,18],l:[79.5,UY+79.2,24],ohne:['EN']}};
/* Zu einem Board wechseln. Danach muss das Brett neu aufgebaut werden (new Brett) */
function nimmBoard(id){
  BOARD=BOARDS[id]||BOARDS.uno;const b=BILD[BOARD.id];OBEN=b.o;UNTEN=b.u;UYU=b.y;FLAECHEN=b.f;
  PINS=[...Object.keys(OBEN),...Object.keys(UNTEN)].filter(p=>!b.ohne.includes(p));ORTE=[...LOECHER,...PINS];
}
nimmBoard('uno');

/* ---------- Bauteile ---------- */
const LEDF={rot:['#d9675c','#a8352c','#6f1c17','#ff6a4d','#ff2d14','255 58 32'],gelb:['#e3c069','#a8812a','#6d5115','#ffd75a','#ffab0a','255 176 32'],gruen:['#7fbf86','#34803f','#174a20','#7dff8f','#17d648','46 230 92'],blau:['#7fa6e0','#2f5fae','#163566','#7cc0ff','#1f7dff','58 138 255']};
const KABELF={rot:['#e0402f','#ffa396'],schwarz:['#33363b','#8b9098'],gelb:['#f0b323','#ffe39a'],gruen:['#2fa35a','#9be3b4'],blau:['#2f7fd6','#a5cdf7'],orange:['#f07a1f','#ffc894'],weiss:['#d9d9d4','#ffffff'],lila:['#8a5bd0','#cdb4f0']};
const RINGE={220:['#c8261c','#c8261c','#7a4320'],1000:['#7a4320','#161616','#c8261c'],10000:['#7a4320','#161616','#e07a1c']};
const aufBrett=o=>/^([a-j+-])\d+$/.test(o);
/* Verlauf eines Kabels als Kurve: [Anfang, Griff, Griff, Ende] */
/* Weg eines Kabels. Vom Steckbrett geht es erst gerade nach unten, der Weg zur Seite liegt in der Lücke vor dem Board: So streift es keine fremden Stecker.
   „bieg“ (optional, am Kabel eingetragen) schiebt die Mitte nach rechts (+) oder links (−), wenn dort Platz ist */
function kurve(a,b,bieg){
  const [x1,y1]=platz(a),[x2,y2]=platz(b),d=Math.hypot(x2-x1,y2-y1);
  if(aufBrett(a)&&aufBrett(b)&&(bieg||x1===x2)){const q=bieg||6.7;return [[x1,y1],[x1+q,y1+(y2-y1)*.25],[x2+q,y1+(y2-y1)*.75],[x2,y2]]}
  if(aufBrett(a)&&aufBrett(b)){const q=Math.min(16,4+d*.22),nx=(y2-y1)/d*q,ny=-(x2-x1)/d*q;return [[x1,y1],[x1+(x2-x1)*.25+nx,y1+(y2-y1)*.25+ny],[x1+(x2-x1)*.75+nx,y1+(y2-y1)*.75+ny],[x2,y2]]}
  const hoch=Math.abs(y2-y1),oben=OBEN[a]||OBEN[b],s=bieg||0,g=o=>aufBrett(o)?(oben?hoch*.7:58):-(oben?hoch*.28:58);
  return [[x1,y1],[x1+s,y1+g(a)],[x2+s,y2+g(b)],[x2,y2]];
}
const kf=([a,b,c,d])=>`M${a}C${b} ${c} ${d}`;
const mitteOben=t=>{const q=t.p.map(platz);return [q.reduce((s,x)=>s+x[0],0)/q.length,Math.min(...q.map(x=>x[1]))]};
/* Heller Streifen auf dem Kabel: überall gleich weit vom Rand, an den Steckern läuft er dünn aus */
function glanz([a,b,c,d],farbe){
  const l=[];let lang=0,seite=0;
  for(let i=0;i<=40;i++){
    const t=i/40,m=1-t,p=[0,1].map(k=>m*m*m*a[k]+3*m*m*t*b[k]+3*m*t*t*c[k]+t*t*t*d[k]),r=[0,1].map(k=>3*m*m*(b[k]-a[k])+6*m*t*(c[k]-b[k])+3*t*t*(d[k]-c[k])),g=Math.hypot(...r)||1,n=[-r[1]/g,r[0]/g];
    if(i)lang+=Math.hypot(p[0]-l[i-1].p[0],p[1]-l[i-1].p[1]);seite+=n[0]*-.6+n[1]*-.8;l.push({p,n,lang})}
  const s=seite<0?-.95:.95,zug=(rand,b)=>{
    const q=l.filter(x=>x.lang>rand&&x.lang<lang-rand).map(x=>[(x.p[0]+x.n[0]*s).toFixed(2),(x.p[1]+x.n[1]*s).toFixed(2)]);if(q.length<4)return '';
    return `<path class="k" pathLength="1" d="M${q[0]}${q.slice(1,-1).map((x,i)=>`Q${x} ${((+x[0]+ +q[i+2][0])/2).toFixed(2)} ${((+x[1]+ +q[i+2][1])/2).toFixed(2)}`).join('')}L${q.at(-1)}" stroke="${farbe}" stroke-width="${b}"/>`};
  return zug(4.6,.5)+zug(7,.85)+zug(10,1.15);
}
/* Widerstand: halbe Dicke an der Stelle x. Daraus entstehen Körper UND Farbringe, deshalb passen sie genau aufeinander */
const wDick=x=>{x=Math.abs(x);const s=Math.min(1,Math.max(0,(x-5.2)/2.6));return (3.45+1.15*s*s*(3-2*s))*(x>10.6?Math.sqrt(Math.max(0,1-((x-10.6)/2.6)**2)):1)};
const wKante=(von,bis,n,v)=>[...Array(n+1)].map((_,i)=>{const x=von+(bis-von)*i/n;return `${x.toFixed(2)} ${(wDick(x)*v).toFixed(2)}`}).join('L');
const WFORM=`M${wKante(-13.2,13.2,66,-1)}L${wKante(13.2,-13.2,66,1)}z`;
const ring=(x,b)=>{const l=x-b/2,r=x+b/2;return `M${wKante(l,r,5,-1)}Q${r+.7} 0 ${r.toFixed(2)} ${wDick(r).toFixed(2)}L${wKante(r,l,5,1)}Q${l+.7} 0 ${l.toFixed(2)} ${(-wDick(l)).toFixed(2)}z`};
function teilBild(t){
  const [x,y]=mitteOben(t),q=t.p.map(platz);
  if(t.t==='kabel'){const [f,h]=KABELF[t.farbe]||KABELF.gelb,d=kf(kurve(...t.p,t.bieg));
    return `<path class="k" pathLength="1" d="${d}" stroke="#000" stroke-opacity=".26" stroke-width="5" transform="translate(1.2 2)"/><path class="k" pathLength="1" d="${d}" stroke="${f}" stroke-width="4.2"/><g opacity="${t.farbe==='schwarz'?.38:.58}">${glanz(kurve(...t.p,t.bieg),h)}</g>`+q.map(([a,b])=>`<circle cx="${a}" cy="${b}" r="2.9" fill="${f}" stroke="#000" stroke-opacity=".35" stroke-width=".7"/>`).join('')}
  if(t.t==='widerstand'){
    const [[a,b],[c,d]]=q,l=Math.hypot(c-a,d-b),w=Math.atan2(d-b,c-a),k=Math.min(1,(l-4)/28).toFixed(2),r=RINGE[t.ohm||220]||RINGE[220],lage=`translate(${(a+c)/2} ${(b+d)/2}) rotate(${w*180/Math.PI})`,licht=Math.cos(w)*.8-Math.sin(w)*.6<0?-1:1;   // licht: Glanz immer auf der Seite oben links
    return `<defs><linearGradient id="gWid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".16"/><stop offset=".16" stop-color="#fff" stop-opacity=".12"/><stop offset=".3" stop-color="#fff" stop-opacity=".46"/><stop offset=".46" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".36"/></linearGradient></defs><g transform="translate(1.1 1.8) ${lage} scale(${k} 1)"><path d="${WFORM}" fill="#000" fill-opacity=".2"/></g><g transform="${lage}"><path d="M${-l/2} 0H${l/2}" stroke="#aab1b5" stroke-width="1.8"/><g transform="scale(${k} 1)"><path d="${WFORM}" fill="#dfc08d"/>${r.map((f,i)=>`<path d="${ring([-9.2,-3.7,.3][i],2.3)}" fill="${f}"/>`).join('')}<path d="${ring(9.1,2.1)}" fill="#c79a1e"/><path d="${WFORM}" fill="url(#gWid)" transform="scale(1 ${licht})"/><path d="${WFORM}" fill="none" stroke="#8a6d3c" stroke-width=".55"/></g></g>`}
  if(t.t==='led'){
    const [p,m]=q,f=LEDF[t.farbe]||LEDF.rot,s=p[0]>m[0]?1:-1,hin=t.hin;
    return `<path d="M${m[0]} ${m[1]}V${y-20}M${p[0]} ${p[1]}v-7l${-1.5*s}-3V${y-20}" stroke="#aab1b5" stroke-width="1.8" fill="none"/>${ledKorpus(x,y,hin?['#4a4543','#2b2725','#141211']:f,'a'+(hin?'hin':t.farbe||'rot'))}<path d="M${x-6.5} ${y-36}a6.5 6.5 0 0 1 5-6" stroke="#fff" stroke-opacity=".65" stroke-width="1.8" fill="none" stroke-linecap="round"/>`+txt(p[0]+5*s,y-13,'+',7,'#7b7364')}
  if(t.t==='taster')return `<rect x="${x-12}" y="53" width="24" height="26" rx="2.5" fill="#2c2f33"/><rect x="${x-10.5}" y="54.5" width="21" height="23" rx="2" fill="#3b3f44"/><circle cx="${x}" cy="66" r="7.5" fill="#1b1d20"/><circle class="kappe" cx="${x}" cy="66" r="6.2" fill="${{gelb:'#e8b02a',gruen:'#3aa35c',blau:'#3b82d6'}[t.farbe]||'#d2483a'}"/>`;
  if(t.t==='poti')return `<path d="${q.map(([a,b])=>`M${a} ${b}V${b-12}`).join('')}" stroke="#aab1b5" stroke-width="1.8"/><rect x="${x-17}" y="${y-43}" width="34" height="33" rx="4" fill="#24528f"/><rect x="${x-17}" y="${y-43}" width="34" height="4" rx="2" fill="#3a6db1"/><circle cx="${x}" cy="${y-26}" r="13" fill="#e9e6de"/><circle cx="${x}" cy="${y-26}" r="13" fill="none" stroke="#b5b0a3"/><g class="zeiger" transform="rotate(0 ${x} ${y-26})"><path d="M${x} ${y-28}v-8.5" stroke="#d2483a" stroke-width="3" stroke-linecap="round"/></g>`;
  if(t.t==='summer')return `<path d="${q.map(([a,b])=>`M${a} ${b}V${b-8}`).join('')}" stroke="#aab1b5" stroke-width="1.8"/><circle cx="${x}" cy="${y-19}" r="16" fill="#1b1b1d"/><circle cx="${x}" cy="${y-19}" r="15" fill="none" stroke="#3a3a3e"/><circle cx="${x}" cy="${y-19}" r="4" fill="#050505" stroke="#444"/>`+txt(q[0][0]-1,y-23,'+',8,'#d9d9d4');
  if(t.t==='abstand')return `<path d="${q.map(([a,b])=>`M${a} ${b}V${b-12}`).join('')}" stroke="#aab1b5" stroke-width="1.8"/><rect x="${x-50}" y="${y-60}" width="100" height="50" rx="3" fill="#1d5fa3"/>${[-26,26].map(d=>`<circle cx="${x+d}" cy="${y-38}" r="19" fill="#b9bfc2"/><circle cx="${x+d}" cy="${y-38}" r="15.5" fill="#2a2d30"/><circle cx="${x+d}" cy="${y-38}" r="10" fill="#3d4246"/><circle cx="${x+d}" cy="${y-38}" r="3.5" fill="#16181a"/>`).join('')}${['VCC','TRIG','ECHO','GND'].map((n,i)=>`<text font-size="4.3" fill="#e6f0fb" transform="translate(${q[i][0]+1.5} ${y-12}) rotate(-90)">${n}</text>`).join('')}`;
  const beine=h=>`<path d="${q.map(([a,b])=>`M${a} ${b}V${b-h}`).join('')}" stroke="#aab1b5" stroke-width="1.8"/>`,namen=(l,h,f,s=4.3)=>l.map((n,i)=>`<text font-size="${s}" fill="${f}" transform="translate(${q[i][0]+1.5} ${y-h}) rotate(-90)">${n}</text>`).join('');
  if(t.t==='rgb'){const f=t.hin?['#4a4543','#2b2725','#141211']:['#ffffff','#dcdcd6','#a3a39b'],hin=t.hin;
    return `<path d="${q.map(([a,b],i)=>`M${a} ${b}v-8L${x-6+i*4} ${y-15}V${y-22}`).join('')}" stroke="#aab1b5" stroke-width="1.7" fill="none"/>${ledKorpus(x,y,f,'a'+(hin?'hin':'rgb'))}${hin?'':`<g fill-opacity=".8"><circle cx="${x-4}" cy="${y-30}" r="1.9" fill="#d2483a"/><circle cx="${x}" cy="${y-30}" r="1.9" fill="#2f9a52"/><circle cx="${x+4}" cy="${y-30}" r="1.9" fill="#2f6fd6"/></g>`}<path d="M${x-6.5} ${y-36}a6.5 6.5 0 0 1 5-6" stroke="#fff" stroke-opacity=".8" stroke-width="1.8" fill="none" stroke-linecap="round"/>`+txt(q[0][0]-5,y-9,'R',5.5,'#b3372d','font-weight="700"')+txt(q[3][0]+5,y-9,'B',5.5,'#2f6fd6','font-weight="700"')}
  if(t.t==='ldr')return `<path d="M${q[0]}V${y-14}L${x-4} ${y-20}M${q[1]}V${y-14}L${x+4} ${y-20}" stroke="#aab1b5" stroke-width="1.8" fill="none"/><circle cx="${x}" cy="${y-24}" r="11.5" fill="#a8642a"/><circle cx="${x}" cy="${y-24}" r="10.2" fill="#e6b06a"/><path d="M${x-6.5} ${y-29.5}h11a2.2 2.2 0 0 1 0 3.7h-9.5a2.2 2.2 0 0 0 0 3.7h9.5a2.2 2.2 0 0 1 0 3.7h-11" fill="none" stroke="#7d3f16" stroke-width="1.7" stroke-linecap="round"/><path d="M${x-7.5} ${y-28}a8.5 8.5 0 0 1 5-4.6" stroke="#fff" stroke-opacity=".6" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
  if(t.t==='ntc')return `<path d="M${q[0]}V${y-13}L${x-2.5} ${y-23}M${q[1]}V${y-13}L${x+2.5} ${y-23}" stroke="#aab1b5" stroke-width="1.8" fill="none"/><path d="M${x} ${y-36}c5.4 0 8 3.8 8 7.6 0 4.6-3.4 8.4-8 8.4s-8-3.8-8-8.4c0-3.8 2.6-7.6 8-7.6z" fill="#23262b" stroke="#0e0f11" stroke-width=".8"/><path d="M${x-4.6} ${y-29}a5.4 5.4 0 0 1 3.4-4.3" stroke="#fff" stroke-opacity=".5" stroke-width="1.5" fill="none" stroke-linecap="round"/>`+txt(x+.6,y-25.4,'103',5,'#c9cdd2');
  if(t.t==='joystick')return `${beine(12)}<rect x="${x-34}" y="${y-78}" width="68" height="67" rx="4" fill="#1a1c1f"/><rect x="${x-34}" y="${y-78}" width="68" height="67" rx="4" fill="none" stroke="#3b3f45"/><g fill="#0b0b0c" stroke="#c9b46b" stroke-width="1.1"><circle cx="${x-28}" cy="${y-72}" r="2.6"/><circle cx="${x+28}" cy="${y-72}" r="2.6"/></g><circle cx="${x}" cy="${y-51}" r="23.5" fill="#2b2e33"/><circle cx="${x}" cy="${y-51}" r="20.5" fill="#101113"/><g class="knauf"><g class="kappe"><circle cx="${x}" cy="${y-51}" r="13.5" fill="#4a4f57"/><circle cx="${x}" cy="${y-51}" r="13.5" fill="none" stroke="#6b717a"/><circle cx="${x}" cy="${y-51}" r="8.5" fill="#383c43"/></g></g>${namen(['GND','+5V','VRx','VRy','SW'],12.5,'#e8e8e8')}`;
  if(t.t==='pir')return `${beine(12)}<rect x="${x-32}" y="${y-60}" width="64" height="49" rx="3" fill="#1c6b4a"/><g fill="#0d0d0d" stroke="#d9c98f" stroke-width="1.1"><circle cx="${x-27}" cy="${y-37}" r="2.4"/><circle cx="${x+27}" cy="${y-37}" r="2.4"/></g><rect x="${x-21}" y="${y-59}" width="42" height="38" rx="3" fill="#d5d5cf"/><circle cx="${x}" cy="${y-40}" r="18" fill="#f4f4ef" stroke="#bdbdb4" stroke-width=".9"/><g fill="none" stroke="#c6c6bd" stroke-width=".9"><circle cx="${x}" cy="${y-40}" r="6.5"/><circle cx="${x}" cy="${y-40}" r="12.5"/><path d="M${x} ${y-46.5}v-11.5M${x} ${y-33.5}v11.5M${x-6.5} ${y-40}h-11.5M${x+6.5} ${y-40}h11.5M${x-4.6} ${y-44.6}l-8.1-8.1M${x+4.6} ${y-44.6}l8.1-8.1M${x-4.6} ${y-35.4}l-8.1 8.1M${x+4.6} ${y-35.4}l8.1 8.1"/></g><path d="M${x-12} ${y-48}a14.5 14.5 0 0 1 8.5-6.5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>${namen(['VCC','OUT','GND'],11.8,'#e6f5ee',3.7)}`;
  if(t.t==='servo'){const f=['#6b4326','#d2483a','#f07a1f'];
    return `${q.map(([a],i)=>`<path d="M${a} ${y-16}C${a} ${y-24} ${x-22+i*3.4} ${y-18} ${x-22+i*3.4} ${y-31}" stroke="${f[i]}" stroke-width="3" fill="none"/>`).join('')}<rect x="${x-15}" y="${y-18}" width="30" height="21" rx="2" fill="#1b1c1f"/><path d="M${x-10} ${y-14}v9M${x} ${y-14}v9M${x+10} ${y-14}v9" stroke="#3b3e44" stroke-width="2.4" stroke-linecap="round"/><rect x="${x-39}" y="${y-51}" width="78" height="15" rx="2.5" fill="#1d4f9e"/><g fill="#0d1c36"><circle cx="${x-34.5}" cy="${y-43.5}" r="2"/><circle cx="${x+34.5}" cy="${y-43.5}" r="2"/></g><rect x="${x-29}" y="${y-58}" width="58" height="29" rx="3.5" fill="#2766c4"/><rect x="${x-29}" y="${y-58}" width="58" height="5" rx="2.5" fill="#4c8ae0"/><circle cx="${x}" cy="${y-43.5}" r="12.5" fill="#1d4f9e"/>${hornBild(x,y-43.5,'horn0')}`}
  return '';
}
/* Arm des Servos: zeigt in der Zeichnung nach oben (90 Grad). Auf dem Brett ist er ein eigenes Element, damit er sich flüssig dreht */
const hornBild=(x,y,k)=>`<g class="${k}"><path d="M${x-6.5} ${y}L${x-3.2} ${y-29}a3.2 3.2 0 0 1 6.4 0L${x+6.5} ${y}a6.5 6.5 0 0 1-13 0z" fill="#f4f4ef" stroke="#a9a9a1" stroke-width=".9"/><g fill="#8f8f87"><circle cx="${x}" cy="${y-27}" r="1.2"/><circle cx="${x}" cy="${y-21}" r="1.2"/><circle cx="${x}" cy="${y-15}" r="1.2"/></g><circle cx="${x}" cy="${y}" r="3" fill="#c9c9c1" stroke="#8f8f87" stroke-width=".9"/></g>`;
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
  if(t.t==='rgb')return [m-20,y1-49,40,53];
  if(t.t==='ldr'||t.t==='ntc')return [m-14,y1-38,28,42];
  if(t.t==='joystick')return [m-35,y1-79,70,83];
  if(t.t==='pir')return [m-33,y1-61,66,65];
  if(t.t==='servo')return [m-40,y1-78,80,82];
  return [x1-4,y1-4,x2-x1+8,y2-y1+8];
}

/* ---------- Die Bühne ---------- */
const NS='http://www.w3.org/2000/svg',ruhig=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const PUNKT=7.5,ABSTAND=12,TAKT=12/.018;                 // Strom-Punkte: Größe und Abstand in Einheiten, Zeit in ms bis zum Platz des nächsten Punkts
class Brett{
  constructor(host,{tipp}={}){
    this.host=host;this.tipp=tipp;this.teile=[];this.bild={};this.lichter={};this.blick='alles';
    const vb=`viewBox="${X0} ${Y0} ${BW} ${BH}" xmlns="${NS}"`;
    host.insertAdjacentHTML('afterbegin',`<div class="welt"><div class="holz"></div><svg class="fest" ${vb} aria-hidden="true">${festesBild()}</svg><svg class="stecks" ${vb} aria-hidden="true"><g class="marken"></g><g class="alle"></g></svg></div><div class="welt auf"><div class="oben"><i class="onled"></i><i class="lled"></i></div><div class="ziele"></div><div class="strom"></div></div><div class="lineal" aria-hidden="true"></div>`);
    this.welt=host.querySelector('.welt');this.welten=[...host.querySelectorAll('.welt')];this.alle=host.querySelector('.alle');this.marken=host.querySelector('.marken');this.oben=host.querySelector('.oben');this.zieleEl=host.querySelector('.ziele');this.strom=host.querySelector('.strom');this.wegEl=new Map();this.lin=host.querySelector('.lineal');this.R=1;
    const {on,l}=BILD[BOARD.id];this.setzPos(host.querySelector('.onled'),...on);this.setzPos(this.lled=host.querySelector('.lled'),...l);host.classList.toggle('esp',BOARD.id==='esp');
    this.ro=new ResizeObserver(()=>{if(this.k&&this.W===host.clientWidth&&this.H!==host.clientHeight){this.messen(true);this.kamera(this.blick,false,this.pitch)}else this.messen()});this.ro.observe(host);
    this.messen();this.gesten();
  }
  weg(){this.ro.disconnect();this.halt();clearTimeout(this.putz);for(const k of [...this.wegEl.keys()])this.wegLoeschen(k);this.tot=true}
  setzPos(el,x,y,d){el.style.cssText+=`;left:${(x-X0-d/2)/BW*100}%;top:${(y-Y0-d/2)/BH*100}%;width:${d/BW*100}%;height:${d/BH*100}%`}
  /* weich = die Bühne ist nur etwas höher oder niedriger geworden: Bild stehen lassen, die nächste Fahrt gleicht es aus */
  messen(weich){
    const W=this.host.clientWidth,H=this.host.clientHeight;if(!W||!H||W===this.W&&H===this.H)return;
    const alt=this.F,k=this.k&&this.jetzt();
    this.W=W;this.H=H;this.F=Math.min(W/BW,H/BH);
    if(weich&&k){const f=alt/this.F;this.halt();this.R*=f;this.k={s:k.s*f,tx:k.tx,ty:k.ty};this.setz(this.k);return}
    this.R=1;this.gross();this.kamera(this.blick,true,this.pitch);
  }
  /* Kamera: 'alles', 'schaltung' oder ein Kasten [x,y,b,h] in Einheiten. pitch = gewünschter Lochabstand in Pixeln (höchstens) */
  ansicht(ziel,pitch=46){
    let s=1,tx,ty;const F=this.F,k=ziel==='schaltung'?this.umfang():ziel;
    if(k!=='alles'){s=Math.max(1,Math.min(this.W/(k[2]*F),this.H/(k[3]*F),pitch/(10*F)));tx=this.W/2-(k[0]+k[2]/2-X0)*F*s;ty=this.H/2-(k[1]+k[3]/2-Y0)*F*s}
    const w=BW*F*s,h=BH*F*s;
    tx=w<=this.W+1||k==='alles'?(this.W-w)/2:Math.min(0,Math.max(this.W-w,tx));ty=h<=this.H+1||k==='alles'?(this.H-h)/2:Math.min(0,Math.max(this.H-h,ty));
    return {s,tx,ty};
  }
  kamera(ziel,sofort,pitch=46){this.blick=ziel;this.pitch=pitch;if(ziel!=='alles')this.stelle=[ziel,pitch];if(this.W)this.fahr([this.ansicht(ziel,pitch)],sofort)}
  /* Knopf mit der Lupe: ganzes Brett ↔ die Stelle, um die es gerade geht */
  get nah(){return this.k.s>1.15}
  zoomen(){
    if(this.nah)return this.kamera('alles');
    const [z,p]=this.stelle||['schaltung',46];if(this.ansicht(z,p).s>=1.3)return this.kamera(z,false,p);
    const k=z==='schaltung'?(this.teile.length?this.umfang():[60,UY+20,140,100]):z;this.kamera([k[0]+k[2]/2-1,k[1]+k[3]/2-1,2,2],false,19*this.F);
  }

  /* ---------- Kamerafahrten: ruhiger Anfang und ruhiges Ende, je weiter, desto länger ----------
     Damit das Bild auch unterwegs scharf ist, wird es gleich in der größten Stufe der Fahrt gezeichnet (R) und nur verkleinert gezeigt */
  gross(){for(const w of this.welten){w.style.width=BW*this.F*this.R+'px';w.style.height=BH*this.F*this.R+'px';w.style.setProperty('--rs',this.R)}}
  form({s,tx,ty}){return `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${(s/this.R).toFixed(5)})`}
  setz(k){for(const w of this.welten)w.style.transform=this.form(k)}
  jetzt(){if(!this.anim)return this.k;const m=new DOMMatrixReadOnly(getComputedStyle(this.welt).transform);return {s:m.a*this.R,tx:m.e,ty:m.f}}
  halt(){clearTimeout(this.ft);this.anim?.forEach(a=>a.cancel());this.anim=null}
  /* l = Stationen [{s,tx,ty,pause}], die letzte ist das Ziel */
  fahr(l,sofort,kurz){
    const ziel=l.at(-1),von=this.k&&this.jetzt(),gleich=(a,b)=>Math.abs(a.s-b.s)<.004&&Math.abs(a.tx-b.tx)<.7&&Math.abs(a.ty-b.ty)<.7;
    this.k=ziel;this.strom.style.setProperty('--pk',Math.max(1,7/(PUNKT*this.F*ziel.s)).toFixed(3));   // Strom-Punkte nie kleiner als 7 Pixel
    const r=Math.min(3.2,Math.max(...l.map(x=>x.s),von?.s||1));if(r>this.R*1.01||r<this.R*.4){this.R=r;this.gross()}
    if(sofort||!von||ruhig()||l.length===1&&gleich(von,ziel)){this.halt();this.setz(ziel);this.da();return}
    this.reist=true;this.host.classList.add('reise');for(const w of this.welten)w.classList.add('faehrt');this.beiKamera?.();
    const los=(a,i)=>{
      const b=l[i],z=Math.log(b.s/a.s),g=Math.sqrt(a.s*b.s)*this.F,m=k=>[(this.W/2-k.tx)/(this.F*k.s),(this.H/2-k.ty)/(this.F*k.s)],[p,q]=[m(a),m(b)],weit=Math.hypot(p[0]-q[0],p[1]-q[1])*g/Math.min(this.W,this.H);
      const ms=gleich(a,b)?0:kurz||Math.min(1300,Math.max(800,680+340*Math.hypot(weit,1.3*z)));
      const bilder=[...Array(37)].map((_,n)=>{const u=Math.pow(n/36,.86),e=u*u*u*(u*(6*u-15)+10),s=a.s*Math.exp(z*e),f=Math.abs(z)<.002?e:(s-a.s)/(b.s-a.s);return {transform:this.form({s,tx:a.tx+(b.tx-a.tx)*f,ty:a.ty+(b.ty-a.ty)*f})}});
      const alt=this.anim;this.anim=this.welten.map(w=>w.animate(bilder,{duration:Math.max(1,ms),fill:'forwards'}));alt?.forEach(x=>x.cancel());
      clearTimeout(this.ft);this.ft=setTimeout(()=>{if(i<l.length-1)los(b,i+1);else{this.setz(b);this.halt();this.da()}},ms+30+(b.pause||0));
    };
    this.setz(von);los(von,0);
  }
  da(){this.reist=false;this.host.classList.remove('reise');for(const w of this.welten)w.classList.remove('faehrt');this.lineal();this.beiKamera?.()}
  /* Fahrt abkürzen (Antippen unterwegs) */
  ankommen(){if(this.reist)this.fahr([this.k],false,260)}
  /* Sind die Buchstaben und Zahlen am Brett aus dem Bild, stehen sie als kleine Marken am Rand der Bühne */
  lineal(){
    const {s,tx,ty}=this.k,z=this.F*s,x=a=>(a-X0)*z+tx,y=a=>(a-Y0)*z+ty,{W,H}=this,links=!!this.host.querySelector('.oben-l');let h='';
    if(z*10>14){
      if(x(3)<0&&x(267)>W)for(const r in REIHE){const v=y(REIHE[r]);if(v>(links?58:24)&&v<H-10)h+=`<i class="${r==='+'?'p':r==='-'?'m':''}" style="transform:translate(4px,${(v-9).toFixed(1)}px)">${r==='-'?'−':r}</i>`}
      const sicht=a=>y(a)>4&&y(a)<H-4;if(y(156)>50&&y(0)<H-60&&!sicht(9)&&!sicht(125))for(let c=1;c<26;c++){const u=x(spX(c));if(u>(links?62:30)&&u<W-62&&(z*10>=21||c%5===0))h+=`<i style="transform:translate(${(u-9).toFixed(1)}px,4px)">${c}</i>`}
    }
    if(this.lk!==h){this.lk=h;this.lin.innerHTML=h}
  }
  umfang(){                                             // Kasten um die ganze Schaltung
    const l=this.teile.map(kasten);if(!l.length)return [0,0,270,156];
    const flach=this.W/this.H>1.2;                          // breites, flaches Bild: Pins am unteren Rand weglassen, sonst wird alles winzig
    for(const t of this.teile){const oben=t.p.filter(o=>!UNTEN[o]);if(flach&&oben.length<t.p.length&&t.t==='kabel')l[this.teile.indexOf(t)]=[platz(oben[0]||'a13')[0]-4,100,8,40]}
    for(const t of this.teile)for(const o of t.p)if(!aufBrett(o)&&!(flach&&UNTEN[o])){const [x,y]=platz(o);l.push([x-6,y-6,12,OBEN[o]?30:14])}
    const x=Math.min(...l.map(k=>k[0]))-6,y=Math.min(...l.map(k=>k[1]))-4;return [x,y,Math.max(...l.map(k=>k[0]+k[2]))+6-x,Math.max(...l.map(k=>k[1]+k[3]))+4-y];
  }
  /* An Löcher heranfahren, bis man sie gut treffen kann. Liegt die nächste Stelle woanders (oder ueber = true), geht es erst zurück
     zum ganzen Brett, dort leuchtet das Ziel kurz auf, und dann heran. So weiß man immer, wo man ist. Rückgabe: passen alle zusammen ins Bild? */
  hin(orte,ueber,pitch=32){
    const q=orte.map(platz),x1=Math.min(...q.map(a=>a[0])),x2=Math.max(...q.map(a=>a[0])),y1=Math.min(...q.map(a=>a[1])),y2=Math.max(...q.map(a=>a[1])),r=26;
    const passt=Math.min(this.W/(x2-x1+2*r),this.H/(y2-y1+2*r))>=2.3;
    if(orte.length>1&&!passt)return false;
    const k=[x1-r,y1-r,x2-x1+2*r,y2-y1+2*r],b=this.ansicht(k,pitch),a=this.k,weit=Math.hypot((b.tx-this.W/2)/b.s-(a.tx-this.W/2)/a.s,(b.ty-this.H/2)/b.s-(a.ty-this.H/2)/a.s)*Math.min(a.s,b.s)/Math.min(this.W,this.H);
    this.blick=k;this.pitch=pitch;this.stelle=[k,pitch];
    this.fahr(ueber||a.s>1.25&&weit>.5?[{...this.ansicht('alles'),pause:600},b]:[b]);return true;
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
    for(const t of teile)if(['led','rgb','summer','pir','servo'].includes(t.t)){
      const sig=t.p+(t.farbe||'');let l=this.lichter[t.id];
      if(l&&l.sig!==sig){l.remove();l=null}
      if(!l){
        l=this.lichter[t.id]=document.createElement('i');l.sig=sig;const [x,y]=mitteOben(t);
        if(t.t==='led'){const f=LEDF[t.farbe]||LEDF.rot;l.className='licht';l.style.setProperty('--c',f[5]);l.innerHTML=`<svg viewBox="${x-52} ${y-82} 104 104">${ledKorpus(x,y,['#fff6ea',f[3],f[4]],'n'+(t.farbe||'rot'))}</svg>`;this.setzPos(l,x,y-30,104)}
        else if(t.t==='rgb'){l.className='licht bunt';l.innerHTML=`<svg viewBox="${x-52} ${y-82} 104 104"><defs><radialGradient id="ledrgb" cx=".45" cy=".4"><stop offset="0" stop-color="#fff"/><stop offset=".5" style="stop-color:rgb(var(--h))"/><stop offset="1" style="stop-color:rgb(var(--c))"/></radialGradient></defs><path d="M${x-10.5} ${y-36}a10.5 10.5 0 0 1 21 0v13h-21z" fill="url(#ledrgb)"/><rect x="${x-12.5}" y="${y-24}" width="25" height="5" rx="1.5" style="fill:rgb(var(--c))"/></svg>`;this.setzPos(l,x,y-30,104)}
        else if(t.t==='servo'){l.className='horn';l.innerHTML=`<svg viewBox="${x-36} ${y-79.5} 72 72">${hornBild(x,y-43.5,'')}</svg>`;this.setzPos(l,x,y-43.5,72);if(neu.includes(t.id)&&!ruhig())l.animate([{opacity:0},{opacity:0,offset:.6},{opacity:1}],{duration:500+neu.indexOf(t.id)*pause,fill:'backwards'})}
        else{l.className='toene';l.innerHTML='<b></b><b></b><b></b>';this.setzPos(l,x,y-(t.t==='pir'?40:19),70)}
        this.oben.append(l);
      }
    }
  }
  drehe(id,wert){const t=this.teile.find(x=>x.id===id);if(!t)return;const g=this.bild[id]?.querySelector('.zeiger');if(g){const [x,y]=mitteOben(t);g.setAttribute('transform',`rotate(${(-135+wert*270).toFixed(1)} ${x} ${y-26})`)}}
  /* Joystick: x und y von 0 bis 1, k = gedrückt */
  knauf(id,{x,y,k}){this.bild[id]?.querySelector('.knauf')?.setAttribute('transform',`translate(${((x-.5)*17).toFixed(1)} ${((.5-y)*17).toFixed(1)})`);this.druck(id,k)}
  /* Servos: {id: Winkel}. Der echte braucht für 60 Grad gut eine Zehntelsekunde */
  servo(winkel){for(const id in winkel){const e=this.lichter[id],w=winkel[id];if(!e||e.w===w)continue;const d=Math.abs(w-(e.w??90));e.w=w;e.style.transitionDuration=d<8?'0s':Math.round(d*2)+'ms';e.style.transform=`rotate(${90-w}deg)`}}
  druck(id,an){this.bild[id]?.classList.toggle('gedrueckt',!!an)}
  /* Helligkeit aller LEDs, L-Lämpchen am Board, Summer */
  licht(led,l,summer={},an=true){
    for(const id in this.lichter){const e=this.lichter[id],v=led[id]?.hell||0;
      if(e.className==='horn')continue;if(led[id]?.rgb)this.farbe(e,led[id].rgb);
      if(e.className.startsWith('toene')){const s=!!(summer[id]||summer['#'+id]);if(e.an!==s){e.an=s;e.classList.toggle('an',s)}}
      else{const o=v<.02?0:Math.min(1,.22+v*.78).toFixed(2);if(e.o!==o){e.o=o;e.style.opacity=o}}}
    if(this.lled.o!==l){this.lled.o=l;this.lled.style.opacity=l}
    if(this.an!==an){this.an=an;this.host.querySelector('.onled').style.opacity=an?1:0}
  }
  /* Mischfarbe der RGB-LED aus drei Helligkeiten. Gemischt wird Licht: Rot und Grün ergibt Gelb */
  farbe(e,l){
    const m=Math.max(...l);if(m<.02)return;const f=[[255,30,20],[20,230,60],[30,70,255]],r=[0,1,2].map(k=>f.reduce((s,x,i)=>s+x[k]*l[i]/m,0)),g=Math.max(...r,255),c=r.map(x=>Math.round(x/g*255)),t=c.join(' ');
    if(e.f!==t){e.f=t;e.style.setProperty('--c',t);e.style.setProperty('--h',c.map(x=>Math.round(x+(255-x)*.45)).join(' '))}
  }
  /* Orange Hervorhebungen: Spalten/Schienen (als Streifen), Flächen am Board, Ziele zum Antippen */
  zeig({streifen=[],flaeche=[],pins=[],teile=[],ziele=[],linie,wahl}={}){
    let s='';
    for(const o of streifen){
      if('+-'.includes(o[0]))s+=`<rect x="10" y="${REIHE[o[0]]-4.2}" width="250" height="8.4" rx="4.2"/>`;
      else{const x=platz(o)[0],u=o[0]<='e';s+=`<rect x="${x-4.2}" y="${u?71.8:11.8}" width="8.4" height="48.4" rx="4.2"/>`}}
    for(const f of flaeche){const [x,y,b,h,r=Math.min(b,h)<24?1:3]=FLAECHEN[f];s+=`<rect class="fl${wahl?wahl.includes(f)?' an':' ruhig':''}" x="${x-r}" y="${y-r}" width="${b+2*r}" height="${h+2*r}" rx="${r>1?6:2.2}"/>`}
    for(const id of teile){const t=this.teile.find(x=>x.id===id);if(t?.t==='widerstand'){   // schräg wie der Widerstand selbst, sonst reicht der Rahmen bis zum Nachbarn
      const [p,q]=t.p.map(platz);s+=`<rect class="fl" x="-12" y="-6" width="24" height="12" rx="4" transform="translate(${(p[0]+q[0])/2} ${(p[1]+q[1])/2}) rotate(${Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI})"/>`}
      else if(t){let [x,y,b,h]=kasten(t);if(streifen.length)h-=12;   // Beine frei lassen, dort liegt schon der Streifen
      s+=`<rect class="fl" x="${x-2}" y="${y-2}" width="${b+4}" height="${h+4}" rx="6"/>`}}
    for(const o of pins){const [x,y]=platz(o);s+=`<g class="pin" transform="translate(${x} ${y}) rotate(${OBEN[o]?90:-90})"><rect x="6.3" y="-4.3" height="8.6" rx="4.3"/><text y="2.15" text-anchor="middle">${pinText(o)}</text></g>`}
    if(linie){s+=`<path class="linie" d="${kf(kurve(...linie))}"/>`}
    if(this.mk!==s){this.mk=s;this.marken.innerHTML=s;for(const g of this.marken.querySelectorAll('.pin')){const [r,n]=g.children,l=n.getComputedTextLength()+6.4;r.setAttribute('width',l);n.setAttribute('x',6.3+l/2)}}
    const z=ziele.join();if(this.zk!==z){this.zk=z;this.zieleEl.innerHTML='';for(const o of ziele){const e=document.createElement('i');e.className='ziel';this.setzPos(e,...platz(o),ziele.length>1?11:16);this.zieleEl.append(e)}}
  }
  /* Ein Bauteil auswählen (freies Basteln) */
  waehle(id){for(const k in this.bild)this.bild[k].classList.toggle('gewaehlt',k===id)}
  schuettel(o){const e=document.createElement('i');e.className='falsch';this.setzPos(e,...platz(o),14);this.zieleEl.append(e);setTimeout(()=>e.remove(),500)}
  rauch(id){const t=this.teile.find(x=>x.id===id);if(!t||ruhig())return;const [x,y]=mitteOben(t),e=document.createElement('i');e.className='rauch';e.innerHTML='<b></b><b></b><b></b><b></b>';this.setzPos(e,x,y-34,60);this.oben.append(e);setTimeout(()=>e.remove(),1900)}

  /* ---------- Antippen und (wenn herangezoomt) Verschieben ---------- */
  punkt(e){const r=this.welt.getBoundingClientRect();return [(e.clientX-r.left)/r.width*BW+X0,(e.clientY-r.top)/r.height*BH+Y0]}
  naechster(x,y,orte=ORTE,weit=9){let b=null,d=weit;for(const o of orte){const [a,c]=platz(o),k=Math.hypot(a-x,c-y);if(k<d){d=k;b=o}}return b}
  /* Wie naechster, aber die Beschriftung neben dem Pin zählt mit (oben steht sie darunter, unten darüber) */
  beiPin(x,y,orte,weit=14){let b=null,d=weit;for(const o of orte){const [a,c]=platz(o),[v,n]=OBEN[o]?[c,c+24]:[c-24,c],k=Math.hypot(a-x,Math.max(v-y,0,y-n));if(k<d){d=k;b=o}}return b}
  treffer(x,y){let b=null;for(const t of this.teile){if(t.t==='kabel'){for(let i=1;i<12;i++){const [a,c]=this.aufKurve(kurve(...t.p,t.bieg),i/12);if(Math.hypot(a-x,c-y)<7)b=t}}else{const k=kasten(t);if(t.t==='widerstand'){const [p,q]=t.p.map(platz),mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2;if(Math.hypot(mx-x,my-y)<12)b=t}else if(x>k[0]&&x<k[0]+k[2]&&y>k[1]&&y<k[1]+k[3]-2)b=t}}return b}
  gesten(){
    let p=null;const h=this.host;
    h.addEventListener('pointerdown',e=>{p={x:e.clientX,y:e.clientY,k:{...this.k},id:e.pointerId,zieht:false}});
    h.addEventListener('pointermove',e=>{
      if(!p||e.pointerId!==p.id||this.k.s<=1.02)return;const z=window.lupe?lupe(h):1,dx=(e.clientX-p.x)/z,dy=(e.clientY-p.y)/z;
      if(!p.zieht){if(Math.hypot(dx,dy)<8)return;p.zieht=true;this.halt();this.setz(this.k);this.da();p.k={...this.k};for(const w of this.welten)w.classList.add('faehrt')}
      const w=BW*this.F*p.k.s,hh=BH*this.F*p.k.s,tx=w<=this.W?this.k.tx:Math.min(0,Math.max(this.W-w,p.k.tx+dx)),ty=hh<=this.H?this.k.ty:Math.min(0,Math.max(this.H-hh,p.k.ty+dy));
      this.k={s:p.k.s,tx,ty};this.setz(this.k);this.lineal();
    });
    const los=()=>{if(p?.zieht){this.gezogen=Date.now();for(const w of this.welten)w.classList.remove('faehrt')}p=null};h.addEventListener('pointerup',los);h.addEventListener('pointercancel',los);
    h.addEventListener('click',e=>{if(e.target.closest('button')||Date.now()-(this.gezogen||0)<80)return;const [x,y]=this.punkt(e);this.tipp?.(x,y)});
  }

  /* ---------- Wandernde Strom-Punkte ----------
     Jeder Punkt ist ein eigenes kleines Element und läuft immer nur bis zum Platz des nächsten, dann beginnt er von vorne. Das sieht aus wie eine
     endlose Kette. So bewegt der Browser die Punkte allein, unser Programm muss nicht 60-mal pro Sekunde zeichnen (schont den Akku) */
  aufKurve([a,b,c,d],t){const m=1-t;return [0,1].map(i=>m*m*m*a[i]+3*m*m*t*b[i]+3*m*t*t*c[i]+t*t*t*d[i])}
  /* wege: [{schritte (von Strom.weg), hell}]. Gleicher Weg wie vorher → Punkte bleiben, höchstens die Helligkeit ändert sich */
  fluss(wege){
    const da=new Set();
    for(const {schritte,hell} of wege){
      const l=[];const dazu=(x,y)=>{const v=l.at(-1);if(!v||Math.hypot(v[0]-x,v[1]-y)>.5)l.push([x,y])};
      for(const s of schritte){
        const t=s.id&&this.teile.find(q=>q.id===s.id);
        if(t?.t==='kabel'){const k=kurve(...t.p,t.bieg),um=t.p[0]!==s.von;for(let i=0;i<=14;i++)dazu(...this.aufKurve(k,um?1-i/14:i/14))}
        else if(t?.t==='led'||t?.t==='summer'){const [x,y]=mitteOben(t),a=platz(s.von),b=platz(s.nach);dazu(...a);dazu(a[0],y-18);dazu(x,y-26);dazu(b[0],y-18);dazu(...b)}
        else if(t?.t==='rgb'){const [x,y]=mitteOben(t),a=platz(s.von),b=platz(s.nach);dazu(...a);dazu(x+(a[0]-x)*.4,y-15);dazu(x,y-28);dazu(x+(b[0]-x)*.4,y-15);dazu(...b)}
        else{dazu(...platz(s.von));dazu(...platz(s.nach))}
      }
      const k=l.map(p=>p.map(Math.round)).join();if(da.has(k))continue;da.add(k);
      let g=this.wegEl.get(k);if(!g)this.wegEl.set(k,g=this.kette(l));
      const o=Math.min(1,.35+hell*.65).toFixed(2);if(g.o!==o)g.style.opacity=g.o=o;
    }
    // Nicht mehr gebraucht: erst nur durchsichtig, beim Blinken kommt derselbe Weg gleich wieder (ausbauen würde jedes Mal ruckeln). Nach 3 s ganz weg
    for(const [k,g] of this.wegEl)if(!da.has(k)){if(this.wegEl.size>10)this.wegLoeschen(k);else if(g.o!=='0'){g.style.opacity=g.o='0';g.seit=performance.now();this.wegPutzen()}}
  }
  wegPutzen(){this.putz??=setTimeout(()=>{this.putz=null;for(const [k,g] of this.wegEl)if(g.o==='0'){if(performance.now()-g.seit>2900)this.wegLoeschen(k);else this.wegPutzen()}},3000)}
  wegLoeschen(k){const g=this.wegEl.get(k);g.laeufe.forEach(a=>a.cancel());g.remove();this.wegEl.delete(k)}
  /* Kette aus Punkten entlang des Linienzugs l. An jeder Ecke beginnt ein neuer Punkt, dazwischen sind sie gleichmäßig verteilt.
     So hat jede Bewegung nur Anfang und Ende. Mit Zwischenstationen fuhr das iPhone an den Ecken geradeaus weiter, neben das Kabel */
  kette(l){
    const g=document.createElement('div'),still=ruhig(),p=[l[0]];g.laeufe=[];
    const weit=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]),ecke=i=>{const [a,b,c]=[l[i-1],l[i],l[i+1]],w=Math.abs(Math.atan2(c[1]-b[1],c[0]-b[0])-Math.atan2(b[1]-a[1],b[0]-a[0]));return Math.min(w,2*Math.PI-w)>.35};
    for(let i=1,von=0;i<l.length;i++){
      if(i<l.length-1&&(!ecke(i)||weit(l[von],l[i])<4))continue;
      const m=[0];for(let j=von+1;j<=i;j++)m.push(m.at(-1)+weit(l[j-1],l[j]));
      const n=Math.max(1,Math.round(m.at(-1)/ABSTAND));
      for(let s=1;s<=n;s++){const q=m.at(-1)*s/n;let j=1;while(j<m.length-1&&m[j]<q)j++;const a=l[von+j-1],b=l[von+j],t=(q-m[j-1])/(m[j]-m[j-1]||1);p.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}
      von=i;
    }
    for(let i=0;i<p.length-1;i++){
      const e=document.createElement('i'),[x,y]=p[i],[u,v]=p[i+1];this.setzPos(e,x,y,PUNKT);g.append(e);if(still)continue;
      const a=e.animate([{transform:'translate(0,0)'},{transform:`translate(${((u-x)/PUNKT*100).toFixed(1)}%,${((v-y)/PUNKT*100).toFixed(1)}%)`}],{duration:TAKT,iterations:Infinity});a.startTime=0;g.laeufe.push(a);   // gleiche Uhr für alle: Neue Wege reihen sich nahtlos ein
    }
    this.strom.append(g);return g;
  }
}
