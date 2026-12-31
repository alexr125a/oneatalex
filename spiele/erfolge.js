/* Erfolge (Medaillen) und Statistikseite: #profil/erfolge und #profil/statistik. Aussehen: erfolge.css, Klassen beginnen mit er- und st2-.
   Ein Erfolg hat drei Ziele: Bronze, Silber, Gold. Gerechnet wird immer aus dem, was sowieso gespeichert ist (Lektionen, Statistik der Spiele),
   dazu zählt store.profil.werte, was es sonst nirgends gibt:
     werte = {seit:'JJJJ-MM-TT', on:{spiel:{n,w,l,u}} online, serie, beste Siege hintereinander, kette längste Reihe von Tagen, tage:{datum:[Partien, Siege]}, erfolge:{id:Stufe 1 bis 3, schon belohnt}}
   Erfolge.partie(…) ruft profil.js nach jeder gewerteten Partie auf, Erfolge.pruefe() nach allem, was einen Erfolg bringen kann.
   Neuer Erfolg: eine Zeile in LISTE. Die id nie ändern, sonst gäbe es die Münzen noch einmal */
const Erfolge=(()=>{
  const STUFE=['','Bronze','Silber','Gold'], LOHN=[0,10,25,50];
  const objekt=v=>!!v&&typeof v==='object'&&!Array.isArray(v), ganz=v=>Number.isFinite(v)&&v>0?Math.min(999999,Math.floor(v)):0;
  const tag=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const davor=(t,n=1)=>{const [j,m,d]=t.split('-').map(Number);return tag(new Date(j,m-1,d-n,12))};
  const N=SPIELE_LISTE.length, LEKTIONEN=SPIELE_LISTE.reduce((s,g)=>s+g.lektionen,0);

  /* ---------- Zahlen sammeln ---------- */
  // Alles zu einem Spiel: Zeilen [Name, {n,w,u}], dazu die Summe
  function spielZahlen(id){
    const D=store[id]||{}, W=Profil.stand().werte, z=[];
    if(D.played)z.push(['Übungsspiel',{n:ganz(D.played),w:ganz(D.won),u:null}]);
    for(const [v,name] of Object.entries(LEVEL_NAME)){const s=D.partie?.stats?.[v];if(s?.n)z.push([name,{n:ganz(s.n),w:ganz(s.w),u:ganz(s.u)}])}
    const b=Object.values(D.bullet?.stats||{}).reduce((a,x)=>({n:a.n+ganz(x.n),w:a.w+ganz(x.w),u:a.u+ganz(x.u)}),{n:0,w:0,u:0});if(b.n)z.push(['Bullet',b]);
    const o=W?.on[id];if(o?.n)z.push(['Mit Freunden',{n:o.n,w:o.w,u:o.u}]);
    return {id,zeilen:z,n:z.reduce((s,[,x])=>s+x.n,0),w:z.reduce((s,[,x])=>s+x.w,0),done:Math.min(eintrag(id).lektionen,Object.keys(D.done||{}).length),all:eintrag(id).lektionen};
  }
  const alle=()=>SPIELE_LISTE.map(g=>spielZahlen(g.id));
  function daten(){
    const p=Profil.stand(), l=alle(), on=Object.values(p.werte?.on||{}), e=store.schach?.partie?.elo, sieg=(g,name)=>g.zeilen.some(([n,x])=>n===name&&x.w);
    return {siege:l.reduce((s,g)=>s+g.w,0),lektionen:l.reduce((s,g)=>s+g.done,0),fertig:l.filter(g=>g.done>=g.all).length,spiele:l.filter(g=>g.w).length,schwer:l.filter(g=>sieg(g,'Schwer')).length,
      uebung:l.reduce((s,g)=>s+(g.zeilen.find(([n])=>n==='Übungsspiel')?.[1].w||0),0),serie:p.werte?.beste||0,kette:p.werte?.kette||0,online:on.reduce((s,x)=>s+x.n,0),onsieg:on.reduce((s,x)=>s+x.w,0),
      freunde:p.leute.filter(x=>x.da).length,besitz:p.besitz.length,elo:e?.n?e.r:0,bullet:l.find(g=>g.id==='schach').zeilen.find(([n])=>n==='Bullet')?.[1].w||0};
  }

  /* ---------- Die Erfolge ---------- [id, Name, Wert aus daten(), Ziele, Text mit % für das Ziel, Zeichnung 24×24] */
  const LISTE=[
    ['sieger','Sieger','siege',[1,25,100],['Gewinne deine erste Partie','Gewinne % Partien'],'<path d="M7 4h10v5a5 5 0 0 1-10 0ZM7 5.500H4c0 3 1 4.500 3.500 4.800M17 5.500h3c0 3-1 4.500-3.500 4.800M12 14v3M8.500 20h7M10 17h4v3h-4Z"/>'],
    ['serie','Siegesserie','serie',[3,5,10],['','Gewinne % Partien hintereinander'],'<path d="M12 21c-4 0-6.500-2.600-6.500-6 0-3 2-4.700 3.300-7 .6 1.500 1.200 2.200 2.200 2.700C11 7.500 12 5 14.500 3c0 4 4 6 4 11.500 0 3.900-2.600 6.500-6.500 6.500ZM12 21c-1.800 0-3-1.200-3-3s1.500-2.500 3-4.500c1.500 2 3 2.700 3 4.500s-1.200 3-3 3Z"/>'],
    ['schwer','Harte Nuss','schwer',[1,4,N],['Gewinne ein Spiel auf Schwer','Gewinne % verschiedene Spiele auf Schwer'],'<path d="m12 3 7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6ZM12 8v5M12 16v.2"/>'],
    ['vielseitig','Vielseitig','spiele',[2,6,N],['','Gewinne in % verschiedenen Spielen'],'<path d="M4 4h7v7H4ZM13 13h7v7h-7ZM16.500 3.500a3.500 3.500 0 1 1 0 7 3.500 3.500 0 0 1 0-7ZM7.500 13.500 11.300 20H3.700Z"/>'],
    ['schueler','Wissbegierig','lektionen',[5,40,LEKTIONEN],['','Schaffe % Lektionen'],'<path d="M12 7c-2-1.700-5-2-8-1.500v12c3-.5 6-.2 8 1.500 2-1.700 5-2 8-1.500v-12c-3-.5-6-.2-8 1.500ZM12 7v12"/>'],
    ['meister','Regelkenner','fertig',[1,4,N],['Schließ alle Lektionen eines Spiels ab','Schließ alle Lektionen von % Spielen ab'],'<path d="m3 9 9-4 9 4-9 4ZM7 11v5c3 2.300 7 2.300 10 0v-5M21 9v5.500"/>'],
    ['uebung','Karlos Liebling','uebung',[1,10,40],['Gewinne ein Übungsspiel mit Karlo','Gewinne % Übungsspiele mit Karlo'],'<path d="M12 20S4 15 4 9.500A4 4 0 0 1 12 8a4 4 0 0 1 8 1.500C20 15 12 20 12 20Z"/>'],
    ['treu','Dranbleiber','kette',[3,7,30],['','Spiel an % Tagen hintereinander'],'<path d="M5 6h14v14H5ZM5 10.500h14M9 3.500v4M15 3.500v4M9 15l2.200 2.200L15.500 13"/>'],
    ['online','Gesellig','online',[1,20,100],['Spiel eine Partie mit Freunden','Spiel % Partien mit Freunden'],'<path d="M9 11a3.300 3.300 0 1 0 0-6.600A3.300 3.300 0 0 0 9 11ZM2.500 20c0-4 2.500-6.500 6.500-6.500s6.500 2.500 6.500 6.500M15.500 4.800a3.300 3.300 0 0 1 0 6M17.500 14c2.600.8 4 3 4 6"/>'],
    ['onsieg','Rivale','onsieg',[1,10,50],['Gewinne eine Partie mit Freunden','Gewinne % Partien mit Freunden'],'<path d="m4 4 11 11M20 4 9 15M4 4v3M20 4v3M12.500 17.500l5-5M11.500 17.500l-5-5M16 16l4 4M8 16l-4 4"/>'],
    ['freunde','Freundeskreis','freunde',[1,3,6],['Nimm einen Freund in deine Liste auf','Hab % Freunde in deiner Liste'],'<path d="M8 13.500 5.500 11a3.500 3.500 0 0 1 5-5L12 7.500 13.500 6a3.500 3.500 0 0 1 5 5L12 18l-1.500-1.500M8 13.500l2.500 3"/>'],
    ['sammler','Sammler','besitz',[1,5,15],['Kauf dir etwas im Shop','Kauf dir % Dinge im Shop'],'<path d="M6 9h12l1 11H5ZM9 9V7a3 3 0 0 1 6 0v2M9.500 13a2.500 2.500 0 0 0 5 0"/>'],
    ['elo','Schachkopf','elo',[900,1100,1400],['','Erreiche Elo % im Schach'],'<path d="M8 20h9M9 17h7.500c.8-4 .5-9.500-4.500-12l-.5-1.500L9.700 6 6 11l1.500 2.500 3.500-1.500C11 14 9.500 15 9 17ZM11 7.500v.2"/>'],
    ['bullet','Blitzschnell','bullet',[1,10,40],['Gewinne eine Bullet-Partie im Schach','Gewinne % Bullet-Partien im Schach'],'<path d="M12 21a7.500 7.500 0 1 0 0-15 7.500 7.500 0 0 0 0 15ZM12 13.500 15 10M10 3h4M12 3v3M18 6.500l1.500 1.500"/>'],
  ].map(([id,name,wert,ziele,[erst,text],bild])=>({id,name,wert,ziele,bild,text:i=>(i===0&&erst||text).replace('%',ziele[i].toLocaleString('de-DE'))}));
  const stufe=(x,d)=>x.ziele.filter(z=>d[x.wert]>=z).length;
  const medaille=(x,s,cls='')=>`<span class="er-m er-s${s} ${cls}" aria-hidden="true"><svg viewBox="0 0 24 24">${x.bild}</svg></span>`;

  /* ---------- Zählen ---------- */
  const leer=()=>({seit:tag(),on:{},serie:0,beste:0,kette:0,tage:{},erfolge:null});
  function saubern(x){                                                       // für Profil.pruefen: nimmt nur, was wir kennen
    const w=leer();if(!objekt(x))return w;
    const datum=t=>typeof t==='string'&&/^\d{4}-\d\d-\d\d$/.test(t);
    if(datum(x.seit))w.seit=x.seit;
    for(const f of ['serie','beste','kette'])w[f]=ganz(x[f]);
    if(objekt(x.on))for(const {id} of SPIELE_LISTE)if(objekt(x.on[id])){const o=x.on[id], a=ganz(o.w), b=ganz(o.l), c=ganz(o.u);if(a+b+c)w.on[id]={n:a+b+c,w:a,l:b,u:c}}
    if(objekt(x.tage))for(const t of Object.keys(x.tage).filter(datum).sort().slice(-60))if(Array.isArray(x.tage[t]))w.tage[t]=[ganz(x.tage[t][0]),ganz(x.tage[t][1])];
    if(objekt(x.erfolge)){w.erfolge={};for(const e of LISTE)if([1,2,3].includes(x.erfolge[e.id]))w.erfolge[e.id]=x.erfolge[e.id]}
    return w;
  }
  function partie({spiel,level,erg}){                                        // profil.js, nach jeder gewerteten Partie
    const w=Profil.stand().werte, t=tag(), h=w.tage[t]||=[0,0];
    h[0]++;if(erg>0)h[1]++;
    w.serie=erg>0?w.serie+1:erg<0?0:w.serie;w.beste=Math.max(w.beste,w.serie);   // Unentschieden bricht die Serie nicht ab
    let k=0;for(let x=t;w.tage[x];x=davor(x))k++;w.kette=Math.max(w.kette,k);
    for(const x of Object.keys(w.tage).sort().slice(0,-60))delete w.tage[x];
    if(level==='online'&&eintrag(spiel)){const o=w.on[spiel]||={n:0,w:0,l:0,u:0};o.n++;o[erg>0?'w':erg<0?'l':'u']++}
    setTimeout(pruefe,900);                                                  // erst die Schluss-Seite, dann die Medaille
  }
  // Neue Medaillen suchen, Münzen gutschreiben, Bescheid geben. Beim allerersten Mal zählt der bisherige Fortschritt, dann gibt es EINE Meldung für alles
  function pruefe(){
    const p=Profil.stand(), w=p.werte, d=daten(), erst=!w.erfolge, neu=[];if(erst)w.erfolge={};
    let m=0;
    for(const x of LISTE){const s=stufe(x,d), alt=w.erfolge[x.id]||0;if(s>alt){let geld=0;for(let i=alt+1;i<=s;i++)geld+=LOHN[i];m+=geld;w.erfolge[x.id]=s;neu.push([x,s,geld])}}
    if(!neu.length){if(erst)save();return}
    p.muenzen=Math.min(999999,p.muenzen+m);save();
    if(neu.length>2||erst&&neu.length>1)melden(...neu.reduce((a,b)=>b[1]>a[1]?b:a).slice(0,2),`${neu.length} Medaillen`,erst?'Für alles, was du schon geschafft hast':neu.map(([x])=>x.name).join(', '),m);
    else neu.forEach(([x,s,geld])=>melden(x,s,x.name,`Medaille in ${STUFE[s]}`,geld));
  }
  const warten=[];let offen=false;
  function melden(...x){warten.push(x);if(!offen)naechste()}
  function naechste(){
    const x=warten.shift();if(!x){offen=false;return}
    offen=true;const [e,s,titel,text,m]=x, el=document.createElement('a');
    el.href='#profil/erfolge';el.className='er-toast';el.setAttribute('role','status');
    el.innerHTML=`${medaille(e,s)}<span><b>${titel}</b><small>${text}</small></span><span class="pf-geld">${Profil.muenze}<b>+${m}</b></span>`;
    document.body.append(el);
    anim(el,[{transform:'translateY(-90px)',opacity:0},{transform:'translateY(6px)',opacity:1,offset:.7},{transform:'none',opacity:1}],460);
    anim(el.firstChild,[{transform:'rotateY(-180deg) scale(.6)'},{transform:'none'}],700,200);
    const zu=()=>{if(!el.isConnected)return;const fertig=()=>{el.remove();naechste()};if(calm.matches)return fertig();el.style.pointerEvents='none';el.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-40px)'}],{duration:240,fill:'forwards'}).onfinish=fertig};
    el.onclick=zu;setTimeout(zu,3600);
  }

  /* ---------- Seiten ---------- */
  const zahl=n=>n.toLocaleString('de-DE');
  const stand=()=>{const d=daten();return LISTE.reduce((s,x)=>s+stufe(x,d),0)};
  function seite(){
    const d=daten();
    const karte=x=>{const s=stufe(x,d), i=Math.min(s,2), wert=Math.min(d[x.wert],x.ziele[i]), von=x.id==='elo'?800:0;
      return `<li class="card er-karte${s?'':' er-zu'}">${medaille(x,s)}<div><b>${x.name}</b><p>${x.text(i)}</p>
        ${s===3?'<small class="er-fertig">Geschafft, Gold</small>':`<span class="bar" role="img" aria-label="${zahl(wert)} von ${zahl(x.ziele[i])}"><i style="transform:scaleX(${Math.max(0,Math.min(1,(wert-von)/(x.ziele[i]-von)))})"></i></span><small>${zahl(wert)} von ${zahl(x.ziele[i])}<span>${STUFE[i+1]}: +${LOHN[i+1]} Münzen</span></small>`}</div></li>`};
    return `<div class="pf-seite er-seite"><div class="pf-kopf"><div><h2>Erfolge</h2><p>${stand()} von ${LISTE.length*3} Medaillen</p></div></div>
      <ul class="er-liste">${LISTE.map(karte).join('')}</ul></div>`;
  }

  function statistik(){
    const W=Profil.stand().werte, l=alle(), n=l.reduce((s,g)=>s+g.n,0), w=l.reduce((s,g)=>s+g.w,0), gespielt=l.filter(g=>g.n).sort((a,b)=>b.n-a.n), nie=l.filter(g=>!g.n), les=l.reduce((s,g)=>s+g.done,0);
    const kachel=(z,t)=>`<div class="card st2-k"><b>${z}</b><span>${t}</span></div>`;
    const tage=Array.from({length:14},(_,i)=>davor(tag(),13-i)), max=Math.max(3,...tage.map(t=>W.tage[t]?.[0]||0)), wt=t=>{const [j,m,d]=t.split('-').map(Number);return ['So','Mo','Di','Mi','Do','Fr','Sa'][new Date(j,m-1,d).getDay()]};
    const partien=n=>n===1?'1 Partie':`${zahl(n)} Partien`;
    const balken=x=>`<span class="st2-b" aria-hidden="true"><i style="width:${x.w/x.n*100}%"></i></span>`;
    return `<div class="pf-seite st2"><div class="pf-kopf"><div><h2>Statistik</h2><p>Alles, was du bisher gespielt hast.</p></div></div>
      <div class="st2-kacheln">${kachel(zahl(n),n===1?'Partie':'Partien')}${kachel(zahl(w),w===1?'Sieg':'Siege')}${kachel(n?Math.round(w/n*100)+' %':'–','gewonnen')}${kachel(zahl(W.beste),'Siege am Stück')}</div>
      <div class="card st2-tage"><h3>Letzte 14 Tage</h3><div class="st2-s">${tage.map((t,i)=>{const [a,b]=W.tage[t]||[0,0];return `<div aria-label="${wt(t)}, ${t.slice(8)}.${t.slice(5,7)}.: ${partien(a)}, ${b} gewonnen" role="img" title="${partien(a)}, ${b} gewonnen"><em>${a||''}</em><i style="height:${a/max*100}%"></i><span class="${i===13?'heute':''}">${wt(t)}</span></div>`}).join('')}</div>
        <p class="hint">Partien pro Tag, gezählt seit ${W.seit.split('-').reverse().join('.')}</p></div>
      <div class="card st2-spiele"><h3>Deine Spiele</h3>${gespielt.length?gespielt.map(g=>`<details><summary><span class="g-ico" aria-hidden="true">${eintrag(g.id).icon}</span><span class="st2-t"><b>${eintrag(g.id).name}</b><small>${partien(g.n)}, ${zahl(g.w)} gewonnen</small>${balken(g)}</span><strong>${Math.round(g.w/g.n*100)} %</strong></summary>
          <ul>${g.zeilen.map(([name,x])=>`<li><span>${name}</span><span>${zahl(x.w)} von ${zahl(x.n)} gewonnen${x.u?`, ${x.u} unentschieden`:''}</span></li>`).join('')}<li><span>Lektionen</span><span>${g.done} von ${g.all}</span></li></ul></details>`).join(''):'<p>Noch keine Partie gespielt. Sobald du eine beendest, steht sie hier.</p>'}
        ${gespielt.length&&nie.length?`<p class="hint">Noch nicht gespielt: ${nie.map(g=>eintrag(g.id).name).join(', ')}</p>`:''}</div>
      <div class="card st2-lern"><h3>Lernen</h3><p>${les} von ${LEKTIONEN} Lektionen geschafft</p><span class="bar"><i style="transform:scaleX(${les/LEKTIONEN})"></i></span></div>
      <a class="card play-card" href="#profil/freunde"><span class="g-txt"><b>Gegen deine Freunde</b><span>Wer wie oft gewonnen hat</span></span><span class="go" aria-hidden="true">→</span></a></div>`;
  }
  return {partie,pruefe,saubern,seite,statistik,stand,anzahl:LISTE.length*3};
})();
