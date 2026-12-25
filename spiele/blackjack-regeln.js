/* Blackjack: nur die Regeln, die Grundstrategie und ein bisschen Rechnen. Keine Anzeige, kein Speichern (das macht blackjack.js).
   Karten wie überall: „H7“, „S14“ (11 Bube, 12 Dame, 13 König, 14 Ass).

   Stand g einer Partie:
     R      Tisch: start (Chips am Anfang), ziel (0 = keins), min / max (Einsatz), runden, wahl (Chips zum Setzen)
     chips  deine Chips, ohne das, was gerade auf dem Tisch liegt · runde  1, 2, 3 …
     schuh  alle 312 Karten in gemischter Reihenfolge, pos = die nächste. Hände merken sich nur die PLATZNUMMER im Schuh:
            Bei 6 Kartenspielen gibt es jede Karte sechsmal, über die Nummer bleibt jede einzelne unterscheidbar
     bet    gelegte Chips [100,50]   ·   hands [{k:[Nummern], bet, dop (verdoppelt), ass (geteiltes Ass), fertig, erg}]  ·  akt  Hand, die dran ist
     geber  [Nummern], offen = zweite Karte aufgedeckt
     phase  setzen → spielen → geber → ende (→ setzen …)   ·   over  null | 'ziel' | 'pleite' | 'runden' */
const Blackjack=(()=>{
  const DECKS=6, MISCHEN=78;                                               // weniger als 78 Karten (ein Viertel) übrig: neu mischen
  const WAHL=[10,50,100,500];
  // Die Tische. runden 0 = ohne Grenze. Werte durch Simulation mit der Grundstrategie gefunden (je 10000 Partien):
  // Leicht gewinnt man etwa 64 von 100 Mal, Mittel 47, Schwer 20 bis 38 (wer mutiger setzt, schafft es öfter vor Runde 30)
  const TISCH={uebung:{start:1000,ziel:0,min:10,max:200,runden:10},
    leicht:{start:1000,ziel:1500,min:50,max:200,runden:0},
    mittel:{start:1000,ziel:2000,min:100,max:300,runden:0},
    schwer:{start:1000,ziel:2500,min:200,max:500,runden:30}};

  /* ---------- Karten zählen ---------- */
  const wert=c=>{const r=+c.slice(1);return r===14?11:Math.min(r,10)};     // Bild = 10, Ass erst einmal 11
  // n = bester Wert der Hand, weich = ein Ass zählt gerade 11
  function zaehl(l){
    let n=0,a=0;for(const c of l){const w=wert(c);n+=w;if(w===11)a++}
    while(n>21&&a){n-=10;a--}
    return {n,weich:a>0};
  }
  const istBJ=l=>l.length===2&&zaehl(l).n===21;

  /* ---------- Ablauf ---------- */
  function mischen(zufall=Math.random){
    const l=[];for(let d=0;d<DECKS;d++)for(const s of 'SHDC')for(let r=2;r<15;r++)l.push(s+r);
    for(let i=l.length-1;i>0;i--){const j=Math.floor(zufall()*(i+1));[l[i],l[j]]=[l[j],l[i]]}
    return l;
  }
  const neu=(R,zufall)=>({R:{...R},chips:R.start,runde:1,schuh:mischen(zufall),pos:0,bet:[],hands:[],akt:0,geber:[],offen:false,phase:'setzen',over:null,neuGemischt:false,gut:0,alle:0});
  const summe=l=>l.reduce((a,b)=>a+b,0);
  const karten=(g,k)=>k.map(i=>g.schuh[i]);
  const hand=(g,i=g.akt)=>karten(g,g.hands[i].k);
  const zieh=g=>g.pos++;
  const hoechst=g=>Math.min(g.R.max,Math.floor(g.chips/10)*10);           // so viel darfst du gerade setzen
  const einsatzOk=g=>{const s=summe(g.bet);return s>=g.R.min&&s<=hoechst(g)};

  function austeilen(g){
    if(g.phase!=='setzen'||g.over||!einsatzOk(g))return false;
    const b=summe(g.bet);g.chips-=b;
    const a=zieh(g),d=zieh(g),c=zieh(g),e=zieh(g);                         // reihum: du, Geber, du, Geber
    g.hands=[{k:[a,c],bet:b,dop:false,ass:false,fertig:false,erg:null}];g.geber=[d,e];g.akt=0;g.offen=false;
    // Bei Ass oder Zehn schaut der Geber verdeckt nach. Hat er Blackjack, ist die Runde sofort vorbei
    g.phase=istBJ(hand(g))||istBJ(karten(g,g.geber))?'geber':'spielen';
    return true;
  }
  // Was ist erlaubt? Verdoppeln und Teilen kosten noch einmal den Einsatz
  function darf(g){
    if(g.phase!=='spielen')return {ziehen:false,stehen:false,doppel:false,teilen:false};
    const h=g.hands[g.akt], l=hand(g), zwei=l.length===2, geld=g.chips>=h.bet;
    return {ziehen:true,stehen:true,doppel:zwei&&geld,teilen:zwei&&geld&&g.hands.length<4&&wert(l[0])===wert(l[1])};
  }
  // Zur nächsten Hand, die noch nicht fertig ist. Sind alle fertig, kommt der Geber
  function weiter(g){
    while(g.akt<g.hands.length){
      const h=g.hands[g.akt];
      if(!h.fertig&&zaehl(karten(g,h.k)).n>=21)h.fertig=true;              // 21 oder darüber: nichts mehr zu entscheiden
      if(!h.fertig)return;
      g.akt++;
    }
    g.akt=g.hands.length-1;g.phase='geber';
  }
  function zug(g,was){
    if(!darf(g)[was])return false;
    const h=g.hands[g.akt];
    if(was==='ziehen')h.k.push(zieh(g));
    if(was==='stehen')h.fertig=true;
    if(was==='doppel'){g.chips-=h.bet;h.bet*=2;h.dop=true;h.k.push(zieh(g));h.fertig=true}
    if(was==='teilen'){
      const ass=wert(hand(g)[0])===11, [a,b]=h.k, neue={k:[b],bet:h.bet,dop:false,ass,fertig:ass,erg:null};
      g.chips-=h.bet;h.k=[a,zieh(g)];neue.k.push(zieh(g));h.ass=ass;h.fertig=ass;   // Asse bekommen nur diese eine Karte
      g.hands.splice(g.akt+1,0,neue);
    }
    weiter(g);return true;
  }
  const ueber=(g,h)=>zaehl(karten(g,h.k)).n>21;
  const natur=(g,h)=>g.hands.length===1&&istBJ(karten(g,h.k));            // 21 nach dem Teilen ist kein Blackjack
  // Ein Schritt des Gebers: 'auf' (zweite Karte umdrehen), 'karte' (eine ziehen) oder 'ende' (abrechnen)
  function geber(g){
    if(g.phase!=='geber')return null;
    if(!g.offen){g.offen=true;return 'auf'}
    const offen=g.hands.some(h=>!ueber(g,h)&&!natur(g,h));
    if(offen&&zaehl(karten(g,g.geber)).n<17){g.geber.push(zieh(g));return 'karte'}
    abrechnen(g);return 'ende';
  }
  function abrechnen(g){
    const G=karten(g,g.geber), d=zaehl(G).n, dBJ=istBJ(G);
    for(const h of g.hands){
      const n=zaehl(karten(g,h.k)).n, bj=natur(g,h);
      const art=n>21?'ueber':bj&&!dBJ?'blackjack':dBJ&&!bj?'verloren':d>21||n>d?'gewonnen':n<d?'verloren':'gleich';
      const plus=art==='blackjack'?h.bet*1.5:art==='gewonnen'?h.bet:art==='gleich'?0:-h.bet;
      h.erg={art,plus};if(plus>=0)g.chips+=h.bet+plus;
    }
    g.phase='ende';
    g.over=g.R.ziel&&g.chips>=g.R.ziel?'ziel':g.chips<g.R.min?'pleite':g.R.runden&&g.runde>=g.R.runden?'runden':null;
  }
  const bilanz=g=>g.hands.reduce((s,h)=>s+(h.erg?h.erg.plus:0),0);
  // Nächste Runde. Der letzte Einsatz liegt gleich wieder da, solange er noch bezahlbar ist
  function naechste(g,zufall){
    if(g.phase!=='ende'||g.over)return false;
    g.runde++;g.hands=[];g.geber=[];g.akt=0;g.offen=false;g.phase='setzen';
    while(g.bet.length&&summe(g.bet)>hoechst(g))g.bet.pop();
    if(summe(g.bet)<g.R.min)g.bet=[];
    g.neuGemischt=g.schuh.length-g.pos<MISCHEN;
    if(g.neuGemischt){g.schuh=mischen(zufall);g.pos=0}
    return true;
  }
  // Gespeicherten Stand prüfen (kann aus einer geladenen Datei kommen). Passt etwas nicht: null, dann beginnt eine neue Partie
  function pruef(g){
    try{
      const zahl=x=>Number.isFinite(x)&&x>=0, nr=k=>Array.isArray(k)&&k.every(i=>Number.isInteger(i)&&i>=0&&i<g.pos);
      if(!g||!['start','ziel','min','max','runden'].every(k=>zahl(g.R[k]))||!zahl(g.chips)||!zahl(g.runde)||!zahl(g.gut)||!zahl(g.alle)||g.over)return null;
      if(!Array.isArray(g.schuh)||g.schuh.length!==DECKS*52||!g.schuh.every(c=>/^[SHDC]([2-9]|1[0-4])$/.test(c))||!Number.isInteger(g.pos)||g.pos<0||g.pos>g.schuh.length)return null;
      if(!Array.isArray(g.bet)||!g.bet.every(b=>WAHL.includes(b))||!['setzen','spielen','geber','ende'].includes(g.phase))return null;
      if(!Array.isArray(g.hands)||g.hands.length>4||!nr(g.geber)||!g.hands.every(h=>nr(h.k)&&h.k.length>1&&zahl(h.bet)))return null;
      if(g.phase==='setzen'?g.hands.length||g.geber.length:!g.hands.length||g.geber.length<2||!g.hands[g.akt])return null;
      if(g.phase==='ende'&&!g.hands.every(h=>h.erg&&['ueber','blackjack','verloren','gewonnen','gleich'].includes(h.erg.art)&&Number.isFinite(h.erg.plus)))return null;
      if(g.phase==='setzen'&&g.schuh.length-g.pos<MISCHEN){g.schuh=mischen();g.pos=0}
      return g;
    }catch(e){return null}
  }

  /* ---------- Rechnen ----------
     So, als wäre der Schuh unendlich groß (jeder Wert kommt mit 1/13, die 10 mit 4/13). Bei 6 Kartenspielen ist der Unterschied winzig.
     Alle Werte „pro Einsatz“: 0.1 heißt, im Schnitt gewinnst du 10 von 100 gesetzten Chips. */
  const WERTE=[2,3,4,5,6,7,8,9,10,11], P=w=>w===10?4/13:1/13;
  const dazu=(n,weich,w)=>{                                                // Wert w zur Hand (n, weich) legen
    let a=weich?1:0;n+=w;if(w===11)a++;
    while(n>21&&a){n-=10;a--}
    return [n,a>0];
  };
  const memo=f=>{const m=new Map();return (...a)=>{const k=a.join();if(!m.has(k))m.set(k,f(...a));return m.get(k)}};
  // Womit hört der Geber auf? {17:…,21:…,22:… (überkauft)}. Er hat schon nachgesehen: kein Blackjack
  const ab=memo((n,weich)=>{
    if(n>21)return {22:1};if(n>=17)return {[n]:1};
    const r={};for(const w of WERTE){const e=ab(...dazu(n,weich,w));for(const k in e)r[k]=(r[k]||0)+P(w)*e[k]}
    return r;
  });
  const endet=memo(up=>{
    const r={};let s=0;
    for(const w of WERTE){if(up+w===21)continue;s+=P(w);const e=ab(...dazu(up,up===11,w));for(const k in e)r[k]=(r[k]||0)+P(w)*e[k]}
    for(const k in r)r[k]/=s;return r;
  });
  const evStehen=memo((n,up)=>{if(n>21)return -1;let s=0;const e=endet(up);for(const k in e)s+=e[k]*(+k>21||+k<n?1:+k>n?-1:0);return s});
  const evZiehen=memo((n,weich,up)=>WERTE.reduce((s,w)=>{const [m,x]=dazu(n,weich,w);return s+P(w)*(m>21?-1:m===21?evStehen(21,up):Math.max(evStehen(m,up),evZiehen(m,x,up)))},0));
  const evDoppel=memo((n,weich,up)=>2*WERTE.reduce((s,w)=>s+P(w)*evStehen(dazu(n,weich,w)[0],up),0));
  const evTeilen=memo((w1,up)=>2*WERTE.reduce((s,w)=>{
    const [n,x]=dazu(w1,w1===11,w);
    return s+P(w)*(w1===11||n===21?evStehen(n,up):Math.max(evStehen(n,up),evZiehen(n,x,up),evDoppel(n,x,up)));
  },0));
  // Durchschnittlicher Gewinn pro Einsatz für jeden erlaubten Zug
  function ev(l,upKarte,d={doppel:l.length===2,teilen:l.length===2&&wert(l[0])===wert(l[1])}){
    const up=wert(upKarte), {n,weich}=zaehl(l), r={stehen:evStehen(n,up),ziehen:evZiehen(n,weich,up)};
    if(d.doppel)r.doppel=evDoppel(n,weich,up);
    if(d.teilen)r.teilen=evTeilen(wert(l[0]),up);
    return r;
  }
  const risiko=l=>{const {n,weich}=zaehl(l);return WERTE.reduce((s,w)=>s+(dazu(n,weich,w)[0]>21?P(w):0),0)};    // überkauft sich die nächste Karte?
  const geberUeber=upKarte=>endet(wert(upKarte))[22]||0;                                                          // so oft überkauft sich der Geber

  /* ---------- Grundstrategie ----------
     Mathematisch bester Zug für diese Regeln (6 Kartenspiele, Geber steht ab 17, Verdoppeln auch nach Teilen).
     Rückgabe {zug, grund}. grund ist ein einfacher Satz, den Karlo sagen kann */
  function rat(l,upKarte,d={doppel:l.length===2,teilen:l.length===2&&wert(l[0])===wert(l[1])}){
    const up=wert(upKarte), {n,weich}=zaehl(l), w=wert(l[0]), G=up===11?'ein Ass':up===10?'eine 10':`eine ${up}`;
    const zwischen=(a,b)=>up>=a&&up<=b, r=(zug,grund)=>({zug,grund});
    if(d.teilen){
      if(w===11)return r('teilen','Zusammen sind zwei Asse nur 12. Geteilt startet jede Hand mit starken 11.');
      if(w===8)return r('teilen','Aus der schwachen 16 werden zwei Hände, die mit 8 starten. Das ist immer besser.');
      if(w===9&&(zwischen(2,6)||zwischen(8,9)))return r('teilen',`18 ist ganz gut, aber gegen ${G} bringen zwei Hände mit 9 noch mehr.`);
      if(w===7&&zwischen(2,7))return r('teilen',`14 ist eine schwache Hand. Zwei Hände mit 7 sind gegen ${G} besser.`);
      if(w===6&&zwischen(2,6))return r('teilen',`12 ist schwach, und der Geber hat mit ${G==='ein Ass'?'dem Ass':`der ${up}`} eine schlechte Karte. Das nutzt du mit zwei Händen aus.`);
      if(w===4&&zwischen(5,6))return r('teilen',`Gegen ${G} überkauft sich der Geber besonders oft. Da lohnen sich zwei Hände.`);
      if(w<4&&zwischen(2,7))return r('teilen',`Zwei Hände mit ${w} sind gegen ${G} besser als eine mit ${w*2}.`);
    }
    if(weich){
      if(n>=19)return r('stehen',`${n} ist stark. Besser wird es kaum.`);
      const von={18:3,17:3,16:4,15:4,14:5,13:5}[n]||7;
      if(d.doppel&&zwischen(von,6))return r('doppel',`Der Geber ist mit einer ${up} schwach, und dein Ass schützt dich vor dem Überkaufen.`);
      if(n===18)return up<9?r('stehen',`18 reicht gegen ${G} meistens aus.`):r('ziehen',`Gegen ${G} ist 18 oft zu wenig. Überkaufen kannst du dich nicht, das Ass zählt dann einfach 1.`);
      return r('ziehen','Du kannst dich nicht überkaufen: Wird es zu viel, zählt dein Ass einfach nur 1.');
    }
    if(n>=17)return r('stehen',n>18?`${n} ist stark. Jede weitere Karte wäre ein großes Risiko.`:`Ab 17 überkaufst du dich mit der nächsten Karte viel zu oft.`);
    if(n>=13)return up<7?r('stehen',`Mit einer ${up} ist der Geber schwach. Er muss ziehen und überkauft sich oft. Lass ihm das Risiko.`)
      :r('ziehen',`Der Geber zeigt ${G} und kommt meistens auf 17 oder mehr. Mit ${n} würdest du dann verlieren.`);
    if(n===12)return zwischen(4,6)?r('stehen',`Mit einer ${up} überkauft sich der Geber oft. Geh kein Risiko ein.`)
      :r('ziehen',up<4?'Nur eine Karte mit Wert 10 ist zu viel. Das Risiko lohnt sich hier knapp.':`Der Geber zeigt ${G} und ist stark. Zu viel wäre für dich nur eine Karte mit Wert 10.`);
    if(d.doppel){
      if(n===11&&up<11)return r('doppel','11 ist die beste Zahl zum Verdoppeln: Mit jeder Karte im Wert von 10 hast du 21.');
      if(n===10&&up<10)return r('doppel',`Mit 10 wird deine Hand oft 20, und ${G} beim Geber ist schwächer.`);
      if(n===9&&zwischen(3,6))return r('doppel',`Der Geber ist mit einer ${up} schwach. Da lohnt sich der doppelte Einsatz.`);
    }
    return r('ziehen',n>9&&up>9?`Überkaufen kannst du dich nicht. Zum Verdoppeln ist der Geber mit ${G==='ein Ass'?'einem Ass':'einer 10'} zu stark.`:`Mit ${n} kannst du dich nicht überkaufen. Nimm in Ruhe noch eine Karte.`);
  }

  return {TISCH,WAHL,wert,zaehl,istBJ,mischen,neu,summe,karten,hand,hoechst,einsatzOk,austeilen,darf,zug,geber,ueber,natur,bilanz,naechste,pruef,ev,risiko,geberUeber,rat};
})();
