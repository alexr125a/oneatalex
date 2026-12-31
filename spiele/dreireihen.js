/* Drei Reihen beibringen: Übersicht, Lektionen, Übungsspiel, normales Spiel und eigene Decks.
   Regeln und Computer: dreireihen-regeln.js · Karten: dreireihen-karten.js · Bilder: karten/dreireihen/ · Aussehen: dreireihen.css (alles beginnt mit dr-) */
{
const D=store.dreireihen=Object.assign({done:{},help:true,level:'leicht',played:0,won:0,game:null},store.dreireihen);
// Dein Tisch: Volk, Volk des Gegners ('zufall' = jedes Mal ein anderes) und deine eigenen Decks
const T=D.tisch=Object.assign({volk:'kron',gegner:'zufall',decks:{}},D.tisch);
if(!Object.hasOwn(DR_VOLK,T.volk))T.volk='kron';
if(!Object.hasOwn(DR_VOLK,T.gegner))T.gegner='zufall';
if(!istObj(T.decks))T.decks={};
const X=DreiReihen, {R,art,einheit}=X;

/* ---------- Zeichen (einmal unsichtbar in der Seite, benutzt mit <use>) ---------- */
const ZEICHEN={
  n:'<path d="M4 20l3-3M5.500 15.500l3 3M8 16L19 5V3h-2L6 14Z"/>',                                    // Schwert
  f:'<path d="M6 3c9 1 14 6 15 15M6 3l15 15M4 20l9-9M4 20v-4M4 20h4"/>',                              // Bogen
  b:'<path d="M3 19h18M6 19l5-9M15 19l-4-9M11 10L19 4M17 3a2.500 2.500 0 1 0 4 3"/>',                 // Katapult
  nf:'<path d="M4 9h14l-4-4M20 15H6l4 4"/>',                                                          // wendig
  spion:'<path d="M2 12c5-7.500 15-7.500 20 0-5 7.500-15 7.500-20 0Z"/><circle cx="12" cy="12" r="3"/>',
  heiler:'<path d="M12 5v14M5 12h14"/>',
  bund:'<path d="M9 4l5 2v5c0 4-2.500 6-5 7-2.500-1-5-3-5-7V6Z"/><path d="M15.500 6.500L20 8v4.500c0 3.500-2 5.500-4.500 6.500"/>',
  ruf:'<path d="M12 3v7M12 10l-7 9M12 10l7 9M12 10v9M9 6l3-3 3 3"/>',
  mut:'<path d="M5 13l7-7 7 7M5 20l7-7 7 7"/>',
  horn:'<path d="M3 9c2 7 10 9 18 4V4c-3 4-7 5-11 5-3 0-5-1-7-3ZM8 14v4M14 15v3"/>',
  brand:'<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3.500 2-4.500.5 1.500 1.500 2 2 2C9.500 8 10 5 12 3Z"/>',
  'wetter-n':'<path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500L12 7l2.500-2.500M9.500 19.500L12 17l2.500 2.500"/>',
  'wetter-f':'<path d="M3 8c3-2 5 2 9 0s6 2 9 0M3 13c3-2 5 2 9 0s6 2 9 0M3 18c3-2 5 2 9 0s6 2 9 0"/>',
  'wetter-b':'<path d="M6 12a4 4 0 0 1 .5-8 5 5 0 0 1 9.500 1 3.500 3.500 0 0 1 1 7ZM8 15l-1.500 5M12.500 15L11 20M17 15l-1.500 5"/>',
  klar:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  puppe:'<circle cx="12" cy="6.500" r="3.500"/><path d="M12 10v11M5 13h14M9 21l3-6 3 6"/>',
  wandel:'<circle cx="5.500" cy="11" r="1.500"/><circle cx="9.500" cy="6" r="1.500"/><circle cx="14.500" cy="6" r="1.500"/><circle cx="18.500" cy="11" r="1.500"/><path d="M12 11.500c-3 0-5.500 3-5.500 5.500 0 3 3 2.500 5.500 2.500s5.500.5 5.500-2.500c0-2.500-2.500-5.500-5.500-5.500Z"/>',
  raecher:'<path d="M12 3c4 0 7 6 7 11a7 7 0 0 1-14 0c0-5 3-11 7-11Z"/><path d="M5.500 12l3.500-2 2 3.500 3-4 2 3 2.500-1.500"/>',
  mond:'<path d="M19 15A8.500 8.500 0 1 1 10 4a7 7 0 0 0 9 11Z"/>',
  hand:'<rect x="4" y="6" width="9" height="13" rx="1.500" transform="rotate(-10 8 12)"/><path d="M12 5l7 1.500a1.500 1.500 0 0 1 1.200 1.800L18 18"/>'};
document.body.insertAdjacentHTML('afterbegin',`<svg width="0" height="0" style="position:absolute" aria-hidden="true">${Object.entries(ZEICHEN).map(([k,p])=>`<symbol id="dr-${k}" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round">${p}</g></symbol>`).join('')}</svg>`);
const zei=k=>`<svg class="dr-i" aria-hidden="true"><use href="#dr-${k}"/></svg>`;
const wort=(k,t)=>`<b class="dr-w">${zei(k)}${t||DR_KRAFT[k]?.[0]||DR_REIHE[k]}</b>`;                       // Zeichen + Wort im Text

/* ---------- Karten ---------- */
const bild=a=>`karten/dreireihen/${a}.png`;
// Bilder einer Partie vorab laden und auspacken, damit beim ersten Ausspielen nichts stockt
const geladen=new Map();
async function vorladen(l){
  for(const a of new Set(l)){if(geladen.has(a))continue;const i=new Image();geladen.set(a,i);i.src=bild(a);try{await i.decode()}catch(e){geladen.delete(a)}}
}
const von=c=>DR_ART[c.split('.')[0]];                                                    // geht mit einer Karte und mit einer Art
// c = Karte („kron-ritter.03“) oder nur ihre Art. wert = Stärke im Moment
function kart(c,{wert,btn,cls=''}={}){
  const x=von(c), tag=btn?'button':'span', w=wert??x.s;
  return `<${tag}${btn?' type="button"':' role="img"'} data-id="${c}" data-karte="${c}" class="pc dr-k dr-v-${x.v} ${x.held?'dr-held':''} ${x.sonder?'dr-x':''} ${cls}" aria-label="${x.n}${x.sonder?'':`, Stärke ${w}`}">
    <img src="${bild(x.art)}" alt="" draggable="false" decoding="sync">${x.sonder?'':`<b class="dr-z ${w>x.s?'dr-mehr':w<x.s?'dr-wen':''}">${w}</b><i class="dr-l">${zei(x.r)}</i>`}${x.k||x.sonder?`<i class="dr-re">${zei(x.k||x.sonder)}</i>`:''}</${tag}>`;
}
// Was kann die Karte? (kurz, für Sprechblase und Fenster)
function kannTxt(x){
  if(x.sonder)return x.txt;
  const l=[];
  if(x.held)l.push(DR_KRAFT.held[1]);
  if(x.r.length>1)l.push(`<b>Wendig:</b> ${DR_KRAFT.wendig[1]}`);
  if(x.k)l.push(`<b>${DR_KRAFT[x.k][0]}:</b> ${DR_KRAFT[x.k][1]}`);
  return l.join(' ')||'Keine besondere Fähigkeit, einfach nur stark.';
}
const wo=x=>x.r.length>1?'Nahkampf oder Fernkampf':DR_REIHE[x.r];
const artTxt=x=>x.sonder?'Sonderkarte':`${x.held?'Held, ':''}Stärke ${x.s}, ${wo(x)}`;
const chefName=(v,c)=>DR_VOLK[v].chefs[c][0], chefBild=(v,c)=>bild(`${v}-chef-${c}`);
function info(c){
  const x=von(c);
  openDlg(`<div class="dr-gross">${kart(x.art)}<div><h2>${x.n}</h2><p class="dr-art">${artTxt(x)}${x.v in DR_VOLK?`, ${DR_VOLK[x.v].name}`:''}</p></div></div><p>${kannTxt(x)}</p>${x.sonder?'':`<p class="hint">„${x.txt}“</p>`}<button type="button" class="btn ghost wide" data-close>Schließen</button>`);
}
// Fenster zum Auswählen einer Karte
function waehlen(titel,text,l,fn){
  openDlg(`<div class="sheet-head"><h2>${titel}</h2><button type="button" class="btn ghost" data-close>Zurück</button></div><p>${text}</p><div class="dr-gitter">${l.map(c=>kart(c,{btn:1})).join('')}</div>`);
  $('dlg').querySelectorAll('[data-karte]').forEach(b=>b.onclick=()=>{closeDlg();fn(b.dataset.karte)});
}

/* ---------- Das Feld ----------
   o.ziele = Reihen, in die man gerade legen darf („0n“ = meine Nahkampf-Reihe) · o.plus = Punkte, die es dort bringt · o.puppe = Karten, die die Strohpuppe holen darf */
const WETTER={n:'frost',f:'nebel',b:'regen'};
function zeile(g,p,r,o={}){
  const l=g.feld[p][r], w=X.werte(g,p,r), s=w.reduce((a,b)=>a+b,0), key=p+r, ziel=o.ziele?.includes(key), pl=o.plus?.[key];
  return `<div class="dr-reihe dr-p${p} ${g.wetter[r]?'dr-w-'+WETTER[r]:''} ${ziel?'dr-ziel':''}" data-reihe="${key}" ${ziel?'role="button" tabindex="0"':''} aria-label="${DR_REIHE[r]} ${p?'des Gegners':'bei dir'}: ${s}">
    <span class="dr-sum">${zei(r)}<b>${s}</b></span><span class="dr-hp ${g.horn[p][r]?'an':''} ${X.istMond(g.horn[p][r])?'dr-mond':''}">${zei(X.istMond(g.horn[p][r])?'mond':'horn')}</span>
    <div class="dr-karten" style="--k:${l.length}">${l.map((c,i)=>kart(c,{btn:1,wert:einheit(c)?w[i]:undefined,cls:o.puppe?.includes(c)?'dr-hol':''})).join('')}</div><span class="dr-wetter" aria-hidden="true"></span>${pl!=null?`<em class="dr-plus">${pl>=0?'+':'−'}${Math.abs(pl)}</em>`:''}</div>`;
}
const feld=(g,o={},er=['b','f','n'],ich=['n','f','b'])=>`<div class="dr-feld ${o.alle?'dr-alle':''}"><div class="dr-platte" aria-hidden="true">${er.map(()=>'<i></i>').join('')}${er.length&&ich.length?'<b></b>':''}${ich.map(()=>'<i class="dr-ich"></i>').join('')}</div><div class="dr-reihen">${er.map(r=>zeile(g,1,r,o)).join('')}${er.length&&ich.length?'<div class="dr-front" aria-hidden="true"></div>':''}${ich.map(r=>zeile(g,0,r,o)).join('')}</div></div>`;

/* ---------- Kleines Feld für die Lektionen ----------
   s.tafel = {er:{n:[Arten]}, ich:{…}, wetter:'n', horn:'0n', volk:['kron','kron']}; gezeigt werden nur die Reihen, die vorkommen */
function brett(t){
  let i=0;const z=(p,o={})=>Object.fromEntries(R.map(r=>[r,(o[r]||[]).map(a=>`${a}.${p}${i++}`)]));
  const v=t.volk||['kron','nacht'], g={v,chef:v.map(x=>Object.keys(DR_VOLK[x].chefs)[0]),chefWeg:[0,0],feld:[z(0,t.ich),z(1,t.er)],horn:[{n:0,f:0,b:0},{n:0,f:0,b:0}],wetter:{n:0,f:0,b:0},grab:[(t.grab||[]).map(a=>`${a}.0${i++}`),[]],
    hand:[(t.hand||[]).map(a=>`${a}.0${i++}`),['nacht-wolf.199']],deck:[(t.deck||[]).map(a=>`${a}.0${i++}`),[]],leben:[2,2],runde:1,erg:[],passt:[0,1],tausch:[0,0],dran:0,anf:0,phase:'zug',sieger:null};
  if(t.wetter)g.wetter[t.wetter]=1;
  if(t.horn)g.horn[t.horn[0]][t.horn[1]]=1;
  return g;
}
const reihenVon=(o,alle)=>alle.filter(r=>o&&o[r]);
const klein=(t,o)=>`<div class="dr-tafel">${feld(t.g||brett(t),o,reihenVon(t.er,['b','f','n']),reihenVon(t.ich,['n','f','b']))}</div>`;

/* ---------- Lektionen (Aufbau der Schritte: siehe lernen.js) ----------
   Eigene Arten: wahl = Karte(n) antippen (karten, ok) · reihe = eine Reihe antippen (tafel, ok) · mini = echter Zug mit den Karten in tafel.hand (ok = richtige Art) */
const LESSONS=[
 {id:'ziel',name:'Worum geht’s?',sub:'Drei Reihen und viele Punkte',steps:[
  {info:1,title:'Zwei Heere, ein Feld',text:'Du und dein Gegner legt abwechselnd <b>eine Karte</b> aufs Feld. Jede Einheit hat eine <b>Stärke</b>, das ist die Zahl oben links. Wer am Ende der Runde mehr Punkte hat, gewinnt sie.',karten:['kron-ritter','berg-adler','see-leuchtturm']},
  {info:1,title:'Drei Reihen',text:`Jede Einheit gehört in eine bestimmte Reihe: ${wort('n')} vorne, ${wort('f')} dahinter, ${wort('b')} ganz hinten. Das Zeichen unten links auf der Karte zeigt dir, welche.`,tafel:{ich:{n:['kron-ritter'],f:['kron-zauberer'],b:['kron-turm']}}},
  {reihe:1,q:`Du hast den Steinadler auf der Hand. In welche Reihe gehört er?`,karten:['berg-adler'],tafel:{ich:{n:['kron-ritter'],f:[],b:['kron-turm']}},ok:'0f',good:'Genau, der Bogen steht für den Fernkampf.',bad:'Schau auf das Zeichen unten links auf dem Adler. Das ist ein Bogen.'},
  {choice:1,q:'Deine Reihen liegen unten. Wer führt hier?',tafel:{er:{n:['nacht-werwolf','nacht-braut']},ich:{n:['kron-ritter'],f:['kron-zauberer']}},neben:1,opts:['Ich','Gegner','Keiner'],ok:0,good:'Du hast 6 + 6 = 12, der Gegner 6 + 4 = 10. Es zählen immer alle Reihen zusammen.',bad:'Zähl alle deine Reihen zusammen und vergleich. Die Summe steht links in jeder Reihe.'}]},
 {id:'runden',name:'Drei Runden',sub:'Und das wichtigste Wort: Passen',steps:[
  {info:1,title:'Zwei Siege genügen',text:'Eine Partie hat höchstens <b>drei Runden</b>. Wer zwei davon gewinnt, gewinnt die Partie. Nach jeder Runde wird das Feld leer geräumt, alle Einheiten wandern auf den <b>Friedhof</b>.',karten:['kron-schildwache','nacht-strigoi']},
  {info:1,title:'Passen',text:'Statt eine Karte zu legen, darfst du <b>passen</b>. Dann legst du in dieser Runde nichts mehr. Der andere darf weiterlegen, bis er auch passt. Erst dann wird gezählt.'},
  {choice:1,q:'Dein Gegner hat gepasst. Du führst mit 20 zu 15. Was machst du?',opts:['Auch passen','Noch schnell eine starke Karte legen'],ok:0,good:'Genau. Du hast schon gewonnen, jede weitere Karte wäre verschenkt.',bad:'Er kann nichts mehr legen, und du führst. Spar dir die Karte für die nächste Runde.'},
  {choice:1,q:'Dein Gegner hat gepasst und führt mit 18 zu 15. Welche Karte legst du?',karten:['kron-schildwache','kron-adelind'],opts:['Schildwache (4)','Prinzessin Adelind (10)'],ok:0,good:'Richtig, 19 zu 18 reicht völlig. Die Prinzessin hebst du dir auf.',bad:'Das reicht zwar, ist aber viel zu teuer. Gewinnen musst du nur mit einem Punkt Vorsprung.'}]},
 {id:'hand',name:'Zehn Karten',sub:'Mehr gibt es normalerweise nicht',steps:[
  {info:1,title:'Geh sparsam damit um',text:'Du bekommst am Anfang <b>10 Handkarten für die ganze Partie</b>. Danach wird nicht mehr nachgezogen. Wer in Runde eins alles ausgibt, steht in Runde zwei ohne Karten da.'},
  {info:1,title:'Zwei darfst du tauschen',text:'Bevor es losgeht, darfst du <b>bis zu zwei Karten</b> in den Stapel zurücklegen und bekommst dafür neue. Trenn dich von dem, was dir wenig bringt.'},
  {wahl:1,q:'Welche Karte würdest du tauschen?',karten:['kron-adelind','kron-katapult','kron-landwehr','kron-narr'],ok:['kron-landwehr'],good:'Eine einzelne Landwehr bringt nur 1 Punkt. Weg damit!',bad:'Die ist viel wert, behalt sie lieber. Welche bringt am wenigsten?'},
  {choice:1,q:'Runde eins ist vorbei. Du hast noch 7 Karten, dein Gegner nur noch 3. Wie stehen deine Chancen?',opts:['Sehr gut, auch wenn ich Runde eins verloren habe','Schlecht, ich habe zu wenig gelegt'],ok:0,good:'So ist es. Vier Karten mehr sind ein riesiger Vorteil für die nächsten zwei Runden.',bad:'Karten auf der Hand sind Punkte für später. Vier mehr als der Gegner sind ein großer Vorteil.'}]},
 {id:'wetter',name:'Wetter',sub:'Frost, Nebel und Regen',steps:[
  {info:1,title:'Schlechtes Wetter trifft alle',text:`Wetterkarten drücken jede Einheit einer Reihe auf <b>Stärke 1</b>, und zwar <b>auf beiden Seiten</b>. ${wort('wetter-n','Frost')} trifft den Nahkampf, ${wort('wetter-f','Nebel')} den Fernkampf, ${wort('wetter-b','Regen')} die Belagerung.`,karten:['x-frost','x-nebel','x-regen']},
  {choice:1,q:'Frost liegt über dem Nahkampf. Wie viele Punkte hat deine Reihe noch?',tafel:{ich:{n:['kron-ritter','kron-ritter','kron-schildwache']},wetter:'n'},verdeckt:1,opts:['16','3','0'],ok:1,good:'Drei Einheiten mit je Stärke 1, macht 3.',bad:'Jede Einheit zählt nur noch 1. Wie viele liegen dort?'},
  {mini:1,q:'Der Gegner hat viel Nahkampf. Was trifft ihn am härtesten?',tafel:{er:{n:['nacht-werwolf','nacht-werwolf','nacht-strigoi']},ich:{n:[],f:['kron-zauberer']},hand:['x-frost','x-nebel','kron-ritter']},ok:'x-frost',good:'Aus 16 Punkten werden 3. Dich trifft der Frost nicht, weil dein Nahkampf leer ist.',bad:{'x-nebel':'Nebel trifft den Fernkampf. Da stehst nur du selbst!','kron-ritter':'Der Ritter bringt 6 Punkte. Es gibt etwas viel Besseres.'}},
  {info:1,title:'Zwei Auswege',text:`${wort('klar','Klarer Himmel')} vertreibt alles Wetter. Und <b>Helden</b>, das sind die Karten mit dem goldenen Rand, sind gegen Wetter immun.`,karten:['x-sonne','kron-adelind']}]},
 {id:'horn',name:'Horn und Mut',sub:'Reihen stärker machen',steps:[
  {info:1,title:'Das Schlachthorn verdoppelt',text:`Ein ${wort('horn','Schlachthorn')} verdoppelt alle Einheiten <b>einer deiner Reihen</b>, außer Helden. Pro Reihe geht nur eines.`,karten:['x-horn'],tafel:{ich:{f:['kron-zauberer','kron-armbrust']},horn:'0f'}},
  {reihe:1,q:'Du hast ein Schlachthorn. Wo bringt es am meisten?',karten:['x-horn'],tafel:{ich:{n:['kron-adelind'],f:['kron-zauberer','kron-kundschafter'],b:['kron-turm']}},ok:'0f',good:'10 Punkte werden zu 20. Bei Helden wie der Prinzessin wirkt es nicht.',bad:'Schau, wo die meisten Punkte liegen, die nicht von Helden kommen.'},
  {info:1,title:'Mut steckt an',text:`Eine Einheit mit ${wort('mut')} gibt <b>allen anderen</b> in ihrer Reihe 1 Punkt dazu. Je voller die Reihe, desto besser.`,tafel:{ich:{b:['kron-turm','kron-turm','kron-zeugmeister']}}},
  {choice:1,q:'Wie viel bringt der Zeugmeister (Stärke 1, Mut) in dieser Reihe insgesamt?',karten:['kron-zeugmeister'],tafel:{ich:{b:['kron-turm','kron-turm','kron-turm']}},neben:1,opts:['1 Punkt','3 Punkte','4 Punkte'],ok:2,good:'1 für ihn selbst und je 1 für die drei Türme.',bad:'Er zählt selbst 1, und jeder der drei Türme bekommt auch 1 dazu.'}]},
 {id:'bund',name:'Gefährten und Ruf',sub:'Gemeinsam stärker',steps:[
  {info:1,title:'Gefährten',text:`Liegen gleiche Karten mit ${wort('bund')} in einer Reihe, werden sie <b>mal so stark, wie es sind</b>: zu zweit doppelt, zu dritt dreifach.`,tafel:{ich:{n:['kron-schildwache','kron-schildwache']}}},
  {choice:1,q:'Eine Schildwache hat Stärke 4. Wie viel sind drei davon wert?',tafel:{ich:{n:['kron-schildwache','kron-schildwache','kron-schildwache']}},verdeckt:1,neben:1,opts:['12','24','36'],ok:2,good:'Jede zählt 4 × 3 = 12, zusammen 36. Das ist mehr als drei Helden!',bad:'Zu dritt zählt jede dreifach, also 12. Und davon gibt es drei.'},
  {info:1,title:'Ruf',text:`Spielst du eine Einheit mit ${wort('ruf')}, kommen <b>alle gleichen Karten</b> aus Hand und Stapel sofort dazu. Eine Karte gelegt, drei Einheiten auf dem Feld.`,karten:['nacht-wolf','nacht-wolf','nacht-wolf']},
  {mini:1,q:'Der Gegner führt mit 14 und hat gepasst. Womit gewinnst du mit nur einer Karte?',tafel:{volk:['nacht','kron'],er:{n:['kron-adelind','kron-schildwache']},ich:{n:['nacht-braut']},hand:['nacht-wolf','nacht-werwolf','nacht-graf'],deck:['nacht-wolf','nacht-wolf']},ok:'nacht-wolf',good:'Die zwei anderen Wölfe kommen aus dem Stapel dazu: 4 + 12 = 16 Punkte.',bad:{'nacht-werwolf':'4 + 6 = 10, das reicht nicht.','nacht-graf':'4 + 10 = 14, das ist nur Gleichstand. Es geht besser.'}}]},
 {id:'spion',name:'Spion und Heiler',sub:'Karten sind Macht',steps:[
  {info:1,title:'Der Spion',text:`Einen ${wort('spion')} legst du <b>auf die Seite des Gegners</b>. Er bekommt die Punkte, du ziehst dafür <b>zwei Karten</b>. Das lohnt sich fast immer!`,karten:['kron-narr','see-klabauter']},
  {choice:1,q:'Wann ist ein Spion am besten?',opts:['Früh, wenn noch viel Zeit ist','Als allerletzte Karte in Runde drei'],ok:0,good:'Je früher, desto mehr hast du von den zwei neuen Karten.',bad:'Am Ende schenkst du dem Gegner nur Punkte und kannst die neuen Karten nicht mehr nutzen.'},
  {info:1,title:'Der Heiler',text:`Ein ${wort('heiler')} holt sofort eine Einheit von <b>deinem Friedhof</b> zurück aufs Feld, samt ihrer Fähigkeit. In Runde eins ist der Friedhof meist leer, also heb ihn dir auf.`,karten:['kron-feldscherin','berg-kraeuterfrau']},
  {wahl:1,q:'Dein Heiler darf eine davon zurückholen. Du liegst nur knapp hinten, und die Runde ist noch lang. Welche bringt dir am meisten?',karten:['kron-ritter','kron-narr','kron-landwehr'],ok:['kron-narr'],good:'Der Hofnarr ist ein Spion: Du legst ihn wieder zum Gegner und ziehst noch einmal zwei Karten. Ein Klassiker!',bad:'Das geht, aber es gibt eine, die dir sogar neue Handkarten bringt.'}]},
 {id:'brand',name:'Helden, Brand und Puppe',sub:'Die besonderen Karten',steps:[
  {info:1,title:'Helden',text:'Karten mit <b>goldenem Rand</b> sind Helden. Auf sie wirkt nichts: kein Wetter, kein Brand, aber auch kein Horn und kein Heiler. Verlässlich, aber nicht zu verstärken.',karten:['kron-adelind','nacht-graf','berg-berggeist']},
  {info:1,title:'Feuersbrunst',text:`Sie verbrennt die <b>stärkste Einheit auf dem ganzen Feld</b>. Sind mehrere gleich stark, brennen alle, auch deine eigenen! Junger Drache und Krampus können das auch, aber nur im Nahkampf des Gegners und nur ab 10 Punkten.`,karten:['x-brand','frei-jungdrache']},
  {mini:1,q:'Beim Gegner stehen zwei Katapulte als Gefährten. Was tust du?',tafel:{volk:['berg','kron'],er:{b:['kron-katapult','kron-katapult']},ich:{f:['berg-adler']},hand:['x-brand','berg-moosmann','berg-adler']},ok:'x-brand',good:'Beide zählten je 16 und sind weg: 32 Punkte mit einer Karte!',bad:{'berg-moosmann':'6 Punkte gegen 32? Da braucht es etwas Heißeres.','berg-adler':'6 Punkte gegen 32? Da braucht es etwas Heißeres.'}},
  {info:1,title:'Strohpuppe',text:`Leg die ${wort('puppe','Strohpuppe')} auf eine deiner Einheiten, dann kommt die Einheit <b>zurück auf deine Hand</b>. Besonders schlau: einen <b>Spion</b> holen, den dir der Gegner geschickt hat, und selbst ausspielen.`,karten:['x-puppe']},
  {info:1,title:'Verwandlung und Rächer',text:`<b>Mondtang</b> macht Seebären in seiner Reihe zu echten Bären, aus Stärke 4 wird 14. Das ${wort('raecher','Drachenei')} ist 0 wert. Verlässt es das Feld, kommt dafür die <b>Drachenmutter</b>.`,karten:['see-mondtang','see-seebaer','see-wildbaer']}]},
 {id:'volk',name:'Völker und Anführer',sub:'Jedes spielt sich anders',steps:[
  ...[['kron','nacht'],['berg','see'],['uhr']].map(l=>({info:1,title:l.map(v=>DR_VOLK[v].name).join(' und '),text:l.map(v=>`<b>${DR_VOLK[v].name}:</b> ${DR_VOLK[v].kraft}`).join('<br><br>'),backs:l})),
  {info:1,title:'Dein Anführer',text:'Jedes Deck hat einen Anführer. Seine Fähigkeit darfst du <b>einmal pro Partie</b> einsetzen, statt eine Karte zu legen. Ein paar wenige wirken von selbst, die ganze Partie lang.',chefs:1},
  {choice:1,q:'Du spielst das Bergvolk und darfst bestimmen, wer anfängt. Was ist meistens besser?',opts:['Der Gegner fängt an','Ich fange an'],ok:0,good:'Wer als Zweiter spielt, sieht erst, was der andere macht, und kann darauf antworten.',bad:'Dann muss der Gegner nur noch auf dich antworten. Lass lieber ihn zuerst zeigen, was er hat.'}]},
 {id:'taktik',name:'Wann passen?',sub:'Die eigentliche Kunst',steps:[
  {info:1,title:'Eine Runde darfst du verlieren',text:'Du brauchst nur zwei von drei. Wer eine Runde <b>absichtlich hergibt</b> und dabei Karten spart, gewinnt oft die beiden anderen.'},
  {choice:1,q:'Runde eins: Du liegst 12 zu 38 hinten und hast noch 8 Karten, der Gegner nur noch 5. Und jetzt?',opts:['Passen und die Karten sparen','Alles legen, um noch aufzuholen'],ok:0,good:'Genau. Er hat seine besten Karten verbraucht, du gehst mit drei Karten mehr in Runde zwei.',bad:'Um 26 Punkte aufzuholen, brauchst du drei oder vier Karten. Die fehlen dir dann später.'},
  {choice:1,q:'Runde eins: Du führst mit 30 zu 14, beide haben noch 6 Karten. Und jetzt?',opts:['Passen','Weiter draufhauen'],ok:0,good:'Gut! Er muss jetzt zwei oder drei Karten ausgeben, um dich noch zu schlagen. Oder er schenkt dir die Runde.',bad:'Mehr Vorsprung bringt nichts. Pass, dann muss er Karten ausgeben, um dich noch einzuholen.'},
  {choice:1,q:'Du hast Runde eins verloren. Was gilt in Runde zwei?',opts:['Ich muss sie gewinnen, koste es, was es wolle','Ich kann ruhig noch eine hergeben'],ok:0,good:'Ja. Verlierst du auch die zweite, ist die Partie vorbei. Hier wird nicht mehr gespart.',bad:'Zwei verlorene Runden sind das Ende. Diese hier musst du holen.'}]},
 {id:'heer',name:'Dein Deck',sub:'Das eigene Heer',steps:[
  {info:1,title:'Es liegt schon eins bereit',text:'Für jedes Volk gibt es ein <b>fertiges Deck</b>. Du kannst also sofort losspielen. Später baust du dir unter „Volk und Deck“ dein eigenes.',backs:1},
  {info:1,title:'Die Regeln dafür',text:`Mindestens <b>${X.MIN} Einheiten</b> und höchstens <b>${X.MAX_X} Sonderkarten</b>. Erlaubt sind Karten deines Volks und freie Einheiten wie der Spielmann.`,karten:['frei-spielmann','frei-sternleserin','x-horn']},
  {choice:1,q:'Ist ein Deck mit 35 Einheiten besser als eins mit 22?',opts:['Nein, dann ziehe ich meine besten Karten seltener','Ja, mehr Karten sind immer besser'],ok:0,good:'Klein und stark schlägt groß und bunt. Und Gefährten finden sich im kleinen Deck viel leichter.',bad:'Du ziehst nur 10 Karten. Je größer der Stapel, desto seltener sind die guten dabei.'}]},
];
// Was über oder unter dem Text eines Schritts zu sehen ist
function view(s){
  return (s.karten&&!s.wahl?`<div class="l-row dr-zeig">${s.karten.map(c=>kart(c)).join('')}</div>`:'')+(s.backs?`<div class="l-row dr-zeig">${(s.backs===1?Object.keys(DR_VOLK):s.backs).map(v=>ruecken(v)).join('')}</div>`:'')
    +(s.chefs?`<div class="l-row dr-zeig dr-chefs">${Object.entries(DR_VOLK).map(([v,x])=>{const c=Object.keys(x.chefs)[0];return `<span class="pc dr-k dr-held"><img src="${chefBild(v,c)}" alt="${x.chefs[c][0]}"></span>`}).join('')}</div>`:'')
    +(s.tafel&&!s.mini?`<div class="${s.verdeckt?'dr-geheim':''}">${klein(s.tafel,{ziele:s.reihe?['0n','0f','0b']:[]})}</div>`:'');
}
const ruecken=(v,cls='')=>`<span class="pc dr-k dr-rueck ${cls}" role="img" aria-label="${DR_VOLK[v].name}"><img src="${bild(v+'-back')}" alt=""></span>`;
const richtig=(el,s,api)=>{el.classList.add('right');confetti(el);api.solve(s.good)};
let MG=null;                                                                             // Stand der Mini-Aufgabe
const KINDS={
  wahl:{hint:'Tipp auf eine Karte!',html:s=>view(s)+`<div class="l-row hand dr-zeig">${s.karten.map(c=>kart(c,{btn:1})).join('')}</div>`,
    click(e,s,api){const c=e.target.closest('.hand [data-karte]');if(!c)return;if(s.ok.includes(c.dataset.karte))richtig(c,s,api);else{shake(c);api.say(false,s.bad)}}},
  reihe:{hint:'Tipp auf eine Reihe!',html:view,
    click(e,s,api){const r=e.target.closest('[data-reihe]');if(!r)return;if(r.dataset.reihe===s.ok)richtig(r,s,api);else{shake(r);api.say(false,s.bad)}}},
  mini:{hint:'Tipp auf die Karte, die du spielen willst!',html:s=>{MG=brett(s.tafel);return `<div class="dr-mini">${klein({...s.tafel,g:MG})}</div><div class="l-row hand dr-zeig">${MG.hand[0].map(c=>kart(c,{btn:1})).join('')}</div>`},
    click(e,s,api){
      const el=e.target.closest('.hand [data-karte]');if(!el)return;
      const c=el.dataset.karte, a=c.split('.')[0];
      if(a!==s.ok){shake(el);return api.say(false,s.bad[a]||s.bad)}
      const old=new Map([[c,kasten(el)]]);
      X.zug(MG,{t:'karte',c});el.style.visibility='hidden';
      const m=api.box.querySelector('.dr-mini');m.innerHTML=klein({...s.tafel,g:MG});
      m.querySelectorAll('.pc[data-id]').forEach(k=>{if(old.has(k.dataset.id))flyFrom(k,old.get(k.dataset.id),{lift:30})});
      confetti(m);api.solve(s.good);
    }}};

/* ---------- Spickzettel ---------- */
function rules(){
  const z=(k,t,x)=>`<div><span class="dr-rz">${zei(k)}</span><p><b>${t}</b><br>${x}</p></div>`;
  openDlg(`<div class="sheet-head"><h2>Spickzettel</h2><button type="button" class="btn ghost" data-close>Fertig</button></div>
    <h3>Ablauf</h3><ul class="rules"><li>10 Handkarten für die ganze Partie, bis zu 2 darfst du am Anfang tauschen.</li><li>Abwechselnd <b>eine Karte</b> legen, den Anführer einsetzen oder <b>passen</b>.</li><li>Wer passt, legt in dieser Runde nichts mehr. Haben beide gepasst, gewinnt die höhere Summe.</li><li>Zwei gewonnene Runden sind der Sieg. Bei Gleichstand verlieren beide die Runde (nur das Uhrvolk gewinnt dann).</li><li>Das Los entscheidet, wer beginnt. Danach fängt an, wer die Runde gewonnen hat.</li></ul>
    <h3>Reihen</h3><div class="dr-regeln">${z('n','Nahkampf','vorne, Frost trifft sie')}${z('f','Fernkampf','Mitte, Nebel trifft sie')}${z('b','Belagerung','hinten, Regen trifft sie')}${z('nf','Wendig',DR_KRAFT.wendig[1])}</div>
    <h3>Fähigkeiten</h3><div class="dr-regeln">${['spion','heiler','bund','ruf','mut','horn','brand','wandel','raecher'].map(k=>z(k,...DR_KRAFT[k])).join('')}<div><span class="dr-rz dr-gold">★</span><p><b>Held</b> (goldener Rand)<br>${DR_KRAFT.held[1]}</p></div></div>
    <h3>Sonderkarten</h3><div class="dr-regeln">${[...Object.values(DR_SONDER),DR_EIGEN.see.mondtang].map(([n,a,,t])=>z(a,n,t)).join('')}</div>
    <h3>Völker</h3><ul class="rules">${Object.values(DR_VOLK).map(v=>`<li><b>${v.name}.</b> ${v.kraft}</li>`).join('')}</ul>
    <p class="hint">Reihenfolge beim Rechnen: Grundwert, Wetter, Gefährten, Mut, Horn. </p>
    <h3>Für das echte Gwint</h3><p>Der Ablauf und die Kräfte der Völker sind wie im echten Kartenspiel, nur Karten, Namen und Bilder sind eigene. So findest du dich zurecht:</p><ul class="rules"><li><b>Kronland</b> spielt sich wie die Nördlichen Königreiche.</li><li><b>Nachtvolk</b> wie die Monster.</li><li><b>Bergvolk</b> wie die Scoia’tael.</li><li><b>Seevolk</b> wie Skellige.</li><li><b>Uhrvolk</b> wie Nilfgaard.</li></ul><p>Und so heißen die Fähigkeiten auf den englischen Karten:</p><table class="dr-tab dr-namen">${[['Spion','Spy'],['Heiler','Medic'],['Gefährten','Tight Bond'],['Ruf','Muster'],['Mut','Morale Boost'],['Wendig','Agile'],['Held','Hero'],['Verwandlung','Berserker'],['Mondtang','Mardroeme'],['Rächer','Summon Avenger'],['Strohpuppe','Decoy'],['Feuersbrunst','Scorch'],['Schlachthorn','Commander’s Horn']].map(([a,b])=>`<tr><th>${a}</th><td>${b}</td></tr>`).join('')}</table>`);
}

/* ================= Volk und Deck (#dreireihen/deck) ================= */
const fertig=v=>X.deckPruef(v,DR_DECKS[v]), eigen=v=>T.decks[v]?X.deckPruef(v,T.decks[v]):null;
const meinDeck=v=>{const e=eigen(v);return e&&e.ok?e:fertig(v)};                         // ein unfertiges eigenes Deck wird nicht gespielt
const deckZeile=()=>`<a class="card play-card dr-deckzeile" href="#dreireihen/deck">${ruecken(T.volk)}<span class="g-txt"><b>Volk und Deck</b><span>${DR_VOLK[T.volk].name}, ${eigen(T.volk)?.ok?'eigenes':'fertiges'} Deck. Gegner: ${T.gegner==='zufall'?'Zufall':DR_VOLK[T.gegner].name}</span></span><span class="go" aria-hidden="true">→</span></a>`;
function deckSeite(){
  let teil='einheiten';
  const V=()=>DR_VOLK[T.volk];
  function draw(oben){
    const v=T.volk, d=eigen(v)||fertig(v), l=Object.values(DR_ART).filter(x=>x.max&&(teil==='sonder'?x.sonder&&['x',v].includes(x.v):teil==='frei'?x.v==='frei':x.v===v&&!x.sonder));
    const stand=d.e<X.MIN?`Es fehlen noch ${d.e===X.MIN-1?'1 Einheit':`${X.MIN-d.e} Einheiten`}. Bis dahin spielst du mit dem fertigen Deck.`:d.x>X.MAX_X?`Zu viele Sonderkarten, höchstens ${X.MAX_X}. Bis dahin spielst du mit dem fertigen Deck.`:T.decks[v]?'Dein eigenes Deck ist spielbereit.':'Das ist das fertige Deck. Änderst du etwas, wird es dein eigenes.';
    const html=`<div class="hero-d dr-dkopf"><h2>Volk und Deck</h2><p>Gilt ab der nächsten Partie.</p></div>
      <div class="dr-voelker">${Object.entries(DR_VOLK).map(([k,x])=>`<button type="button" class="dr-volk ${k===v?'an':''}" data-volk="${k}" aria-pressed="${k===v}">${ruecken(k)}<b>${x.name}</b></button>`).join('')}</div>
      <div class="card dr-vinfo"><h3>${V().kurz}</h3><p>${V().kraft}</p><p class="hint">${V().stil}</p>
        <label class="set-row"><span>Gegner</span><select id="drGeg"><option value="zufall">Zufall</option>${Object.entries(DR_VOLK).map(([k,x])=>`<option value="${k}">${x.name}</option>`).join('')}</select></label></div>
      <h3 class="rg-h">Anführer</h3><div class="dr-chefwahl">${Object.entries(V().chefs).map(([k,[n,,t]])=>`<button type="button" class="card ${d.chef===k?'an':''}" data-chef="${k}" aria-pressed="${d.chef===k}"><span class="pc dr-k dr-held"><img src="${chefBild(v,k)}" alt=""></span><span class="g-txt"><b>${n}</b><span>${t}</span></span></button>`).join('')}</div>
      <h3 class="rg-h">Karten</h3><div class="card dr-stand ${d.ok?'':'dr-fehlt'}" aria-live="polite"><p><b>${d.e}</b> Einheiten <small>mindestens ${X.MIN}</small></p><p><b>${d.x}</b> Sonderkarten <small>höchstens ${X.MAX_X}</small></p><p><b>${d.e?(d.s/d.e).toFixed(1).replace('.',','):0}</b> Stärke <small>im Schnitt</small></p><small class="dr-satz">${stand}</small></div>
      <div class="dr-teile">${[['einheiten',V().name],['frei','Freie'],['sonder','Sonder']].map(([k,n])=>`<button type="button" class="chip ${teil===k?'an':''}" data-teil="${k}">${n}</button>`).join('')}</div>
      <div class="dr-liste">${l.map(x=>{const n=d.k[x.art]||0;return `<div class="dr-pos ${n?'':'dr-null'}">${kart(x.art,{btn:1})}<span>${x.n}</span><div><button type="button" data-weniger="${x.art}" aria-label="${x.n} weniger" ${n?'':'disabled'}>−</button><b>${n}<small>/${x.max}</small></b><button type="button" data-mehr="${x.art}" aria-label="${x.n} mehr" ${n<x.max?'':'disabled'}>+</button></div></div>`}).join('')}</div>
      ${T.decks[v]?'<button type="button" class="btn ghost wide" data-fertig>Zurück zum fertigen Deck</button>':'<span></span>'}`;
    if(oben){main.innerHTML=html;rise(main.children)}else umbau(html);
    $('drGeg').value=T.gegner;$('drGeg').onchange=e=>{T.gegner=e.target.value;save()};
  }
  main.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;const d=b.dataset, v=T.volk;
    const aendern=fn=>{const alt=eigen(v)||fertig(v), n={chef:alt.chef,k:{...alt.k}};fn(n);T.decks[v]=n;save();draw()};
    if(d.volk){T.volk=d.volk;save();draw()}
    else if(d.teil){teil=d.teil;draw()}
    else if(d.karte)info(d.karte);
    else if(d.chef)aendern(n=>{n.chef=d.chef});
    else if(d.mehr)aendern(n=>{n.k[d.mehr]=Math.min(DR_ART[d.mehr].max,(n.k[d.mehr]||0)+1)});
    else if(d.weniger)aendern(n=>{if(!--n.k[d.weniger])delete n.k[d.weniger]});
    else if('fertig' in d)openDlg(`<div class="sheet-head"><h2>Fertiges Deck nehmen?</h2></div><p>Dein eigenes Deck für ${V().name} wird dabei gelöscht.</p><button type="button" class="btn wide" id="drJa">Ja, fertiges Deck</button><button type="button" class="btn ghost wide" data-close>Doch nicht</button>`),$('drJa').onclick=()=>{delete T.decks[v];save();closeDlg();draw()};
  };
  draw(true);
  return ()=>{main.onclick=null};
}

/* ================= Die Partie ================= */
const pktn=n=>n===1?'1 Punkt':`${n} Punkten`, pkt=n=>n===1?'1 Punkt':`${n} Punkte`, kr=n=>n===1?'1 Karte':`${n} Karten`;
function game(P){                                                                        // P: siehe Kopf von lernen.js
  let g=X.pruef(P.game), timer=null, alive=true, seite={}, nr=0;                         // nr zählt jede Änderung: passt der gedachte Zug noch zum Stand?
  let wahl=null, tip='', note='', busy=false, denkt=false, letzte=null, lastHead='', aus=false;       // wahl = herausgezogene Handkarte, aus = Partie ist entschieden und gezählt
  const later=(fn,ms)=>{clearTimeout(timer);timer=setTimeout(()=>{if(alive)fn()},ms)};
  const dran=()=>g.phase==='zug'&&g.dran===0&&!busy;
  const er=()=>chefName(g.v[1],g.chef[1]);
  const buehne=()=>main.querySelector('.dr-spiel'), el=c=>main.querySelector(`.pc[data-id="${c}"]`);

  function start(){
    clearTimeout(timer);zLeer();
    const V=Object.keys(DR_VOLK), andere=V.filter(v=>v!==T.volk), w=T.gegner==='zufall'?andere[Math.random()*andere.length|0]:T.gegner, a=meinDeck(T.volk), b=fertig(w);
    if(T.gegner==='zufall'||Math.random()<.5){const c=Object.keys(DR_VOLK[w].chefs);b.chef=c[Math.random()*c.length|0]}
    g=X.neu({v:T.volk,chef:a.chef,k:a.k},{v:w,chef:b.chef,k:b.k});P.game=g;P.ord=null;nr++;seite={};bilder();
    wahl=letzte=null;tip=note='';busy=aus=false;save();draw(true);
  }

  /* ----- Texte ----- */
  function coach(){
    const a=X.summe(g,0), b=X.summe(g,1), d=a-b;
    if(g.phase==='rundenende'){
      const w=g.gew, s=g.erg[g.erg.length-1];
      return [w<0?'Gleichstand!':w?`Runde an ${er()}`:'Runde gewonnen!',`${s[0]} zu ${s[1]}. ${g.knapp?'Bei Gleichstand gewinnt das Uhrvolk. ':''}${g.sieger!==null?g.sieger===0?'Damit gewinnst du die Partie!':g.sieger===1?'Damit ist die Partie verloren.':'Die Partie endet unentschieden.':w<0?'Beide verlieren eine Kerze.':w?`Jetzt musst du die nächste holen.${g.v[0]==='see'&&g.runde===2?' Die Flut hilft dir dabei.':''}`:`Noch eine, dann hast du es.${g.v[0]==='kron'?' Als Beute ziehst du eine Karte.':''}`}`];
    }
    if(g.dran)return [`${er()} überlegt …`,g.passt[0]?`Du hast gepasst und ${d>0?`führst mit ${pktn(d)}`:d?`liegst ${pkt(-d)} hinten`:'es steht unentschieden'}.`:''];
    const lage=d>0?`Du führst mit ${pktn(d)}`:d?`Du liegst ${pkt(-d)} hinten`:'Es steht unentschieden';
    if(g.passt[1])return ['Der Gegner hat gepasst',d>0?'Du führst. Pass auch, dann gehört die Runde dir!':`${lage}. Mit ${-d+1} mehr gewinnst du die Runde.`];
    return ['Du bist dran',`${lage}. ${g.runde>1&&g.leben[0]===1?'Diese Runde musst du gewinnen.':'Zieh eine Karte heraus oder pass.'}`];
  }
  const ziele=c=>{const x=art(c), p=x.k==='spion'?1:0;return x.sonder&&!['horn','mond'].includes(x.sonder)?[]:X.wohin(g,0,c).map(r=>p+r)};
  // Wie viele Punkte bringt die Karte dort? (Vorschau im Übungsspiel)
  function bringt(m){const k=X.kopie(g), a=X.summe(k,0)-X.summe(k,1);X.zug(k,m);const e=k.phase==='zug'?X.summe(k,0)-X.summe(k,1):k.erg[k.erg.length-1][0]-k.erg[k.erg.length-1][1];return e-a}
  function wahlTxt(){
    const x=art(wahl), l=X.wohin(g,0,wahl);
    const tu=!l.length?x.sonder==='puppe'?'Du hast gerade keine Einheit, auf die sie passt.':'Der Platz dafür ist in jeder Reihe schon belegt.':x.sonder==='puppe'?'Tipp auf die Einheit, die du zurückholen willst.':l.length>1?'Tipp auf eine leuchtende Reihe.':'Noch mal antippen oder „Ausspielen“.';
    return [`${x.n}${x.sonder?'':` · ${x.s}`}`,`${kannTxt(x)} <i class="dr-tu">${tu}</i>`];
  }

  /* ----- Anzeige ----- */
  function kopf(p){
    const s=X.summe(g,p), o=X.summe(g,1-p);
    return `<div class="dr-kopf dr-ko${p} ${g.phase==='zug'&&g.dran===p?'dr-dran':''}"><button type="button" class="dr-chef ${g.chefWeg[p]?'dr-weg':''}" data-act="${p?'chef1':'chef'}" aria-label="Anführer ${chefName(g.v[p],g.chef[p])}"><img src="${chefBild(g.v[p],g.chef[p])}" alt=""></button>
      <div class="dr-nm"><b>${p?er():'Du'}</b><small>${DR_VOLK[g.v[p]].name}</small></div>${g.passt[p]?'<span class="dr-tag">Gepasst</span>':''}
      <span class="dr-vor" aria-label="${kr(g.hand[p].length)} auf der Hand">${zei('hand')}${g.hand[p].length}</span><button type="button" class="dr-stapel" data-act="grab${p}" aria-label="Stapel ${g.deck[p].length}, Friedhof ${g.grab[p].length}">${ruecken(g.v[p])}</button>
      <span class="dr-leben" role="img" aria-label="${g.leben[p]} von 2 Kerzen">${[0,1].map(i=>`<i class="${i<g.leben[p]?'an':''}"></i>`).join('')}</span><b class="dr-punkte ${s>o?'dr-vorn':''}">${s}</b></div>`;
  }
  // Am Computer ist rechts Platz: die herausgezogene oder zuletzt gespielte Karte in groß
  function zuletzt(){
    const c=wahl||letzte?.c, x=c&&art(c);
    return `<div class="dr-zuletzt">${x?`${kart(x.art)}<div><small>${wahl?'Deine Auswahl':letzte.p?`Zuletzt von ${er()}`:'Zuletzt von dir'}</small><b>${x.n}</b><span>${artTxt(x)}</span></div>`:''}</div>`;
  }
  const ORD={n:0,f:1,b:2}, sortiert=h=>[...h].sort((a,b)=>{const x=art(a),y=art(b);return !!x.sonder-!!y.sonder||(x.sonder?x.n.localeCompare(y.n):ORD[x.r[0]]-ORD[y.r[0]]||x.s-y.s||x.art.localeCompare(y.art))});
  function draw(first){
    leiste();
    if(g.phase==='tausch')return drawTausch(first);
    const mine=dran(), [head,txt]=wahl?wahlTxt():coach(), o={};
    if(wahl){
      const x=art(wahl), l=X.wohin(g,0,wahl);o.ziele=ziele(wahl);o.alle=l[0]==='alle';if(x.sonder==='puppe')o.puppe=l;
      if(P.help&&!P.real&&x.k!=='heiler'){o.plus={};for(const k of o.ziele)o.plus[k]=bringt({t:'karte',c:wahl,r:k[1]})}
    }
    const ende=g.phase==='rundenende', eins=wahl&&(o.alle||o.ziele.length===1);
    const html=`<div class="dr-spiel ${P.real?'dr-real':''}">${kopf(1)}${feld(g,o)}${kopf(0)}
      <div class="dr-hand" style="--k:${Math.max(2,g.hand[0].length)}">${ordne(P,g.hand[0],sortiert,true).map(c=>kart(c,{btn:1,cls:c===wahl?'raus':mine&&X.wohin(g,0,c).length||ende?'':'off'})).join('')||'<span class="empty">Keine Handkarten mehr</span>'}</div>
      ${zuletzt()}${coachHtml({real:P.real&&P.level,mine:mine||ende,tip:tip&&!wahl?tip:'',note:wahl?tip?`💡 ${tip}`:'':note,head,txt:P.help||wahl||ende||P.real?txt:'',face:ende?g.gew===0?'cheer':g.gew?'sad':'think':denkt?'think':''})}
      <div class="dr-acts">${ende?`<button type="button" class="btn" data-act="weiter">${g.sieger!==null?'Zum Ergebnis':`Weiter zu Runde ${g.runde+1}`}</button>`
        :wahl?`<button type="button" class="btn ghost" data-act="weg">Zurück</button>${eins?'<button type="button" class="btn" data-act="leg">Ausspielen</button>':''}`
        :`${P.real?'':`<button type="button" class="btn ghost dr-tipp" data-act="tip" aria-label="Tipp" ${mine&&!denkt?'':'disabled'}>💡</button>`}<button type="button" class="btn ghost" data-act="chef" ${mine&&X.chefGeht(g,0)?'':'disabled'}>Anführer</button><button type="button" class="btn ${mine&&g.passt[1]&&X.summe(g,0)>X.summe(g,1)?'':'ghost'}" data-act="pass" ${mine?'':'disabled'}>Passen</button>`}</div></div>`;
    if(first||!seite.da||!main.querySelector(':scope>.dr-spiel:not(.dr-tausch)')){main.innerHTML=html;seite.da=true}else umbau(html);
    if(head!==lastHead){if(!wahl)pop(main.querySelector('.bubble'));lastHead=head}
  }
  /* ----- Karten tauschen ----- */
  function drawTausch(first){
    const n=g.tausch[0], r=P.help&&!P.real&&n?X.tauschRat(g,0):null, x=wahl&&art(wahl);
    const [head,txt]=x?[`${x.n}${x.sonder?'':` · ${x.s}`}`,kannTxt(x)]:n?[n===2?'Bis zu zwei Karten tauschen':'Noch eine darfst du tauschen',P.real?`Tipp an, was du nicht willst.${g.waehlt===0?' Danach bestimmst du, wer anfängt.':''}`:r?`Ich würde <b>${art(r).n}</b> hergeben. ${tauschWarum(r)}`:'Deine Hand gefällt mir, ich würde alles behalten.']:['Das sind deine Karten',`Damit musst du durch die ganze Partie kommen. ${g.waehlt===0?'Wer soll anfangen? Als Zweiter kannst du besser antworten.':g.dran?`${er()} fängt an.`:'Du fängst an.'}`];
    const html=`<div class="dr-spiel dr-tausch ${P.real?'dr-real':''}"><div class="dr-gegen">${[0,1].map(p=>`<div class="dr-seite dr-ko${p}"><span class="pc dr-k dr-held"><img src="${chefBild(g.v[p],g.chef[p])}" alt=""></span><b>${p?er():'Du'}</b><small>${DR_VOLK[g.v[p]].name}</small></div>`).join('<i>gegen</i>')}</div>
      <div class="dr-gitter dr-start">${sortiert(g.hand[0]).map(c=>kart(c,{btn:1,cls:c===wahl?'raus':''})).join('')}</div>
      ${coachHtml({real:P.real&&P.level,mine:true,head,txt})}
      <div class="dr-acts">${wahl?`<button type="button" class="btn ghost" data-act="weg">Behalten</button><button type="button" class="btn" data-act="tausch" ${n?'':'disabled'}>Tauschen</button>`:g.waehlt===0?'<button type="button" class="btn ghost" data-act="los0">Ich fange an</button><button type="button" class="btn" data-act="los1">Gegner fängt an</button>':'<button type="button" class="btn" data-act="los">Los geht’s</button>'}</div></div>`;
    if(first||!main.querySelector('.dr-tausch')){main.innerHTML=html;main.querySelectorAll('.dr-seite').forEach((e,i)=>anim(e,[{opacity:0,transform:`translateX(${i?60:-60}px)`},{}],600));
      main.querySelectorAll('.dr-start .pc').forEach((e,i)=>anim(e,[{opacity:0,transform:'translateY(-40px) rotate(-8deg) scale(.8)'},{}],420,250+i*55))}
    else umbau(html);
  }
  const tauschWarum=c=>{const x=art(c);return x.k==='ruf'?'Davon hast du mehrere, und der Ruf holt sie lieber aus dem Stapel.':x.k==='bund'?'Allein ist sie schwach, ihr fehlen die Gefährten.':x.sonder?'Dafür gibt es sicher Besseres.':'Sie bringt nur wenig Punkte.'};
  function tauschen(){
    const platz=el(wahl), v=kasten(platz), n=X.tausche(g,0,wahl);if(!n)return;
    wahl=null;save();draw();const e=el(n);
    if(e){flyFrom(e,{...v,top:v.top-90},{flip:true,ms:560});zGlanz([e],520)}
  }
  function los(wer){                                                                     // wer = 0 oder 1: Mit dem Bergvolk hast du bestimmt, wer anfängt
    for(let i=0;i<2;i++){const c=X.tauschRat(g,1);if(c)X.tausche(g,1,c)}
    X.los(g,wer);wahl=null;tip='';nr++;note=g.dran?'':g.waehlt===1?`${er()} lässt dich anfangen.`:'Du fängst an.';save();draw(true);
    main.querySelectorAll('.dr-reihe').forEach((e,i)=>anim(e,[{opacity:0,transform:'scaleX(.92)'},{}],420,i*45));
    main.querySelectorAll('.dr-hand .pc').forEach((e,i)=>anim(e,[{opacity:0,transform:'translateY(16px)'},{}],420,250+i*40));
    zRuf(main.querySelector('.dr-feld'),'Runde 1',350,1300);step(900);
  }

  /* ----- Ein Zug, von dir oder vom Computer ----- */
  function tu(m){
    const p=g.dran, ev=[], old=spots(main), zahl=new Map([...main.querySelectorAll('.dr-reihe .pc')].map(e=>[e.dataset.id,e.querySelector('.dr-z')?.textContent]));
    const asche=[...main.querySelectorAll('.dr-reihe .pc')].map(e=>[e.dataset.id,e.cloneNode(true),kasten(e)]);
    if(!X.zug(g,m,ev)){if(!p)return;X.zug(g,{t:'pass'},ev)}                              // sollte nie passieren: dann passt der Computer eben
    nr++;wahl=null;tip='';note=erzaehl(ev,p);
    {const l=ev.find(e=>e.p===p&&['legt','horn','mond','puppe','spielt'].includes(e.t));if(l)letzte={c:l.c,p}}
    if(g.sieger!==null&&!aus)zaehlen();else if(!aus)save();
    draw();bewege(ev,old,p,zahl,asche);
    {const s=ev.find(e=>e.t==='spaeht'&&!e.p);if(s)openDlg(`<div class="sheet-head"><h2>${er()} hat auf der Hand</h2></div><p>Drei zufällige Karten. Merk sie dir gut!</p><div class="dr-gitter">${sortiert(s.c).map(c=>kart(c)).join('')}</div><button type="button" class="btn wide" data-close>Gemerkt</button>`)}
    if(g.phase==='rundenende')return runde(ev);
    step(ev.length>3?500:0);
  }
  // Was ist passiert? Ein Satz für die Sprechblase
  function erzaehl(ev,p){
    const l=ev.find(e=>['legt','horn','mond','puppe','spielt','chef'].includes(e.t)&&e.p===p), w=p?er():'Du', x=l?.c?.split&&art(l.c), n=t=>ev.find(e=>e.t===t);
    if(!l)return n('pass')?p?`${w} passt.`:n('pass').leer?'Du hast keine Karten mehr und passt.':'Du hast gepasst.':'';
    let t=l.t==='chef'?`${w} ${p?'setzt die Fähigkeit ein':'setzt deinen Anführer ein'}: ${DR_VOLK[g.v[p]].chefs[g.chef[p]][2]}`:`${w}: ${x.n}.`;
    if(n('ruf'))t+=` ${n('ruf').c.length===1?'Eine weitere kommt':`${n('ruf').c.length} weitere kommen`} dazu.`;
    if(n('holt'))t+=` ${art(n('holt').c).n} kehrt zurück.`;
    if(n('zieht')&&l.t!=='chef')t+=` ${p?'Zieht':'Du ziehst'} ${kr(n('zieht').c.length)}.`;
    if(n('brand'))t+=n('brand').c.length?` Verbrannt: ${[...new Set(n('brand').c.map(c=>art(c).n))].join(', ')}.`:' Es gab nichts zu verbrennen.';
    if(n('puppe'))t+=` ${art(n('puppe').z).n} geht zurück auf die Hand.`;
    if(n('wandel'))t+=` Verwandelt: ${n('wandel').c.length>1?n('wandel').c.length+' × ':''}${art(n('wandel').c[0][1]).n}.`;
    if(n('schluepft'))t+=` Dafür erscheint ${art(n('schluepft').c).n}!`;
    if(l.t==='chef'&&n('zurueck'))t+=` Es ist: ${art(n('zurueck').c).n}.`;
    const e=ev.find(e=>e.t==='pass'&&e.leer);if(e)t+=e.p?' Danach sind keine Karten mehr übrig.':' Du hast jetzt keine Karten mehr.';
    return t;
  }
  /* Bewegung: Der neue Stand steht schon in der Anzeige, alles hier ist nur Schmuck (siehe effekte.js, zauber.js) */
  function bewege(ev,old,p,zahl,asche){
    const F=main.querySelector('.dr-feld'), hin=main.querySelector(`.dr-ko${p} .dr-vor`), quelle=main.querySelector(`.dr-ko${p} .dr-stapel`);
    const ruf=ev.filter(e=>e.t==='ruf').flatMap(e=>e.c), geholt=ev.filter(e=>e.t==='holt').map(e=>e.c), gezogen=ev.filter(e=>e.t==='zieht'&&!e.p).flatMap(e=>e.c);
    const b=hin&&kasten(hin), q=quelle&&kasten(quelle), vorher=new Map(ev.filter(e=>e.t==='wandel').flatMap(e=>e.c.map(([a,n])=>[n,a]))), neu=ev.filter(e=>e.t==='schluepft').map(e=>e.c);
    main.querySelectorAll('.pc[data-id]').forEach(e=>{
      const c=e.dataset.id, o=old.get(vorher.get(c)||c), i=ruf.indexOf(c);
      if(neu.includes(c))return anim(e,[{opacity:0,transform:'scale(.3)'},{opacity:1,transform:'scale(1.15)',offset:.7},{}],620,900);
      if(o)return flyFrom(e,o,{lift:o.el!==e&&e.closest('.dr-reihe')?34:0,delay:i>0?i*110:0});
      if(e.closest('.dr-hand'))return q&&flyFrom(e,{...q},{flip:true,ms:560,delay:260+gezogen.indexOf(c)*130});
      const aus=i>=0||geholt.includes(c)?q:b;if(aus)flyFrom(e,aus,{flip:!geholt.includes(c),ms:560,delay:i>=0?260+i*120:geholt.includes(c)?420:0});
    });
    // Zahlen, die sich geändert haben, hüpfen kurz
    main.querySelectorAll('.dr-reihe .pc').forEach(e=>{const z=e.querySelector('.dr-z'), a=zahl.get(e.dataset.id);if(z&&a!=null&&a!==z.textContent)anim(z,[{transform:'none'},{transform:'scale(1.7)',offset:.35},{transform:'none'}],520,380)});
    main.querySelectorAll('.dr-punkte').forEach(e=>{if(e._alt!==undefined&&e._alt!==e.textContent)anim(e,[{transform:'none'},{transform:'scale(1.35)',offset:.35},{transform:'none'}],460,420);e._alt=e.textContent});
    if(!F)return;
    for(const e of ev){
      if(e.t==='legt'&&el(e.c)){
        const x=art(e.c), k=el(e.c);
        if(x.held){zSchein(F,k,380);zGlanz([k],480);if(x.s>=10)zFunken(F,k,14,460)}
        else if(x.k==='bund'){const l=[...k.parentNode.children].filter(y=>von(y.dataset.id)===x);if(l.length>1)zGlanz(l,480)}
        else if(x.k==='mut'||x.k==='horn')zGlanz([...k.parentNode.children].filter(y=>y!==k),500);
        else zRing(F,k,430,1.25);
      }
      if(e.t==='horn'){const r=main.querySelector(`[data-reihe="${e.p}${e.r}"]`);if(r){zRing(F,r.querySelector('.dr-hp'),120,2.6);zGlanz(r.querySelectorAll('.dr-karten .pc'),260)}}
      if(e.t==='mond'){const r=main.querySelector(`[data-reihe="${e.p}${e.r}"]`);if(r)zRing(F,r.querySelector('.dr-hp'),120,2.6)}
      if(e.t==='wandel')e.c.forEach(([,c],i)=>{const k=el(c);if(k){zSchein(F,k,420+i*120);zFunken(F,k,12,480+i*120);anim(k.querySelector('img'),[{filter:'brightness(2.6)'},{filter:'none'}],700,420+i*120)}});
      if(e.t==='schluepft'&&el(e.c)){zSchein(F,el(e.c),900);zFunken(F,el(e.c),16,1000)}
      if(e.t==='klar')zSchein(F,F,60);
      if(e.t==='brand'&&!calm.matches){
        const f=kasten(F);
        e.c.forEach((c,i)=>{                                                             // verbrannte Karten: eine Kopie glüht auf und zerfällt
          const a=asche.find(y=>y[0]===c), k=a?a[1]:null, r=a?a[2]:null;if(!k)return;
          const h=document.createElement('span');h.className='zug z-fx dr-asche';Object.assign(h.style,{left:r.left-f.left-F.clientLeft+'px',top:r.top-f.top-F.clientTop+'px'});k.removeAttribute('data-id');k.style.setProperty('--w',r.width+'px');h.append(k);F.append(h);
          h.animate([{opacity:1,transform:'none'},{opacity:1,transform:'scale(1.12) rotate(-2deg)',offset:.45},{opacity:0,transform:'translateY(-26px) scale(.7) rotate(7deg)'}],{duration:950,delay:320+i*90,easing:'ease-in',fill:'both'}).onfinish=()=>h.remove();
          zFunken(F,h,16,520+i*90);
        });
      }
    }
  }
  function runde(ev){
    const e=ev.find(x=>x.t==='runde'), F=main.querySelector('.dr-feld');if(!e)return;
    zRuf(F,e.w<0?'Gleichstand':e.w?'Runde verloren':'Runde gewonnen',500,1700);
    if(e.w===0)zRegen(F,26,600);
    main.querySelectorAll('.dr-leben').forEach((l,i)=>{const p=1-i, aus=l.children[g.leben[p]];if(e.w!==p&&aus)anim(aus,[{transform:'scale(1.9)',opacity:1},{transform:'none'}],700,500)});
  }
  function weiter(){
    if(g.sieger!==null)return finish();
    const ev=[], old=spots(main);X.naechste(g,ev);nr++;note='';wahl=null;
    const art3=k=>ev.filter(e=>e.t===k), bl=art3('bleibt'), fl=art3('flut'), be=art3('beute'), sl=art3('schluepft'), meine=be.find(e=>!e.p), namen=l=>l.map(e=>art(e.c).n).join(' und ');
    note=[...bl.map(e=>`${art(e.c).n} bleibt ${e.p?'beim Gegner':'bei dir'} liegen.`),...sl.map(e=>`Das Drachenei ist weg, dafür kommt ${e.p?'beim Gegner':'bei dir'} die Drachenmutter!`),...be.map(e=>e.p?`${er()} zieht als Beute eine Karte.`:`Deine Beute: ${art(e.c).n}.`),
      ...[0,1].map(p=>{const l=fl.filter(e=>e.p===p);return l.length?`Die Flut bringt ${p?er():'dir'} ${namen(l)} zurück.`:''})].filter(Boolean).join(' ')||(g.dran?'':'Wer gewonnen hat, fängt an.');
    if(g.sieger!==null&&!aus)zaehlen();else save();
    draw();
    main.querySelectorAll('.dr-hand .pc').forEach(e=>{const o=old.get(e.dataset.id);if(o)flyFrom(e,o)});
    bl.forEach(e=>{const k=el(e.c), F=main.querySelector('.dr-feld');if(k)zSchein(F,k,300)});
    [...sl,...fl].forEach((e,i)=>{const k=el(e.c), F=main.querySelector('.dr-feld');if(k){anim(k,[{opacity:0,transform:'translateY(30px) scale(.8)'},{}],700,500+i*160);zSchein(F,k,500+i*160)}});
    if(meine&&el(meine.c))flyFrom(el(meine.c),{...kasten(main.querySelector('.dr-ko0 .dr-stapel'))},{flip:true,ms:560,delay:400});
    if(g.phase==='rundenende')return runde(ev);                                          // beide hatten nichts mehr: die Runde ist sofort vorbei
    zRuf(main.querySelector('.dr-feld'),`Runde ${g.runde}`,200,1300);step(900);
  }
  // Computer ist dran: rechnet im Hintergrund, zeigt den Zug aber erst nach einer kleinen Pause
  function step(extra=0){
    if(g.phase!=='zug'||g.dran!==1)return;
    const bei=nr, zug=denken('DreiReihen','computer',X.sicht(g,1),P.level);
    later(async()=>{const m=await zug;if(alive&&nr===bei&&g.phase==='zug'&&g.dran===1)tu(m)},1050+extra);
  }

  /* ----- Ende ----- */
  let stufe=P.level;
  function zaehlen(){aus=true;stufe=P.level;zaehle(P,g.sieger===0?1:g.sieger===1?-1:0)}
  function finish(){
    const s=g.sieger, pic=p=>`<span class="pc dr-k dr-held dr-endbild"><img src="${chefBild(g.v[p],g.chef[p])}" alt=""></span>`;
    lastHead='';seite={};
    const extra=`<table class="dr-tab"><tr><th></th>${g.erg.map((e,i)=>`<th>Runde ${i+1}</th>`).join('')}</tr>${[0,1].map(p=>`<tr><th>${p?er():'Du'}</th>${g.erg.map(e=>`<td class="${e[p]>e[1-p]?'an':''}">${e[p]}</td>`).join('')}</tr>`).join('')}</table>`;
    endScreen('dreireihen',s===0?{pics:karlo('cheer')+pic(0),title:'Gewonnen!',text:`${er()} zieht sich zurück. Stark gespielt!`,win:true,extra,hint:g.hand[0].length>2?`Du hattest sogar noch ${kr(g.hand[0].length)} auf der Hand.`:''}
      :s<0?{pics:karlo('happy')+pic(1),title:'Unentschieden',text:'Beide Heere sind am Ende ihrer Kräfte.',extra}
      :{pics:karlo('sad')+pic(1),title:'Diesmal verloren',text:`${er()} gewinnt die Partie.`,extra,hint:tippEnde()},P);
  }
  const tippEnde=()=>g.hand[1].length>2?`Tipp: ${er()} hatte noch ${kr(g.hand[1].length)} übrig. Spar in Runde eins mehr und gib sie im Zweifel her.`:g.hand[0].length>2?`Tipp: Du hattest noch ${kr(g.hand[0].length)} auf der Hand. In der letzten Runde darfst du alles ausgeben.`:'Tipp: Schon ein Punkt Vorsprung reicht. Pass, sobald der Gegner gepasst hat und du vorne liegst.';

  /* ----- Tipp von Karlo ----- */
  async function tipp(){
    if(!dran()||denkt)return;
    denkt=true;const bei=nr;draw();
    const r=await denken('DreiReihen','rat',X.sicht(g,0));
    denkt=false;if(!alive||nr!==bei||!dran())return;
    const m=r.m;tip=warum(m);
    wahl=m.t==='karte'?m.c:null;draw();
    if(m.t==='pass')hopSmall(main.querySelector('[data-act=pass]'),true);
    if(m.t==='chef')hopSmall(main.querySelector('.dr-acts [data-act=chef]'),true);
  }
  function warum(m){
    const d=X.summe(g,0)-X.summe(g,1);
    if(m.t==='pass')return d>0?g.passt[1]?'Pass! Du hast schon gewonnen.':`Pass jetzt. ${pkt(d)} Vorsprung muss er erst mal aufholen, und du sparst Karten.`:g.leben[0]>1?'Gib diese Runde her und spar dir die Karten für die nächsten zwei.':'Hier ist nichts mehr zu holen.';
    if(m.t==='chef')return `Jetzt ist ein guter Moment für deinen Anführer: ${DR_VOLK[g.v[0]].chefs[g.chef[0]][2]}`;
    const x=art(m.c), b=bringt(m);
    if(x.k==='spion')return 'Zwei neue Karten sind mehr wert als die paar Punkte für den Gegner.';
    if(x.sonder==='puppe')return `Hol dir ${art(m.z).n} zurück${art(m.z).k==='spion'?' und schick den Spion selbst los':''}.`;
    if(x.sonder==='horn')return `In die Reihe ${DR_REIHE[m.r]}: Das bringt ${pkt(b)}.`;
    if(g.passt[1]&&d+b>0)return 'Damit gehst du in Führung, und mehr brauchst du nicht.';
    if(x.k==='heiler'&&m.h)return `Hol dir ${art(m.h[0]).n} zurück.`;
    if(x.k==='bund'&&b>x.s)return `Mit den Gefährten bringt sie ${pkt(b)}.`;
    if(x.k==='ruf'&&b>x.s)return `Sie ruft die anderen dazu und bringt ${pkt(b)}.`;
    if(x.sonder)return b>0?`Das bringt dir ${pkt(b)}.`:'Das räumt auf.';
    return b>0?`Bringt ${pkt(b)}${x.r.length>1&&m.r?` im ${DR_REIHE[m.r]}`:''}, und deine besseren Karten hebst du auf.`:'Die kannst du am ehesten entbehren.';
  }

  /* ----- Antippen ----- */
  // Karte legen. Heiler fragen erst, wer zurückkommen soll (auch mehrmals hintereinander)
  function legen(r,z){
    const c=wahl, m={t:'karte',c};if(r)m.r=r;if(z)m.z=z;
    if(!X.erlaubt(g,m))return;
    if(art(c).k!=='heiler')return tu(m);
    const bei=nr, frage=(l,h)=>{
      if(!l.length||h.length&&art(h[h.length-1]).k!=='heiler'){if(alive&&nr===bei&&dran())tu({...m,h});return}
      waehlen('Wen holst du zurück?','Die Einheit kommt sofort aufs Feld, mit ihrer Fähigkeit.',l,x=>setTimeout(()=>frage(l.filter(y=>y!==x),[...h,x]),h.length||art(x).k==='heiler'?220:0));
    };
    frage(sortiert(X.holbar(g,0)),[]);
  }
  function chef(){
    if(!dran())return;
    const v=g.v[0], [n,a,t]=DR_VOLK[v].chefs[g.chef[0]], geht=X.chefGeht(g,0), bei=nr, ok=m=>{closeDlg();if(alive&&nr===bei&&dran())tu(m)};
    if(geht&&(a==='zurueck'||a==='klaut'))return waehlen(n,`${t} Welche soll es sein?`,sortiert(X.holbar(g,a==='klaut'?1:0)),c=>ok({t:'chef',h:[c]}));
    openDlg(`<div class="dr-gross"><span class="pc dr-k dr-held"><img src="${chefBild(v,g.chef[0])}" alt=""></span><div><h2>${n}</h2><p class="dr-art">Dein Anführer</p></div></div><p>${t}</p>${geht?a.startsWith('holt')?X.chefWahl(g,0).map(r=>`<button type="button" class="btn wide" data-w="${r}">${{n:'Frost auf den Nahkampf',f:'Nebel auf den Fernkampf',b:'Regen auf die Belagerung',k:'Klarer Himmel'}[r]}</button>`).join(''):'<button type="button" class="btn wide" data-w="">Jetzt einsetzen</button>':`<p class="hint">${X.gesperrt(g,0)?`${er()} sperrt deinen Anführer in dieser Partie.`:a==='halb'||a==='sperrt'?'Das wirkt von selbst, du musst nichts tun.':g.chefWeg[0]?'Schon benutzt. Das geht nur einmal pro Partie.':a.startsWith('holt')?'Im Stapel ist gerade keine passende Wetterkarte.':'Das bringt im Moment nichts.'}</p>`}<button type="button" class="btn ghost wide" data-close>Zurück</button>`);
    $('dlg').querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>ok({t:'chef',w:b.dataset.w||undefined}));
  }
  function passen(){
    if(!dran())return;
    const d=X.summe(g,0)-X.summe(g,1), bei=nr;
    if(P.real||g.passt[1]&&d>0||!P.help||d>0)return tu({t:'pass'});
    openDlg(`<div class="sheet-head"><h2>Wirklich passen?</h2></div><p>${g.passt[1]?`Du liegst ${d?`${pkt(-d)} hinten`:'gleichauf'}. Damit ${d?'verlierst du diese Runde':'verlieren beide die Runde'}.`:`Du ${d?`liegst ${pkt(-d)} hinten`:'hast noch keinen Vorsprung'}. Danach darfst du in dieser Runde nichts mehr legen.`} ${g.leben[0]<2?'<b>Und das wäre das Ende der Partie.</b>':'Eine Runde darfst du verlieren.'}</p><button type="button" class="btn wide" id="drPass">Ja, passen</button><button type="button" class="btn ghost wide" data-close>Weiterspielen</button>`);
    $('drPass').onclick=()=>{closeDlg();if(alive&&nr===bei&&dran())tu({t:'pass'})};
  }
  function friedhof(p){
    const l=sortiert(g.grab[p]);
    openDlg(`<div class="sheet-head"><h2>${p?`Friedhof von ${er()}`:'Dein Friedhof'}</h2><button type="button" class="btn ghost" data-close>Zurück</button></div><p>Im Stapel ${g.deck[p].length===1?'liegt noch 1 Karte':`liegen noch ${g.deck[p].length} Karten`}. ${l.length?'Gefallene Einheiten:':'Noch ist keine Einheit gefallen.'}</p><div class="dr-gitter">${l.map(c=>kart(c)).join('')}</div>`);
  }
  function chefInfo(){const [n,,t]=DR_VOLK[g.v[1]].chefs[g.chef[1]];openDlg(`<div class="dr-gross"><span class="pc dr-k dr-held"><img src="${chefBild(g.v[1],g.chef[1])}" alt=""></span><div><h2>${n}</h2><p class="dr-art">${DR_VOLK[g.v[1]].name}</p></div></div><p>${t}${g.chefWeg[1]?' <b>Schon benutzt.</b>':''}</p><p class="hint">Kraft des Volks: ${DR_VOLK[g.v[1]].kraft}</p><button type="button" class="btn ghost wide" data-close>Schließen</button>`)}
  const opts=()=>gameOpts({D:P,hand:true,levelHint:'„Leicht“ passt oft zum falschen Zeitpunkt',redraw:()=>{if(g.phase!=='ende')draw()},start,extra:P.real?'':'<a class="btn ghost wide" href="#dreireihen/deck">Volk und Deck ändern</a>'});

  ordnen('.dr-hand',P);
  main.onclick=e=>{
    const a=e.target.closest('[data-act]')?.dataset.act, k=e.target.closest('[data-karte]'), r=e.target.closest('[data-reihe]'), c=k?.dataset.karte;
    if(a==='again')return start();
    if(a==='rules')return rules();
    if(a==='opts')return opts();
    if(a==='chef1')return chefInfo();
    if(a==='grab0'||a==='grab1')return friedhof(+a[4]);
    if(a==='weiter')return g.phase==='rundenende'&&weiter();
    if(a==='weg'){wahl=null;tip='';return draw()}
    if(g.phase==='tausch'){
      if(a?.startsWith('los'))return los(a[3]&&+a[3]);
      if(a==='tausch')return wahl&&tauschen();
      if(c){wahl=wahl===c?null:c;draw()}
      return;
    }
    if(a==='chef')return chef();
    if(a==='pass')return passen();
    if(a==='tip')return tipp();
    if(a==='leg'&&wahl&&dran()){const l=X.wohin(g,0,wahl);return legen(l[0]==='alle'?null:l[0])}
    if(k&&k.closest('.dr-hand')){
      if(!dran())return info(c);
      if(wahl===c){const l=X.wohin(g,0,c);return l.length===1&&art(c).sonder!=='puppe'?legen(l[0]==='alle'?null:l[0]):(wahl=null,tip='',draw())}
      wahl=c;tip='';return draw();
    }
    if(wahl&&dran()){
      const l=X.wohin(g,0,wahl), x=art(wahl);
      if(x.sonder==='puppe'&&c&&l.includes(c))return legen(null,c);
      if(l[0]==='alle'&&e.target.closest('.dr-feld'))return legen(null);
      if(r&&ziele(wahl).includes(r.dataset.reihe)&&x.sonder!=='puppe')return legen(r.dataset.reihe[1]);
    }
    if(c)info(c);
  };
  const bilder=()=>vorladen([...Object.values(g.hand).flat(),...g.deck.flat(),...R.flatMap(r=>[...g.feld[0][r],...g.feld[1][r]])].map(c=>c.split('.')[0]).sort((a,b)=>a<b?-1:1));
  if(g){bilder();note='Weiter geht’s, wo du aufgehört hast.';draw(true);step(700)}else start();
  return ()=>{alive=false;clearTimeout(timer);main.onclick=null};
}

addGame({id:'dreireihen',...course({id:'dreireihen',name:'Drei Reihen',D,lessons:LESSONS,get hero(){const v=T.volk, k=Object.keys(DR_VOLK[v].karten);return kart(`${v}-${k[0]}`)+kart(`${v}-${k[1]}`)+kart(`${v}-${k[2]}`)},intro:'Stell dein Heer in drei Reihen auf und gewinn zwei von drei Runden. Der Trick ist, rechtzeitig aufzuhören.',
    score:()=>`${D.won||0}-mal gewonnen`,rules,game,zusatz:deckZeile,seiten:{deck:deckSeite},view,kinds:KINDS,begonnen:g=>!!g&&g.phase!=='tausch',
    stufen:{leicht:'Legt oft drauflos und passt zu spät.',mittel:'Spielt solide und spart sich gute Karten auf.',schwer:'Denkt viele Partien im Voraus und weiß, wann Schluss ist.'},fair:'Fair gespielt: Der Computer kennt weder deine Handkarten noch die Reihenfolge der Stapel.'})});
}
