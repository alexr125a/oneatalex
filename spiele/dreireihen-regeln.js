/* Drei Reihen: Regeln und Computer-Gegner. Keine Anzeige, deshalb läuft diese Datei auch im Hintergrund (denker.js). Karten: dreireihen-karten.js
   Spieler 0 = du, 1 = Computer. Eine einzelne Karte heißt wie ihre Art plus Nummer: „kron-ritter.03“ (Karte 3 von Spieler 0).

   Der Spielstand g:
     v, chef, chefWeg   Volk, Anführer, Anführer schon benutzt?        deck, hand, grab   Stapel, Handkarten, Friedhof
     feld[p].n/f/b      die drei Reihen     horn[p].n/f/b  Platz fürs Schlachthorn oder den Mondtang (Karte, 1 = vom Anführer, 0 = frei)     wetter.n/f/b  Wetter (gilt für beide)
     leben [2,2], runde, erg [[ich,er],…], dran, passt
     phase: 'tausch' → 'zug' → 'rundenende' → … → 'ende' (sieger: 0, 1 oder -1 = unentschieden)
   Züge: {t:'karte',c,r (Reihe),z (Ziel der Strohpuppe),h:[was der Heiler holt]} · {t:'chef',w (welches Wetter, siehe chefWahl),h} · {t:'pass'}   (getauscht wird mit tausche(), los() beendet das Tauschen)
   zug(g,m) führt aus und gibt eine Liste zurück, was passiert ist (für die Animationen) */
const DreiReihen=(()=>{
  const R=['n','f','b'], art=c=>DR_ART[c.slice(0,c.indexOf('.'))];
  const leer=()=>({n:[],f:[],b:[]}), kahl=()=>({n:0,f:0,b:0});
  const misch=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
  const einheit=c=>art(c).s!==undefined;

  /* ---------- Decks ---------- */
  const MIN=22, MAX_X=10;                                       // mindestens 22 Einheiten, höchstens 10 Sonderkarten
  const chefArt=(v,chef)=>DR_VOLK[v].chefs[chef][1];
  // Deck prüfen und Unbekanntes wegwerfen. ok = damit darf man spielen
  function deckPruef(v,d){
    const k={};let e=0,x=0,s=0;
    for(const [a,n] of Object.entries(d?.k||{})){
      const A=Object.hasOwn(DR_ART,a)&&DR_ART[a];if(!A||![v,'frei','x'].includes(A.v))continue;
      const m=Math.min(A.max,Math.max(0,n|0));if(!m)continue;
      k[a]=m;if(A.sonder)x+=m;else{e+=m;s+=m*A.s}
    }
    const chef=Object.hasOwn(DR_VOLK[v].chefs,d?.chef)?d.chef:Object.keys(DR_VOLK[v].chefs)[0];
    return {chef,k,e,x,s,ok:e>=MIN&&x<=MAX_X};
  }

  /* ---------- Neue Partie ---------- */
  // a, b = {v:Volk, chef, k:{art:Anzahl}}
  function neu(a,b){
    const D=[a,b], g={v:[a.v,b.v],chef:[a.chef,b.chef],chefWeg:[0,0],hand:[[],[]],grab:[[],[]],feld:[leer(),leer()],horn:[kahl(),kahl()],wetter:kahl(),
      leben:[2,2],runde:1,erg:[],passt:[0,0],tausch:[2,2],dran:Math.random()*2|0,phase:'tausch',sieger:null};
    g.deck=D.map((d,p)=>{let i=0;return misch(Object.entries(d.k).flatMap(([x,n])=>Array.from({length:n},()=>`${x}.${p}${i++}`)))});
    for(const p of [0,1])g.hand[p]=g.deck[p].splice(0,10);
    // Kraft des Bergvolks: es bestimmt, wer anfängt (spielen beide Bergvolk, entscheidet das Los). Der Computer spielt lieber als Zweiter
    g.waehlt=(g.v[0]==='berg')===(g.v[1]==='berg')?-1:g.v[0]==='berg'?0:1;
    if(g.waehlt>=0)g.dran=1-g.waehlt;
    g.anf=g.dran;
    return g;
  }

  /* ---------- Stärke ---------- */
  const istHorn=c=>c===1||!!c&&art(c).sonder==='horn', istMond=c=>!!c&&c!==1&&art(c).sonder==='mond';
  // Anführer, die von selbst wirken. „sperrt“ schaltet den anderen Anführer aus (zwei davon heben sich auf)
  const gesperrt=(g,p)=>chefArt(g.v[1-p],g.chef[1-p])==='sperrt'&&chefArt(g.v[p],g.chef[p])!=='sperrt';
  const wirkt=(g,p,a)=>chefArt(g.v[p],g.chef[p])===a&&!gesperrt(g,p);
  // Stärke jeder Karte einer Reihe: Grundwert → Wetter → Gefährten → Mut → Horn. Helden bleiben, wie sie sind
  function werte(g,p,r){
    const l=g.feld[p][r], n=l.length, A=l.map(art), w=g.wetter[r], zahl={};let mut=0,hoerner=istHorn(g.horn[p][r])?9:0;const halb=wirkt(g,p,'halb');
    for(const x of A){if(x.k==='mut')mut++;else if(x.k==='horn')hoerner++;else if(x.k==='bund')zahl[x.art]=(zahl[x.art]||0)+1}
    const o=new Array(n);
    for(let i=0;i<n;i++){
      const x=A[i];
      if(x.held){o[i]=x.s;continue}
      if(x.sonder){o[i]=0;continue}
      let s=w&&x.s>1?halb?x.s>>1:1:x.s;
      if(x.k==='bund')s*=zahl[x.art];
      s+=mut-(x.k==='mut'?1:0);
      if(hoerner-(x.k==='horn'?1:0)>0)s*=2;
      o[i]=s;
    }
    return o;
  }
  const reihe=(g,p,r)=>{let s=0;if(g.feld[p][r].length)for(const x of werte(g,p,r))s+=x;return s};
  const summe=(g,p)=>reihe(g,p,'n')+reihe(g,p,'f')+reihe(g,p,'b');

  /* ---------- Was darf ich? ---------- */
  const holbar=(g,p)=>g.grab[p].filter(c=>einheit(c)&&!art(c).held);
  const puppenZiel=(g,p)=>R.flatMap(r=>g.feld[p][r].filter(c=>einheit(c)&&!art(c).held));
  function chefGeht(g,p){
    if(g.chefWeg[p]||gesperrt(g,p))return false;
    const a=chefArt(g.v[p],g.chef[p]);
    if(a==='klar')return R.some(r=>g.wetter[r]);
    if(a.startsWith('horn-'))return !g.horn[p][a[5]];
    if(a==='zurueck')return holbar(g,p).length>0;
    if(a.startsWith('holt'))return chefWahl(g,p).length>0;
    if(a.startsWith('brand-'))return trifft(g,1-p,a[6]);
    if(a==='mischen')return g.grab.some(l=>l.length>0);
    if(a==='klaut')return holbar(g,1-p).length>0;
    if(a==='spaeht')return (g.zahl&&g.ich===p?g.zahl[0]:g.hand[1-p].length)>0;
    return false;                                              // halb, sperrt: wirken von selbst
  }
  // Wetterkarten, die der Anführer aus dem Stapel holen kann: Reihen, k = Klarer Himmel
  const HOL={n:'x-frost',f:'x-nebel',b:'x-regen',k:'x-sonne'};
  const chefWahl=(g,p)=>{const a=chefArt(g.v[p],g.chef[p]);return Object.keys(HOL).filter(r=>(a==='holt'||a==='holt-'+r)&&(r==='k'?R.some(x=>g.wetter[x]):!g.wetter[r])&&g.deck[p].some(c=>art(c).art===HOL[r]))};
  // Liegen in dieser Reihe mindestens 10 Punkte, und ist jemand dabei, der brennen kann?
  const trifft=(g,p,r)=>reihe(g,p,r)>=10&&g.feld[p][r].some(y=>einheit(y)&&!art(y).held);
  // Wohin darf diese Karte? Reihen-Liste; bei der Strohpuppe die Ziele. Leer = geht gerade nicht
  function wohin(g,p,c){
    const x=art(c);
    if(!x.sonder)return [...x.r];
    if(x.sonder==='horn'||x.sonder==='mond')return R.filter(r=>!g.horn[p][r]);
    if(x.sonder==='puppe')return puppenZiel(g,p);
    return ['alle'];                                           // Wetter, Klarer Himmel, Feuersbrunst
  }
  const kannWas=(g,p)=>chefGeht(g,p)||g.hand[p].some(c=>wohin(g,p,c).length);

  /* ---------- Ziehen ---------- */
  function ziehe(g,p,n,ev){const l=g.deck[p].splice(0,n);g.hand[p].push(...l);if(l.length&&ev)ev.push({t:'zieht',p,c:l})}
  // stärkste Karten verbrennen. Gleich starke gehen alle
  function brennt(g,wo,ev){
    let max=0;const l=[];
    for(const [p,r] of wo){const w=werte(g,p,r);g.feld[p][r].forEach((c,i)=>{if(art(c).held||art(c).sonder)return;if(w[i]>max){max=w[i];l.length=0}if(w[i]===max)l.push([p,r,c])})}
    for(const [p,r,c] of l){g.feld[p][r]=g.feld[p][r].filter(x=>x!==c);g.grab[p].push(c)}
    if(ev)ev.push({t:'brand',c:l.map(x=>x[2])});
    for(const [p,,c] of l)raeche(g,p,c,ev);
  }
  // Rächer: Verlässt die Karte das Feld, kommt eine stärkere
  function raeche(g,p,c,ev){
    if(art(c).k!=='raecher')return;
    const n=`frei-drachin.${p}9${g.neu=(g.neu||0)+1}`;g.feld[p].n.push(n);if(ev)ev.push({t:'schluepft',p,c:n});
  }
  // Mondtang: alle Seebären in der Reihe werden zu Bären (gleiche Nummer, andere Karte)
  function wandle(g,p,r,ev){
    const l=[];g.feld[p][r]=g.feld[p][r].map(c=>{const x=art(c);if(x.k!=='wandel')return c;const n=x.wird+c.slice(c.indexOf('.'));l.push([c,n]);return n});
    if(l.length&&ev)ev.push({t:'wandel',p,r,c:l});
  }
  const guterPlatz=(g,p,x)=>x.r.length<2?x.r:g.wetter.n&&!g.wetter.f?'f':g.wetter.f&&!g.wetter.n?'n':reihe(g,p,'n')&&g.horn[p].n?'n':'f';
  // Eine Einheit kommt aufs Feld und wirkt. holt = Liste, was Heiler zurückholen sollen (sonst das Beste)
  function lege(g,p,c,r,holt,ev){
    const x=art(c), s=x.k==='spion'?1-p:p;
    r=r&&x.r.includes(r)?r:guterPlatz(g,s,x);
    g.feld[s][r].push(c);if(ev)ev.push({t:'legt',p,s,r,c});
    if(x.k==='wandel'&&istMond(g.horn[s][r]))wandle(g,s,r,ev);
    if(x.k==='spion')ziehe(g,p,2,ev);
    else if(x.k==='ruf'){
      const mit=y=>y!==c&&art(y)===x, l=[...g.hand[p].filter(mit),...g.deck[p].filter(mit)];
      if(l.length){g.hand[p]=g.hand[p].filter(y=>!l.includes(y));g.deck[p]=g.deck[p].filter(y=>!l.includes(y));g.feld[s][r].push(...l);if(ev)ev.push({t:'ruf',p,r,c:l})}
    }
    else if(x.k==='brand'){if(trifft(g,1-p,'n'))brennt(g,[[1-p,'n']],ev)}
    else if(x.k==='heiler'){
      const l=holbar(g,p);if(!l.length)return;
      const wahl=holt&&holt.length?holt.shift():null, z=l.includes(wahl)?wahl:besterToter(g,p,l);
      g.grab[p]=g.grab[p].filter(y=>y!==z);if(ev)ev.push({t:'holt',p,c:z});
      lege(g,p,z,null,holt,ev);
    }
  }
  const besterToter=(g,p,l)=>l.reduce((b,c)=>{const x=art(c), w=x.k==='spion'?11:x.s+(x.k==='heiler'&&l.length>1?5:0)+(x.k==='bund'?R.reduce((s,r)=>s+g.feld[p][r].filter(y=>art(y)===x).length,0)*x.s*2:0);return w>b[1]?[c,w]:b},[l[0],-1])[0];

  function sonder(g,p,c,m,ev){
    const a=art(c).sonder;
    if(a==='puppe'){
      const r=R.find(r=>g.feld[p][r].includes(m.z)), i=g.feld[p][r].indexOf(m.z);
      g.feld[p][r][i]=c;g.hand[p].push(m.z);if(ev)ev.push({t:'puppe',p,r,c,z:m.z});return;
    }
    if(a==='horn'){g.horn[p][m.r]=c;if(ev)ev.push({t:'horn',p,r:m.r,c});return}
    if(a==='mond'){g.horn[p][m.r]=c;if(ev)ev.push({t:'mond',p,r:m.r,c});wandle(g,p,m.r,ev);return}
    if(ev)ev.push({t:'spielt',p,c});
    if(a==='brand')brennt(g,R.flatMap(r=>[[0,r],[1,r]]),ev);
    else if(a==='klar')klar(g,ev);
    else wetter(g,a.slice(-1),ev,c);
  }
  const klar=(g,ev)=>{g.wetter=kahl();if(ev)ev.push({t:'klar'})};
  const wetter=(g,r,ev,c=1)=>{g.wetter[r]=c;if(ev)ev.push({t:'wetter',r})};

  /* ---------- Einen Zug ausführen ---------- */
  // Ist der Zug erlaubt? (auch gegen alte oder veränderte Spielstände)
  function erlaubt(g,m){
    const p=g.dran;if(!m)return false;
    if(g.phase!=='zug')return false;
    if(m.t==='pass')return true;
    if(m.t==='chef')return chefGeht(g,p)&&(!chefArt(g.v[p],g.chef[p]).startsWith('holt')||chefWahl(g,p).includes(m.w));
    if(m.t!=='karte'||!g.hand[p].includes(m.c))return false;
    const w=wohin(g,p,m.c), a=art(m.c).sonder;
    return a==='puppe'?w.includes(m.z):a==='horn'||a==='mond'?w.includes(m.r):a?true:!m.r||w.includes(m.r);
  }
  function zug(g,m,ev=[]){
    if(!erlaubt(g,m))return null;
    const p=g.dran;
    if(m.t==='pass'){g.passt[p]=1;ev.push({t:'pass',p})}
    else if(m.t==='chef'){
      const a=chefArt(g.v[p],g.chef[p]);g.chefWeg[p]=1;ev.push({t:'chef',p});
      if(a==='klar')klar(g,ev);
      else if(a.startsWith('horn-')){g.horn[p][a[5]]=1;ev.push({t:'horn',p,r:a[5]})}
      else if(a==='zurueck'){const l=holbar(g,p), z=l.includes(m.h?.[0])?m.h[0]:besterToter(g,p,l);g.grab[p]=g.grab[p].filter(y=>y!==z);g.hand[p].push(z);ev.push({t:'zurueck',p,c:z})}
      else if(a.startsWith('holt')){const c=g.deck[p].find(c=>art(c).art===HOL[m.w]);g.deck[p]=g.deck[p].filter(x=>x!==c);if(m.w==='k')klar(g,ev);else wetter(g,m.w,ev,c)}
      else if(a.startsWith('brand-'))brennt(g,[[1-p,a[6]]],ev);
      else if(a==='mischen'){for(const q of [0,1]){g.deck[q]=misch([...g.deck[q],...g.grab[q]]);g.grab[q]=[]}ev.push({t:'mischen',p})}
      else if(a==='klaut'){const l=holbar(g,1-p), z=l.includes(m.h?.[0])?m.h[0]:besterToter(g,p,l);g.grab[1-p]=g.grab[1-p].filter(y=>y!==z);g.hand[p].push(z);ev.push({t:'zurueck',p,c:z})}
      else{const l=misch([...g.hand[1-p]]).slice(0,3);g.gesehen=g.gesehen?[...g.gesehen]:[[],[]];g.gesehen[p]=l;ev.push({t:'spaeht',p,c:l})}
    }else{
      g.hand[p]=g.hand[p].filter(c=>c!==m.c);
      if(art(m.c).sonder)sonder(g,p,m.c,m,ev);else lege(g,p,m.c,m.r,m.h&&[...m.h],ev);
    }
    weiterDran(g,ev);
    return ev;
  }
  // Wer kommt als Nächstes? Wer nichts mehr tun kann, passt von selbst
  function weiterDran(g,ev){
    if(!g.passt[1-g.dran])g.dran=1-g.dran;
    for(let i=0;i<2;i++){
      if(g.passt[0]&&g.passt[1])break;
      if(g.passt[g.dran]){g.dran=1-g.dran;continue}
      if(kannWas(g,g.dran))return;
      g.passt[g.dran]=1;if(ev)ev.push({t:'pass',p:g.dran,leer:1});
      if(!g.passt[1-g.dran])g.dran=1-g.dran;
    }
    if(g.passt[0]&&g.passt[1])rundenende(g,ev);
  }
  function rundenende(g,ev){
    const s=[summe(g,0),summe(g,1)], uhr=g.v[0]==='uhr'&&g.v[1]!=='uhr'?0:g.v[1]==='uhr'&&g.v[0]!=='uhr'?1:-1;       // Kraft des Uhrvolks: Gleichstand ist gewonnen
    const w=s[0]===s[1]?uhr:s[0]>s[1]?0:1;
    g.erg.push(s);g.phase='rundenende';g.gew=w;
    for(const p of [0,1])if(w!==p)g.leben[p]--;
    if(ev)ev.push({t:'runde',w,s});g.knapp=s[0]===s[1]&&w>=0;
    if(!g.leben[0]||!g.leben[1])g.sieger=!g.leben[0]&&!g.leben[1]?-1:g.leben[0]?0:1;
  }
  // Feld abräumen und die nächste Runde beginnen (oder das Ende)
  function naechste(g,ev=[]){
    if(g.phase!=='rundenende')return ev;
    if(g.sieger!==null){g.phase='ende';return ev}
    for(const p of [0,1]){
      const l=R.flatMap(r=>g.feld[p][r].filter(einheit)), b=g.v[p]==='nacht'&&l.length?l[Math.random()*l.length|0]:null;   // Kraft des Nachtvolks: eine Einheit bleibt liegen, wo sie ist
      for(const r of R)g.feld[p][r]=g.feld[p][r].filter(c=>c===b);
      const weg=l.filter(c=>c!==b);g.grab[p].push(...weg);if(b)ev.push({t:'bleibt',p,c:b});
      for(const c of weg)raeche(g,p,c,ev);
    }
    g.horn=[kahl(),kahl()];g.wetter=kahl();g.passt=[0,0];g.runde++;
    for(const p of [0,1]){
      if(g.v[p]==='kron'&&g.gew===p&&g.deck[p].length){const c=g.deck[p].shift();g.hand[p].push(c);ev.push({t:'beute',p,c})}   // Kraft des Kronlands: Rundensieg bringt eine Karte
      if(g.v[p]==='see'&&g.runde===3)for(const c of misch(holbar(g,p)).slice(0,2)){                                          // Kraft des Seevolks: zwei Einheiten kehren in Runde drei zurück
        g.grab[p]=g.grab[p].filter(x=>x!==c);g.feld[p][guterPlatz(g,p,art(c))].push(c);ev.push({t:'flut',p,c})}
    }
    g.dran=g.gew>=0?g.gew:1-g.anf;g.anf=g.dran;g.phase='zug';                                                // Wer gewonnen hat, fängt an
    if(!kannWas(g,g.dran)){g.passt[g.dran]=1;ev.push({t:'pass',p:g.dran,leer:1});weiterDran(g,ev)}
    return ev;
  }
  /* ---------- Karten tauschen am Anfang ---------- */
  function tausche(g,p,c){
    const i=g.hand[p].indexOf(c);if(g.phase!=='tausch'||g.tausch[p]<1||i<0||!g.deck[p].length)return null;
    const n=g.deck[p].shift();g.hand[p][i]=n;g.deck[p].splice(1+Math.random()*g.deck[p].length|0,0,c);g.tausch[p]--;return n;
  }
  // anf = wer beginnt (nur wenn Spieler 0 das mit dem Bergvolk bestimmen darf)
  const los=(g,anf)=>{if(g.waehlt===0&&(anf===0||anf===1))g.dran=g.anf=anf;g.phase='zug'};
  // Welche Karte sollte weg? null = keine
  function tauschRat(g,p){
    const h=g.hand[p];let best=null,w=3.2;
    for(const c of h){
      const x=art(c), gleich=h.filter(y=>art(y)===x).length;
      const v=x.sonder?x.sonder==='mond'?(h.some(y=>art(y).k==='wandel')?9:3):({horn:7,brand:6,puppe:5,klar:3}[x.sonder]??4)-(gleich>1?2:0):x.k==='ruf'?(gleich>1?1.5:8):x.k==='spion'?10:x.k==='heiler'?7:x.k==='horn'?6:x.k==='bund'?x.s*Math.min(gleich,2)+(gleich>1?2:0):x.k==='mut'?3:x.k==='raecher'?5:x.k==='wandel'?(h.some(y=>art(y).sonder==='mond')?8:x.s):x.s;
      if(v<w){w=v;best=c}
    }
    return best;
  }

  /* ================= Computer =================
     sicht(g,p) = was Spieler p wirklich wissen darf: fremde Handkarten und beide Stapel nur als Anzahl */
  const kopie=g=>({...g,deck:[g.deck[0].slice(),g.deck[1].slice()],hand:[g.hand[0].slice(),g.hand[1].slice()],grab:[g.grab[0].slice(),g.grab[1].slice()],
    feld:g.feld.map(f=>({n:f.n.slice(),f:f.f.slice(),b:f.b.slice()})),horn:[{...g.horn[0]},{...g.horn[1]}],wetter:{...g.wetter},leben:[...g.leben],erg:[...g.erg],passt:[...g.passt],chefWeg:[...g.chefWeg]});
  function sicht(g,p){
    const v=kopie(g);v.ich=p;v.zahl=[g.hand[1-p].length,g.deck[1-p].length];v.kennt=(g.gesehen?.[p]||[]).filter(c=>g.hand[1-p].includes(c));
    v.hand[1-p]=[];v.deck[1-p]=[];v.deck[p]=[...g.deck[p]].sort();                                          // eigener Stapel: welche Karten ja, Reihenfolge nein
    return v;
  }
  // Unbekanntes zufällig verteilen: der Gegner hat vermutlich so etwas wie das fertige Deck seines Volks
  function raten(v){
    const g=kopie(v), p=v.ich, q=1-p;misch(g.deck[p]);
    const weg={}, kennt=v.kennt||[];for(const c of [...kennt,...g.grab[q],...R.flatMap(r=>[...g.feld[q][r],...g.feld[p][r]])])if(c[c.indexOf('.')+1]==q){const a=art(c).art;weg[a]=(weg[a]||0)+1}
    let i=0;const topf=[];
    for(const [a,n] of Object.entries(DR_DECKS[g.v[q]].k))for(let k=weg[a]||0;k<n;k++)topf.push(`${a}.${q}z${i++}`);
    misch(topf);const [hh,d]=v.zahl, h=hh-kennt.length;
    while(topf.length<h+d)topf.push(`${g.v[q]}-${Object.keys(DR_VOLK[g.v[q]].karten)[3+(i%8)]}.${q}z${i++}`);
    g.hand[q]=[...kennt,...topf.slice(0,h)];g.deck[q]=topf.slice(h,h+d);
    return g;
  }
  // Was ist die Karte ungefähr wert, wenn man sie aufhebt?
  const nenn=c=>{const x=art(c);return x.sonder?{horn:10,brand:9,puppe:6,klar:7,mond:9}[x.sonder]??8:x.k==='spion'?-6:x.k==='bund'?x.s*1.7:x.k==='heiler'?x.s+6:x.k==='ruf'?x.s*2:x.k==='horn'?9:x.k==='brand'?x.s+4:x.k==='mut'?x.s+2:x.k==='raecher'?7:x.k==='wandel'?x.s+3:x.s};
  // Alle sinnvollen Züge (gleiche Karten nur einmal), ohne Passen
  function zuege(g){
    const p=g.dran, l=[], da=new Set();
    for(const c of g.hand[p]){
      const x=art(c);if(da.has(x.art))continue;da.add(x.art);
      if(x.k==='heiler'){
        const arten=new Map(holbar(g,p).map(y=>[art(y).art,y])), t=[...arten.values()].sort((a,b)=>Math.abs(nenn(b))-Math.abs(nenn(a))).slice(0,3);
        if(t.length)for(const y of t)l.push({t:'karte',c,r:'f'===x.r?'f':undefined,h:[y]});else l.push({t:'karte',c});
      }else if(x.sonder==='puppe'){const z=new Map(puppenZiel(g,p).map(y=>[art(y).art,y]));for(const y of z.values())if(art(y).k==='spion'||art(y).k==='heiler'||art(y).s>4||art(y).k==='brand')l.push({t:'karte',c,z:y})}
      else for(const r of wohin(g,p,c))l.push(r==='alle'?{t:'karte',c}:{t:'karte',c,r});
    }
    if(chefGeht(g,p)){
      const a=chefArt(g.v[p],g.chef[p]);
      if(a.startsWith('holt'))for(const w of chefWahl(g,p))l.push({t:'chef',w});
      else if(a==='klaut')for(const y of new Map(holbar(g,1-p).map(y=>[art(y).art,y])).values())l.push({t:'chef',h:[y]});
      else l.push({t:'chef'});
    }
    return l;
  }
  const abstand=(g,p)=>summe(g,p)-summe(g,1-p);
  /* Faustregeln: spielt ordentlich und schnell. So spielt „Mittel“, und so spielt „Schwer“ seine gedachten Partien zu Ende.
     z = Zufall in der Bewertung (0 = immer die beste) */
  function faust(g,z=0){
    const p=g.dran, q=1-p, D=abstand(g,p), l=zuege(g), h=g.hand[p].length, hq=g.hand[q].length||(g.zahl&&g.ich===p?g.zahl[0]:0);
    if(!l.length)return {t:'pass'};
    if(g.passt[q]&&D>0)return {t:'pass'};
    const muss=g.leben[p]===1, letzte=muss&&g.leben[q]===1;
    // Lohnt es sich, die Runde herzugeben oder mit Vorsprung aufzuhören?
    if(!g.passt[q]&&!letzte){
      const spion=l.some(m=>m.c&&art(m.c).k==='spion');
      if(!spion){
        if(D>=(g.runde===1?14:18)+hq*(muss?1.6:.7)-(h<4?4:0)&&(h<8||D>26))return {t:'pass'};
        if(!muss&&D<-24-h&&h<=8)return {t:'pass'};
        if(!muss&&h<=5&&D<-8)return {t:'pass'};
        if(!muss&&g.runde===1&&h<=6&&D>4)return {t:'pass'};
      }
    }
    let best=null,bw=-1e9,sieg=null,sw=1e9,plus=0;
    for(const m of l){
      const k=kopie(g);k.dran=p;zug(k,m);
      const e=k.phase==='zug'?abstand(k,p):(k.erg[k.erg.length-1][p]-k.erg[k.erg.length-1][q]);
      const n=m.t==='chef'?chefArt(g.v[p],g.chef[p])==='spaeht'?0:6:nenn(m.c), dazu=k.hand[p].length-h+1;                                          // Karten dazubekommen (Spion, Puppe)
      const gew=e-D;if(gew>0)plus+=gew;
      if(g.passt[q]&&e>0){const kost=n+(dazu>0?-5*dazu:0);if(kost<sw){sw=kost;sieg=m}}
      const w=gew-n*(letzte&&h<4?.15:.62)+dazu*6.5+(z?(Math.random()-.5)*z:0);
      if(w>bw){bw=w;best=m}
    }
    if(g.passt[q]){
      if(sieg&&(muss||sw<16||h>4))return sieg;
      if(!muss&&(plus<-D||D<-22))return {t:'pass'};
      if(!muss&&!sieg&&h<4)return {t:'pass'};
    }
    if(bw<-7&&!muss&&!g.passt[q]&&D>0)return {t:'pass'};
    return best;
  }
  // Wie gut steht das Ergebnis? 1 gewonnen, 0 verloren
  function zuEnde(g,p,z){
    for(let i=0;i<90;i++){
      if(g.phase==='rundenende'){if(g.sieger!==null)break;naechste(g);continue}
      if(g.phase!=='zug')break;
      if(!zug(g,faust(g,z)))zug(g,{t:'pass'});
    }
    return g.sieger===p?1:g.sieger===-1?.5:0;
  }
  /* „Schwer“: jeden Zug viele Male mit zufällig verteilten Karten zu Ende denken. Schwache Züge fallen früh heraus.
     Der Zug, den die Faustregeln wählen würden, bekommt einen kleinen Vorsprung: so zählt bei knappen Ergebnissen die Erfahrung */
  function rechne(v,ms){
    const p=v.ich, basis=raten(v), l=[...zuege({...basis,dran:p}),{t:'pass'}].map(m=>({m,n:0,s:0,vor:0})), bis=Date.now()+ms;
    if(l.length===1)return {m:l[0].m,e:.5,l};
    const tipp=JSON.stringify(faust({...v,dran:p},0)), wert=x=>x.s/x.n+x.vor;
    for(const x of l)if(JSON.stringify(x.m)===tipp)x.vor=.06;
    let rest=l;
    for(let lauf=1;lauf<600;lauf++){
      const g=raten(v);
      for(const x of rest){const k=kopie(g);x.n++;if(zug(k,x.m))x.s+=zuEnde(k,p,3)}
      if(lauf%10===0&&rest.length>2){rest.sort((a,b)=>wert(b)-wert(a));rest=rest.slice(0,Math.max(2,Math.ceil(rest.length*.65)))}
      if(Date.now()>bis)break;
    }
    rest.sort((a,b)=>wert(b)-wert(a));
    return {m:rest[0].m,e:rest[0].s/rest[0].n,l,n:rest[0].n};
  }
  // v = sicht(g,p). Gibt einen Zug zurück
  function computer(v,stufe,ms=900){
    const p=v.ich;
    if(stufe==='schwer')return rechne(v,ms).m;
    if(stufe==='mittel')return faust({...v,dran:p},2);
    // Leicht: passt zu spät, spielt oft irgendetwas
    const l=zuege(v);
    if(!l.length)return {t:'pass'};
    if(v.passt[1-p]&&abstand(v,p)>0)return {t:'pass'};
    if(!v.passt[1-p]&&v.leben[p]>1&&v.hand[p].length<5&&Math.random()<.45)return {t:'pass'};
    if(Math.random()<.4){const e=l.filter(m=>m.c&&!art(m.c).sonder);if(e.length)return e[Math.random()*e.length|0]}
    const m=faust({...v,dran:p},14);
    return m.t==='pass'&&Math.random()<.6?l[Math.random()*l.length|0]:m;
  }
  // Tipp von Karlo: bester Zug, geschätzte Siegchance und die Chance fürs Passen
  function rat(v){const r=rechne(v,700), ps=r.l.find(x=>x.m.t==='pass');return {m:r.m,e:r.e,pass:ps.n?ps.s/ps.n:0}}

  // Gespeicherten Stand prüfen: nur bekannte Karten und vollständige Felder
  function pruef(g){
    try{
      if(!g||![0,1].every(p=>Object.hasOwn(DR_VOLK,g.v[p])&&Object.hasOwn(DR_VOLK[g.v[p]].chefs,g.chef[p])))return null;
      const alle=[0,1].flatMap(p=>[...g.hand[p],...g.deck[p],...g.grab[p],...R.flatMap(r=>g.feld[p][r])]);
      if(!alle.every(c=>typeof c==='string'&&/^[a-z]+-[a-z]+\.[01]\d+$/.test(c)&&Object.hasOwn(DR_ART,c.split('.')[0]))||new Set(alle).size!==alle.length)return null;
      if(!['tausch','zug','rundenende','ende'].includes(g.phase)||![0,1].includes(g.dran)||!g.horn[1]||!g.wetter||!Array.isArray(g.erg))return null;
      return g;
    }catch(e){return null}
  }
  return {R,MIN,MAX_X,art,einheit,chefArt,deckPruef,neu,werte,reihe,summe,holbar,puppenZiel,chefGeht,chefWahl,gesperrt,istMond,wohin,erlaubt,zug,naechste,tausche,los,tauschRat,sicht,computer,rat,rechne,faust,kopie,pruef,besterToter};
})();
