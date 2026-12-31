/* Rommé: nur die Regeln und die Computer, ohne Anzeige (läuft auch im Hintergrund, siehe denker.js).
   Grundlage ist die Rommé-Ordnung des Deutschen Skatverbands, leicht vereinfacht (kein Super-Rommé, einfache Zählung in Minuspunkten).

   Karten: 2 × 52 und 6 Joker. „H7a“ und „H7b“ sind die beiden Herz 7, „J1“ bis „J6“ die Joker. Wert 11 Bube, 12 Dame, 13 König, 14 Ass
   Regelwerk R: {n Spieler, erst: 40|30 Punkte für die erste Auslage, ablage: 'immer'|'nach' (oberste Karte erst nach der ersten Auslage), runden: 1|3|5}
   Stand g: {R, n, hand:[[Karten]], stapel, ablage (letzte = oben), tisch:[{v: wer, k:[Karten in Reihenfolge]}], offen:[hat schon ausgelegt],
     dran, anf (fängt die Runde an), phase:'zieh'|'spiel'|'runde'|'ende', neu (gerade gezogene Karte), muss (eingetauschter Joker, muss sofort wieder auf den Tisch),
     frisch (true = hatte zu Beginn des Zuges noch nicht ausgelegt), weiss:[[Karten]] (von der Ablage genommen, alle haben es gesehen), kreis (so oft wurde zuletzt nacheinander die Ablage genommen), runde, punkte:[Summe], liste:[[Punkte je Runde]], erg}
   Züge: {t:'s'} vom Stapel ziehen · {t:'a'} von der Ablage nehmen · {t:'aus',m:[[Karten],…]} Gruppen auslegen, jede in der Reihenfolge, in der sie liegen soll
     {t:'an',c,i,s} Karte an Gruppe i anlegen, s = 'u' unten, 'o' oben, 'x' Satz · {t:'tausch',c,i} Karte gegen den Joker in Gruppe i · {t:'ab',c} ablegen, damit endet der Zug */
const Romme=(()=>{
  const FARBEN='SHDC', REGELN={n:3,erst:40,ablage:'immer',runden:3};
  const joker=c=>c[0]==='J', farbe=c=>c[0], wert=c=>parseInt(c.slice(1),10), art=c=>joker(c)?'J':c.replace(/[ab]$/,'');
  const augen=p=>p===1?10:Math.min(p,10);                                   // p = Platz in der Reihenfolge, 1 = Ass vor der Zwei, 14 = Ass nach dem König. Das Ass zählt immer 10
  const strafe=c=>joker(c)?20:augen(wert(c)), summe=l=>l.reduce((s,c)=>s+strafe(c),0);

  /* ---------- Was ist diese Gruppe? ---------- → {satz:true, wert, punkte} oder {folge:true, f: Farbe, von: Platz der ersten Karte, punkte}, null = keine gültige Gruppe */
  function gruppe(k){
    const nat=k.filter(c=>!joker(c)), jo=k.length-nat.length;
    if(k.length<3||jo>nat.length)return null;
    if(nat.every(c=>wert(c)===wert(nat[0]))){
      if(k.length>4||jo>1||new Set(nat.map(farbe)).size<nat.length)return null;
      return {satz:true,wert:wert(nat[0]),punkte:augen(wert(nat[0]))*k.length};
    }
    if(k.length>13||nat.some(c=>farbe(c)!==farbe(nat[0]))||k.some((c,i)=>i&&joker(c)&&joker(k[i-1])))return null;
    const x=k.findIndex(c=>!joker(c)&&wert(c)<14), von=wert(k[x])-x;        // ein Ass allein sagt nicht, ob es vorne oder hinten liegt
    if(von<1||von+k.length>15||von===1&&k.length>13)return null;
    if(k.some((c,i)=>!joker(c)&&wert(c)!==(von+i===1?14:von+i)))return null;
    return {folge:true,f:farbe(nat[0]),von,punkte:k.reduce((s,_,i)=>s+augen(von+i),0)};
  }
  // Für welche Karte steht der Joker auf Platz i? Im Satz erst eindeutig, wenn vier Karten liegen (vorher nur der Wert, z. B. „7“)
  function steht(k,i){
    const g=gruppe(k);if(!g||!joker(k[i]))return null;
    if(g.folge)return g.f+(g.von+i===1?14:g.von+i);
    return k.length<4?String(g.wert):[...FARBEN].find(f=>!k.some(c=>!joker(c)&&farbe(c)===f))+g.wert;
  }
  // Wo passt Karte c an die Gruppe? → [] oder Seiten 'u' (unten), 'o' (oben), 'x' (Satz)
  function passt(k,c){
    const g=gruppe(k);if(!g)return [];
    if(g.satz)return gruppe([...k,c])?.satz?['x']:[];
    return ['u','o'].filter(s=>{const n=gruppe(s==='u'?[c,...k]:[...k,c]);return n?.folge&&n.von===(s==='u'?g.von-1:g.von)});
  }
  // Welcher Joker der Gruppe lässt sich gegen c eintauschen? → Stelle oder -1
  const tauschbar=(k,c)=>joker(c)?-1:k.findIndex((x,i)=>joker(x)&&steht(k,i)===art(c));

  /* ---------- Karten in Gruppen aufteilen ----------
     Geht alle Möglichkeiten durch und nimmt die beste. Gerechnet wird mit Zahlen: Karte = Farbe × 13 + Wert − 2, z = wie oft sie da ist (0 bis 2).
     tisch = hier darf auch angelegt werden. zaehl(gruppe) = wie viel eine Gruppe wert ist: {nat: Zahlen, jo: Joker, punkte, anlegen?} */
  const nr=c=>FARBEN.indexOf(farbe(c))*13+wert(c)-2, von=n=>FARBEN[n/13|0]+(n%13+2);
  const STRAFE=Array.from({length:52},(_,n)=>augen(n%13+2));
  function teile(karten,zaehl,tisch=[]){
    const z=Array(52).fill(0);let jo=0;
    for(const c of karten)if(joker(c))jo++;else z[nr(c)]++;
    const erste=Array.from({length:52},()=>[]), nurJo=[];                    // Möglichkeiten, sortiert nach ihrer kleinsten Karte
    const dazu=m=>{m.w=zaehl(m);(m.nat.length?erste[Math.min(...m.nat)]:nurJo).push(m)};
    for(let r=0;r<13;r++){
      const f=[0,1,2,3].filter(f=>z[f*13+r]);
      for(let b=1;b<16;b++){
        const l=[0,1,2,3].filter(i=>b>>i&1);if(l.length<2||l.some(i=>!f.includes(i)))continue;
        const nat=l.map(i=>i*13+r), a=augen(r+2);
        if(l.length>2)dazu({nat,jo:0,punkte:a*l.length});
        if(jo&&l.length<4)dazu({nat,jo:1,punkte:a*(l.length+1)});
      }
    }
    for(let f=0;f<4;f++){
      const da=p=>z[f*13+(p===1?12:p-2)]>0, n=p=>f*13+(p===1?12:p-2);
      for(let a=1;a<13;a++){
        const nat=[];let fehlt=0,punkte=0,luecke=false;
        for(let b=a;b<=14&&b-a<13;b++){
          const d=da(b);punkte+=augen(b);
          if(d){nat.push(n(b));luecke=false}else{if(luecke||++fehlt>jo)break;luecke=true}
          if(b-a>1&&fehlt<=nat.length)dazu({nat:[...nat],jo:fehlt,punkte,folge:[f,a,b]});
        }
      }
    }
    tisch.forEach((t,i)=>{
      const g=gruppe(t.k), hatJo=t.k.filter(joker).length;
      if(g.satz){
        if(t.k.length>3)return;
        const frei=[0,1,2,3].filter(f=>!t.k.some(c=>!joker(c)&&farbe(c)===FARBEN[f]));
        for(const f of frei)if(z[f*13+g.wert-2])dazu({nat:[f*13+g.wert-2],jo:0,punkte:0,an:[[i,'x']],platz:i+'x'});
        if(jo&&!hatJo)dazu({nat:[],jo:1,punkte:0,an:[[i,'x']],platz:i+'x'});
        return;
      }
      const f=FARBEN.indexOf(g.f), n=p=>f*13+(p===1?12:p-2);
      for(const s of 'uo'){
        const nat=[];
        for(let p=s==='u'?g.von-1:g.von+t.k.length;p>=1&&p<=14&&t.k.length+nat.length<13;p+=s==='u'?-1:1){
          if(!z[n(p)])break;nat.push(n(p));dazu({nat:[...nat],jo:0,punkte:0,an:nat.map(()=>[i,s]),platz:i+s});
        }
        const rand=s==='u'?t.k[0]:t.k.at(-1), p=s==='u'?g.von-1:g.von+t.k.length;
        if(jo&&!joker(rand)&&p>=1&&p<=14&&t.k.length<13&&hatJo+1<=t.k.length-hatJo)dazu({nat:[],jo:1,punkte:0,an:[[i,s]],platz:i+s});
      }
    });
    const memo=new Map();
    const geh=(ab,jo,plaetze)=>{
      let t=ab;while(t<52&&!z[t])t++;
      if(t>51){                                                              // nur noch Joker übrig: einzeln anlegen
        let best={w:0,l:null};
        if(jo)for(const m of nurJo)if(!plaetze.includes(m.platz)){const r=geh(52,jo-1,[...plaetze,m.platz]), w=r.w+m.w;if(w>best.w)best={w,l:[m,r.l]}}
        return best;
      }
      const key=z.join('')+jo+plaetze.join();
      if(memo.has(key))return memo.get(key);
      const alt=z[t];z[t]--;
      let best=geh(t,jo,plaetze);z[t]=alt;                                   // diese Karte bleibt auf der Hand
      for(const m of erste[t]){
        if(m.jo>jo||m.platz&&plaetze.includes(m.platz)||m.nat.some(n=>!z[n]))continue;
        for(const n of m.nat)z[n]--;
        const r=geh(t,jo-m.jo,m.platz?[...plaetze,m.platz].sort():plaetze), w=r.w+m.w;
        for(const n of m.nat)z[n]++;
        if(w>best.w+1e-9)best={w,l:[m,r.l]};
      }
      memo.set(key,best);return best;
    };
    // Zahlen zurück in echte Karten verwandeln
    const r=geh(0,jo,[]), rest=[...karten], hol=p=>rest.splice(rest.findIndex(p),1)[0], aus=[], an=[];
    for(let l=r.l;l;l=l[1]){
      const m=l[0], karte=n=>hol(c=>!joker(c)&&nr(c)===n);
      if(m.an){m.an.forEach(([i,s],k)=>an.push({c:m.nat.length?karte(m.nat[k]):hol(joker),i,s}));continue}
      if(!m.folge){aus.push([...m.nat.map(karte),...Array.from({length:m.jo},()=>hol(joker))]);continue}
      const [f,a,b]=m.folge, k=[];
      for(let p=a;p<=b;p++){const n=f*13+(p===1?12:p-2);k.push(m.nat.includes(n)?karte(n):hol(joker))}
      aus.push(k);
    }
    return {w:r.w,aus,an,rest};
  }
  const NACH={                                                              // wonach wird die beste Aufteilung gesucht?
    strafe:m=>m.nat.reduce((s,n)=>s+STRAFE[n],m.jo*20)+.01*(m.nat.length+m.jo)-(m.an?.005:0),   // möglichst wenig Minuspunkte auf der Hand
    punkte:m=>m.punkte+.01*m.nat.length-.05*m.jo,                            // möglichst viele Punkte für die erste Auslage
    alle:m=>1000*(m.nat.length+m.jo)+m.punkte};                              // möglichst viele Karten
  // Lassen sich genau diese Karten vollständig in Gruppen legen? → {m:[[…]], punkte} oder null (für „Auslegen“ und die Lektionen)
  function gruppen(karten){
    if(karten.length<3)return null;
    const r=teile(karten,NACH.alle);
    return r.rest.length?null:{m:r.aus,punkte:r.aus.reduce((s,k)=>s+gruppe(k).punkte,0)};
  }

  /* ---------- Spiel ---------- */
  const mischen=l=>{for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
  const blatt=()=>[...[...'ab'].flatMap(x=>[...FARBEN].flatMap(f=>Array.from({length:13},(_,i)=>f+(i+2)+x))),...[1,2,3,4,5,6].map(i=>'J'+i)];
  function geben(g){
    const l=mischen(blatt());
    g.hand=Array.from({length:g.n},()=>[]);
    for(let i=0;i<13;i++)for(let p=0;p<g.n;p++)g.hand[p].push(l.pop());
    Object.assign(g,{ablage:[l.pop()],stapel:l,tisch:[],offen:Array(g.n).fill(false),weiss:g.hand.map(()=>[]),dran:g.anf,phase:'zieh',neu:null,muss:null,frisch:true,erg:null,kreis:0});
    return g;
  }
  function neu(R={},anf){
    R={...REGELN,...R};
    return geben({R,n:R.n,runde:1,anf:anf??Math.floor(Math.random()*R.n),punkte:Array(R.n).fill(0),liste:[]});
  }
  // Nach der Abrechnung: nächste Runde, der Nächste fängt an
  function weiter(g){if(g.phase!=='runde')return false;g.runde++;g.anf=(g.anf+1)%g.n;geben(g);return true}

  /* Geht dieser Zug? → '' oder ein Grund: phase, erstauslage (Ablage erst nach der ersten Auslage), gruppe (keine gültige Gruppe), punkte (zu wenig für die erste Auslage),
     letzte (eine Karte muss zum Ablegen bleiben), offen (erst selbst auslegen), passt (Karte passt dort nicht), joker (Joker nicht ablegen), muss (erst den Joker ausspielen), jokerfest (Joker ließe sich nicht wieder ausspielen) */
  function pruefe(g,m){
    const h=g.hand[g.dran], hat=c=>h.includes(c);
    if(g.phase==='zieh')return m.t==='s'?g.stapel.length?'':'phase':m.t==='a'?!g.ablage.length?'phase':g.R.ablage==='nach'&&!g.offen[g.dran]?'erstauslage':'':'phase';
    if(g.phase!=='spiel')return 'phase';
    if(m.t==='aus'){
      const l=Array.isArray(m.m)?m.m.flat():[];
      if(!l.length||new Set(l).size<l.length||!l.every(hat))return 'gruppe';
      const gr=m.m.map(gruppe);if(gr.some(x=>!x))return 'gruppe';
      if(!g.offen[g.dran]&&gr.reduce((s,x)=>s+x.punkte,0)<g.R.erst)return 'punkte';
      if(g.muss&&!l.includes(g.muss))return 'muss';
      return l.length<h.length?'':'letzte';
    }
    if(!hat(m.c))return 'phase';
    if(m.t==='ab')return g.muss?'muss':joker(m.c)&&!h.every(joker)?'joker':'';
    if(!g.offen[g.dran])return 'offen';
    const t=g.tisch[m.i];if(!t)return 'passt';
    if(m.t==='an')return !passt(t.k,m.c).includes(m.s)?'passt':g.muss&&m.c!==g.muss?'muss':h.length<2?'letzte':'';
    if(m.t==='tausch'){
      const j=tauschbar(t.k,m.c);if(j<0)return 'passt';if(g.muss)return 'muss';
      const jo=t.k[j], tisch=g.tisch.map((x,i)=>i===m.i?{...x,k:x.k.map((c,k)=>k===j?m.c:c)}:x), hand=[...h.filter(c=>c!==m.c),jo];
      return jokerWeg(hand,jo,tisch)?'':'jokerfest';
    }
    return 'phase';
  }
  // Findet der Joker jo Platz auf dem Tisch oder in einer neuen Gruppe, und bleibt noch eine Karte? → Zug oder null. Mit gut: der Zug, der am meisten Minuspunkte loswird
  function jokerWeg(hand,jo,tisch){
    if(hand.length<2)return null;
    let best=null;const nimm=(w,m)=>{if(!best||w>best.w)best={w,m}};
    tisch.forEach((t,i)=>passt(t.k,jo).forEach(s=>nimm(20,{t:'an',c:jo,i,s})));
    teile(hand,m=>{                                                          // Gruppen mit genau diesem einen Joker suchen; andere Joker bleiben auf der Hand
      if(m.jo===1&&m.nat.length+1<hand.length){const w=m.nat.reduce((s,n)=>s+STRAFE[n],20);if(!best||w>best.w)best={w,g:m}}return 0});
    if(best?.g){
      const g=best.g, da=hand.filter(c=>!joker(c)), hol=n=>da.splice(da.findIndex(c=>nr(c)===n),1)[0];
      if(!g.folge)return {t:'aus',m:[[...g.nat.map(hol),jo]]};
      const [f,a,b]=g.folge;return {t:'aus',m:[Array.from({length:b-a+1},(_,k)=>{const p=a+k, n=f*13+(p===1?12:p-2);return g.nat.includes(n)?hol(n):jo})]};
    }
    return best?.m||null;
  }

  function zug(g,m){
    if(pruefe(g,m))return false;
    const p=g.dran, h=g.hand[p], weg=l=>{g.hand[p]=h.filter(c=>!l.includes(c));g.weiss[p]=g.weiss[p].filter(c=>!l.includes(c))};
    if(m.t==='s'||m.t==='a'){
      const c=(m.t==='s'?g.stapel:g.ablage).pop();
      h.push(c);if(m.t==='a'){g.weiss[p].push(c);g.kreis++}else g.kreis=0;
      g.neu=c;g.frisch=!g.offen[p];g.phase='spiel';return true;
    }
    if(m.t==='aus'){weg(m.m.flat());for(const k of m.m)g.tisch.push({v:p,k:[...k]});g.offen[p]=true;g.muss=null;return true}
    const t=g.tisch[m.i];
    if(m.t==='an'){weg([m.c]);if(m.s==='u')t.k.unshift(m.c);else t.k.push(m.c);g.muss=null;return true}
    if(m.t==='tausch'){const j=tauschbar(t.k,m.c), jo=t.k[j];weg([m.c]);t.k[j]=m.c;g.hand[p].push(jo);g.muss=jo;return true}
    weg([m.c]);g.ablage.push(m.c);g.neu=null;
    if(!g.hand[p].length)abrechnen(g,p);
    else if(!g.stapel.length)abrechnen(g,-1);                                // Stapel leer und keiner fertig: Alle zählen ihre Karten
    else{g.dran=(p+1)%g.n;g.phase='zieh';g.frisch=true}
    return true;
  }
  function abrechnen(g,sieger){
    const hand=sieger>=0&&g.frisch, pkt=g.hand.map(h=>summe(h)*(hand?2:1));  // Hand-Rommé: alles in einem Zug ausgelegt, Minuspunkte doppelt
    g.erg={sieger,hand,pkt};g.liste.push(pkt);g.punkte=g.punkte.map((x,i)=>x+pkt[i]);
    g.phase=g.runde>=g.R.runden?'ende':'runde';
  }
  // Wer hat die wenigsten Minuspunkte? (mehrere = Gleichstand)
  const sieger=g=>{const m=Math.min(...g.punkte);return g.punkte.map((x,p)=>p).filter(p=>g.punkte[p]===m)};

  /* ---------- Computer ---------- Er bekommt nur, was der Spieler p sehen darf: seine Karten, den Tisch, die Ablage, die Anzahl der fremden Karten */
  const sicht=(g,p)=>({R:g.R,n:g.n,p,hand:[...g.hand[p]],zahl:g.hand.map(h=>h.length),offen:[...g.offen],tisch:g.tisch.map(t=>({v:t.v,k:[...t.k]})),ablage:[...g.ablage],stapel:g.stapel.length,
    weiss:g.weiss.map(l=>[...l]),phase:g.phase,kreis:g.kreis,neu:p===g.dran?g.neu:null,muss:p===g.dran?g.muss:null});
  // Wie viele Karten jeder Art sind noch nicht zu sehen? (Zahl 0 bis 51)
  function unbekannt(v){
    const z=Array(52).fill(2);
    for(const c of [...v.hand,...v.ablage,...v.tisch.flatMap(t=>t.k),...v.weiss.flatMap((l,p)=>p===v.p?[]:l)])if(!joker(c))z[nr(c)]--;
    return z;
  }
  // Wie nützlich ist Karte c für die übrigen Karten? Zählt die noch nicht gesehenen Karten, die daraus eine Gruppe machen
  function nutzen(c,rest,z){
    if(joker(c))return 99;
    const f=farbe(c), w=wert(c);let n=0;
    const da=new Set(rest.filter(x=>!joker(x)).map(art)), frei=(f,p)=>p<1||p>14?0:z[FARBEN.indexOf(f)*13+(p===1?12:p-2)], hat=(f,p)=>p>=1&&p<=14&&da.has(f+(p===1?14:p));
    const andere=[...FARBEN].filter(x=>x!==f), partner=andere.filter(x=>da.has(x+w));
    if(partner.length)n+=andere.filter(x=>!partner.includes(x)).reduce((s,x)=>s+frei(x,w),0);
    for(const p of w===14?[1,14]:[w]){
      if(hat(f,p+1))n+=frei(f,p-1)+frei(f,p+2);
      if(hat(f,p-1))n+=frei(f,p+1)+frei(f,p-2);
      if(hat(f,p+2))n+=frei(f,p+1);
      if(hat(f,p-2))n+=frei(f,p-1);
    }
    return n;
  }
  const beste=(hand,v)=>teile(hand,NACH.strafe,v.offen[v.p]?v.tisch:[]);
  // Beste Aufteilung, bei der mindestens eine Karte zum Ablegen übrig bleibt
  function plan(hand,v,nach=NACH.strafe){
    const tisch=v.offen[v.p]?v.tisch:[], r=teile(hand,nach,tisch);
    if(r.rest.length)return r;
    let b=null;
    for(const c of new Set(hand)){const x=teile(hand.filter(y=>y!==c),nach,tisch), w=x.w-(joker(c)?5:0);if(!b||w>b.w+1e-9)b={...x,w,rest:[...x.rest,c]}}
    return b;
  }
  // Kann mit dieser Hand zum ersten Mal ausgelegt werden? → Aufteilung oder null
  function eroeffnung(hand,v){
    const wert=r=>r.aus.reduce((s,k)=>s+gruppe(k).punkte,0);
    let r=plan(hand,v);if(wert(r)>=v.R.erst)return r;
    r=plan(hand,v,NACH.punkte);return wert(r)>=v.R.erst?r:null;
  }
  /* Wie oft passieren den Stufen Fehler? wurf = so stark schwankt das Urteil beim Ablegen, blind = Karten zum Anlegen übersehen,
     ablage = passende Karte auf der Ablage übersehen, warten = erste Auslage übersehen, tausch = holt Joker vom Tisch. Werte nur nach neuer Simulation ändern */
  const PATZER={leicht:{wurf:26,blind:.5,ablage:.5,warten:.55},mittel:{wurf:11,blind:.22,ablage:.2,warten:.2,tausch:1},schwer:{wurf:0,blind:0,ablage:0,warten:0,tausch:1}};
  // Welche Karte weg? eile = wie nah das Ende der Runde ist (0 bis 1): dann zählen hohe Karten mehr als Hoffnungen
  function abwerfen(hand,v,stufe){
    const kand=[...new Map(hand.filter(c=>!joker(c)).map(c=>[art(c),c])).values()];
    if(!kand.length)return hand[0];
    const z=unbekannt(v), nach=(v.p+1)%v.n, wenig=Math.min(...v.zahl.filter((_,p)=>p!==v.p)), eile=Math.max(wenig<6?1-wenig/8:0,v.stapel<v.n*3?.6:0), fest=beste(hand,v), gross=fest.w;
    const tot=(c)=>{                                                         // so viel verliert man, wenn c weggeht: fertige Gruppen + Hoffnungen − eigene Minuspunkte
      const rest=hand.filter(x=>x!==c), r=beste(rest,v), los=gross-r.w, lose=new Set(r.rest);
      let w=los*1.6+nutzen(c,stufe==='leicht'?rest:[...lose],z)*(2.2-1.4*eile)-strafe(c)*(.45+.9*eile);
      if(stufe==='schwer'){
        // Was der Nächste brauchen kann, bekommt er ungern: passt es auf den Tisch oder zu Karten, die er genommen hat?
        if(v.offen[nach]&&v.tisch.some(t=>passt(t.k,c).length||tauschbar(t.k,c)>=0))w+=4;
        const w0=wert(c);for(const x of v.weiss[nach])if(!joker(x)&&(wert(x)===w0&&farbe(x)!==farbe(c)||farbe(x)===farbe(c)&&Math.abs(wert(x)-w0)<3))w+=3;
        if(v.ablage.some(x=>art(x)===art(c)||!joker(x)&&wert(x)===w0))w-=.8;     // schon einmal verschmäht: vermutlich ungefährlich
      }
      return w;
    };
    const l=kand.map(c=>({c,w:tot(c)+Math.random()*PATZER[stufe].wurf})).sort((a,b)=>a.w-b.w);
    return l[0].c;
  }
  // Lohnt sich die oberste Karte der Ablage? Ja, wenn mit ihr mehr Karten in fertige Gruppen passen
  function nehmen(v,stufe){
    const c=v.ablage.at(-1);
    if(!c||v.R.ablage==='nach'&&!v.offen[v.p])return false;
    if(v.kreis>=v.n*2&&v.stapel)return false;                                // sonst nehmen sich zwei Computer dieselben Karten endlos gegenseitig weg
    if(joker(c)&&v.hand.length>2)return true;
    if(Math.random()<PATZER[stufe].ablage)return false;
    const ohne=beste(v.hand,v), mit=beste([...v.hand,c],v);
    return mit.w-ohne.w>strafe(c)-.5&&!mit.rest.includes(c);
  }
  /* Der nächste Schritt. Gibt immer nur EINEN Zug zurück, danach wird neu gefragt. mitGrund: dazu, warum (für Karlos Tipp) */
  function denke(v,stufe,mitGrund){
    const aus=(m,why,x)=>mitGrund?{m,why,...x}:m;
    if(v.phase==='zieh'){
      const a=nehmen(v,stufe);if(!a)return v.stapel?aus({t:'s'},'stapel'):aus({t:'a'},'ablage');
      return aus({t:'a'},'ablage');
    }
    const h=v.hand;
    if(v.muss)return aus(jokerWeg(h,v.muss,v.tisch),'muss');
    if(!v.offen[v.p]){
      const r=(Math.random()>=PATZER[stufe].warten||h.length<6)&&eroeffnung(h,v);
      if(r)return aus({t:'aus',m:r.aus},'erste',{punkte:r.aus.reduce((s,k)=>s+gruppe(k).punkte,0)});
    }else{
      const r=plan(h,v), faul=Math.random()<PATZER[stufe].blind;
      if(r.aus.length)return aus({t:'aus',m:r.aus},'aus');
      if(!faul){
        if(r.an.length){const x=r.an.find(x=>passt(v.tisch[x.i].k,x.c).includes(x.s));if(x)return aus({t:'an',...x},'an')}
        const t=PATZER[stufe].tausch&&tauschen(v,r);if(t)return aus(t,'tausch');
      }
    }
    return aus({t:'ab',c:abwerfen(h,v,stufe)},'ab');
  }
  // Lohnt es sich, einen Joker vom Tisch zu holen? Nur, wenn danach weniger auf der Hand bleibt
  function tauschen(v,jetzt){
    const h=v.hand;let best=null;
    v.tisch.forEach((t,i)=>{for(const c of h){
      const j=tauschbar(t.k,c);if(j<0)continue;
      const jo=t.k[j], tisch=v.tisch.map((x,k)=>k===i?{...x,k:x.k.map((y,q)=>q===j?c:y)}:x), hand=[...h.filter(x=>x!==c),jo], weg=jokerWeg(hand,jo,tisch);
      if(!weg)continue;
      const raus=weg.t==='aus'?weg.m.flat():[weg.c], uebrig=summe(hand.filter(x=>!raus.includes(x)));
      if(!best||uebrig<best.uebrig)best={uebrig,m:{t:'tausch',c,i}};
    }});
    return best&&best.uebrig<summe(jetzt.rest)?best.m:null;
  }
  const computer=(v,stufe)=>denke(v,stufe), rat=v=>denke(v,'schwer',true);
  return {FARBEN,REGELN,joker,farbe,wert,art,augen,strafe,summe,gruppe,steht,passt,tauschbar,teile,gruppen,neu,weiter,pruefe,zug,sieger,sicht,computer,rat,eroeffnung,NACH,blatt};
})();
