/* Der Stromkreis für Alex’ Brotbrett: Welche Löcher hängen zusammen, und wie viel Strom fließt wo?
   Nur Rechnen, keine Anzeige, deshalb einzeln testbar.
   Orte heißen wie auf dem echten Brett: „a14“ (Reihe a, Spalte 14), „+3“/„-3“ (Stromschienen), am Board „D13“, „A0“, „5V“, „3V3“, „VIN“, „GND1“ bis „GND3“ …
   Bauteile: {t:Art, p:[Orte], …} – Reihenfolge der Orte (kabel und widerstand: egal):
     led [plus, minus] · summer [plus, minus] · poti [links, Mitte, rechts] · taster [links unten, links oben, rechts unten, rechts oben] · abstand [VCC, Trig, Echo, GND]
     rgb [Rot, Minus (langes Bein), Grün, Blau] · ldr (Lichtsensor) und ntc (Temperaturfühler): egal · joystick [GND, 5V, VRx, VRy, SW] · pir (Bewegungsmelder) [VCC, OUT, GND] · servo [GND, 5V, Signal] */
const Strom=(()=>{
  const FARBE={rot:2,gelb:2.1,gruen:2.2,blau:3};        // so viel Spannung „verbraucht“ eine LED
  const RGB=[['r',0,2],['g',2,3],['b',3,3]];             // Farbe, Nummer des Beins, Spannung
  /* Widerstand der Sensoren: Licht 0 bis 1 (dunkel 100 k, hell 1 k), Temperatur in Grad (10 k bei 25 Grad) */
  const ohmLicht=x=>1000*100**(1-x),ohmWarm=c=>1e4*Math.exp(3950*(1/(c+273.15)-1/298.15));
  const R_PIN=25,R_LED=12,MIN=1e-9;
  /* Knoten eines Ortes, ohne Kabel: Die fünf Löcher einer Spalte sind im Brett verbunden */
  const knoten=o=>{
    if(o.startsWith('GND'))return 'GND';
    if(o[0]==='+'||(o[0]==='-'))return o[0];
    const m=/^([a-j])(\d+)$/.exec(o);if(m)return (m[1]<='e'?'u':'o')+m[2];
    return o;
  };
  /* Kabel verbinden Knoten: danach zeigt netz(ort) für alles Verbundene denselben Namen */
  function verbinden(teile){
    const v={},f=k=>{while(v[k]&&v[k]!==k)k=v[k];return k},zu=(a,b)=>{a=f(a);b=f(b);if(a!==b){if(b==='GND')[a,b]=[b,a];v[b]=a}};
    for(const t of teile){
      if(t.t==='kabel')zu(knoten(t.p[0]),knoten(t.p[1]));
      if(t.t==='taster'){zu(knoten(t.p[0]),knoten(t.p[1]));zu(knoten(t.p[2]),knoten(t.p[3]))}   // je zwei Beine sind immer verbunden
    }
    return o=>f(knoten(o));
  }
  /* Strecken mit Widerstand: [netz a, netz b, Ohm] */
  function strecken(teile,netz,regler){
    const l=[];
    for(const t of teile){
      const n=t.p.map(netz);
      if(t.t==='widerstand')l.push([n[0],n[1],t.ohm||220]);
      if(t.t==='taster'&&regler[t.id])l.push([n[0],n[2],.05]);
      if(t.t==='poti'){const x=Math.min(.9999,Math.max(.0001,regler[t.id]??.5));l.push([n[0],n[1],1e4*x],[n[1],n[2],1e4*(1-x)])}
      if(t.t==='summer')l.push([n[0],n[1],150]);
      if(t.t==='abstand')l.push([n[0],n[3],400]);
      if(t.t==='ldr')l.push([n[0],n[1],ohmLicht(regler[t.id]??.5)]);
      if(t.t==='ntc')l.push([n[0],n[1],ohmWarm(regler[t.id]??22)]);
      if(t.t==='joystick'){const j=regler[t.id]||{x:.5,y:.5},x=Math.min(.9999,Math.max(.0001,j.x)),y=Math.min(.9999,Math.max(.0001,j.y));l.push([n[0],n[2],1e4*x],[n[2],n[1],1e4*(1-x)],[n[0],n[3],1e4*y],[n[3],n[1],1e4*(1-y)]);if(j.k)l.push([n[4],n[0],.05])}
      if(t.t==='pir')l.push([n[0],n[2],5000]);
      if(t.t==='servo')l.push([n[0],n[1],500]);
    }
    return l;
  }
  /* Gleichungen lösen (Gauß) */
  function gauss(A,b){
    const n=b.length;
    for(let i=0;i<n;i++){
      let p=i;for(let j=i+1;j<n;j++)if(Math.abs(A[j][i])>Math.abs(A[p][i]))p=j;
      if(p!==i){[A[i],A[p]]=[A[p],A[i]];[b[i],b[p]]=[b[p],b[i]]}
      for(let j=i+1;j<n;j++){const f=A[j][i]/A[i][i];if(!f)continue;for(let k=i;k<n;k++)A[j][k]-=f*A[i][k];b[j]-=f*b[i]}
    }
    for(let i=n-1;i>=0;i--){for(let k=i+1;k<n;k++)b[i]-=A[i][k]*b[k];b[i]/=A[i][i]}
    return b;
  }
  /* quellen: [[netz, Volt, Ohm]] */
  function loesen(teile,netz,regler,quellen){
    const str=strecken(teile,netz,regler),leds=teile.filter(t=>!t.hin).flatMap(t=>t.t==='led'?[{id:t.id,a:netz(t.p[0]),k:netz(t.p[1]),v:FARBE[t.farbe]||2,an:false}]:t.t==='rgb'?RGB.map(([f,i,v])=>({id:t.id+'.'+f,a:netz(t.p[i]),k:netz(t.p[1]),v,an:false})):[]);
    const namen=[...new Set([...str.flatMap(s=>[s[0],s[1]]),...leds.flatMap(l=>[l.a,l.k]),...quellen.map(q=>q[0])])].filter(n=>n!=='GND'),nr=Object.fromEntries(namen.map((n,i)=>[n,i]));
    let U;const u=n=>n==='GND'?0:U[nr[n]]??0;
    for(let runde=0;runde<2*leds.length+2;runde++){
      const A=namen.map(()=>new Float64Array(namen.length)),b=new Float64Array(namen.length);
      const leit=(x,y,g)=>{const i=nr[x],j=nr[y];if(x!=='GND')A[i][i]+=g;if(y!=='GND')A[j][j]+=g;if(x!=='GND'&&y!=='GND'){A[i][j]-=g;A[j][i]-=g}};
      const rein=(x,i)=>{if(x!=='GND')b[nr[x]]+=i};
      namen.forEach((_,i)=>A[i][i]+=MIN);
      for(const [x,y,r] of str)if(x!==y)leit(x,y,1/r);
      for(const [n,v,r] of quellen)if(n!=='GND'){A[nr[n]][nr[n]]+=1/r;b[nr[n]]+=v/r}
      for(const l of leds)if(l.an&&l.a!==l.k){leit(l.a,l.k,1/R_LED);rein(l.a,l.v/R_LED);rein(l.k,-l.v/R_LED)}
      U=gauss(A,b);
      // Eine LED ist eine Diode: Sie leitet erst ab ihrer Spannung. Immer nur eine umschalten, sonst pendelt es
      let w=null,g=1e-6;
      for(const l of leds){const d=u(l.a)-u(l.k)-l.v,x=l.an?-d:d;if(x>g){g=x;w=l}}
      if(!w)break;w.an=!w.an;
    }
    return {u,leds:new Map(leds.map(l=>[l.id,l.an?Math.max(0,(u(l.a)-u(l.k)-l.v)/R_LED):0]))};
  }
  /* Alles auf einmal. pins: {nr:{art:0 Eingang|1 Ausgang|2 Eingang mit Pull-up, an:0|1, pwm:0..255|null}}, an = Board hat Strom
     regler['#'+id] = der Bewegungsmelder meldet gerade etwas
     → {u(ort), fest(ort) (hängt an etwas, sonst schwebt der Eingang), led:{id:{ma,hell}} (RGB-LED zusätzlich id.r, id.g, id.b), warnung, summer:{id:pin}} */
  function rechnen(teile,pins={},regler={},an=true){
    const netz=verbinden(teile),grund=[],pwm=[];
    if(an){
      for(const [o,v,r] of BOARD.quellen)grund.push([netz(o),v,r]);
      for(const nr in pins){
        const p=pins[nr],n=netz(BOARD.ort(+nr));
        if(p.art===1){if(p.pwm!=null&&p.pwm>0&&p.pwm<255)pwm.push([n,p.pwm/255]);else grund.push([n,(p.pwm!=null?p.pwm===255:p.an)?BOARD.volt:0,R_PIN])}
        else if(p.art===2)grund.push([n,BOARD.volt,BOARD.pull]);
      }
      for(const t of teile)if(t.t==='pir'&&netz(t.p[0])===netz(BOARD.fuenf)&&netz(t.p[2])==='GND')grund.push([netz(t.p[1]),regler['#'+t.id]?3.3:0,1000]);
    }
    const benutzt=new Set(teile.flatMap(t=>t.p.map(netz))),q0=grund.filter(q=>q[0]==='GND'||benutzt.has(q[0]));
    // Gedimmte Pins schalten blitzschnell an und aus: jeden Abschnitt einzeln rechnen und nach Dauer gewichten
    const grenzen=[...new Set([0,...pwm.map(p=>p[1]),1])].sort((a,b)=>a-b),led={};let erste,strom5=0;
    for(let i=0;i<grenzen.length-1;i++){
      const von=grenzen[i],d=grenzen[i+1]-von,quellen=[...q0,...pwm.map(([n,x])=>[n,von<x?BOARD.volt:0,R_PIN])],r=loesen(teile,netz,regler,quellen);
      erste??=r;
      for(const [id,s] of r.leds){const x=led[id]??={ma:0,hell:0};x.ma=Math.max(x.ma,s*1000);x.hell+=d*Math.min(1,Math.pow(s/.013,.6))}
      for(const [n,v,ohm] of quellen)strom5=Math.max(strom5,Math.abs(v-r.u(n))/ohm*(ohm<2?1:0));
    }
    for(const t of teile)if(t.t==='rgb'){const l=RGB.map(([f])=>led[t.id+'.'+f]||{ma:0,hell:0});led[t.id]={ma:Math.max(...l.map(x=>x.ma)),hell:Math.max(...l.map(x=>x.hell)),rgb:l.map(x=>x.hell)}}
    // Hängt ein Ort an etwas Festem (Strom, Masse, Ausgang)? Sonst „schwebt“ er und liefert Zufallswerte
    const fest=new Set(['GND',...grund.map(q=>q[0]),...pwm.map(q=>q[0])]);
    for(let neu=true;neu;){neu=false;for(const [a,b] of strecken(teile,netz,regler))if(fest.has(a)!==fest.has(b)){fest.add(a);fest.add(b);neu=true}}
    // Warnungen, die auch am echten Board wichtig sind
    let warnung=null;
    const gegen=grund.some(q=>q[0]==='GND'&&q[1]>1&&q[2]<100)||pwm.some(p=>p[0]==='GND');
    if(an&&BOARD.quellen.some(q=>netz(q[0])==='GND'))warnung={art:'kurz',t:'Kurzschluss! Plus und Minus sind direkt verbunden.'};
    else if(gegen)warnung={art:'kurz',t:'Kurzschluss! Ein eingeschalteter Pin hängt direkt an GND.'};
    else if(strom5>1)warnung={art:'kurz',t:'Kurzschluss! Hier fließt viel zu viel Strom.'};
    else for(const t of teile)if((t.t==='led'||t.t==='rgb')&&(led[t.id]?.ma||0)>35){warnung={art:'led',id:t.id,ma:Math.round(led[t.id].ma),t:'Zu viel Strom für die LED. Es fehlt ein Widerstand.'};break}
    // Der ESP32 verträgt an seinen Pins nur 3,3 Volt
    if(an&&!warnung&&BOARD.max)for(const o of new Set(teile.flatMap(t=>t.p)))if(o[0]==='D'&&erste.u(netz(o))>BOARD.max){warnung={art:'volt',t:`Zu viel Spannung! An Pin ${BOARD.nr(o)} liegen fast ${Math.round(erste.u(netz(o)))} Volt an, er verträgt nur 3,3.`};break}
    return {netz,led,warnung,u:o=>erste.u(netz(o)),fest:o=>fest.has(netz(o))};
  }

  /* Der Weg des Stroms durch eine leuchtende LED oder einen Summer, für die wandernden Punkte.
     Gesucht wird der kürzeste Weg von der Quelle (Pin an, 5V) zum Plus-Bein und vom Minus-Bein zu GND.
     → Liste von Schritten {art:'kabel'|'brett'|'teil', von, nach, id} */
  function weg(teile,verb,pins,regler){
    const nachbarn=new Map(),punkt=(a,b,x)=>{for(const [v,n] of [[a,b],[b,a]]){if(!nachbarn.has(v))nachbarn.set(v,[]);nachbarn.get(v).push({von:v,nach:n,...x})}};
    const orte=[...new Set(teile.flatMap(t=>t.p))],gruppe={};
    for(const o of orte)(gruppe[knoten(o)]??=[]).push(o);
    for(const g in gruppe){const l=gruppe[g];if(g==='GND')continue;for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++)punkt(l[i],l[j],{art:'brett'})}
    for(const t of teile){
      if(t.t==='kabel'||t.t==='widerstand')punkt(t.p[0],t.p[1],{art:t.t==='kabel'?'kabel':'teil',id:t.id});
      if(t.t==='taster'){punkt(t.p[0],t.p[1],{art:'teil',id:t.id});punkt(t.p[2],t.p[3],{art:'teil',id:t.id});if(regler[t.id])punkt(t.p[0],t.p[2],{art:'teil',id:t.id})}
      if((t.t==='led'&&!t.hin||t.t==='summer')&&t.id!==verb.id&&t.p)punkt(t.p[0],t.p[1],{art:'teil',id:t.id,ventil:t.p[0]});
    }
    const quelle=o=>/^(5V|3V3|VIN)$/.test(o)||(/^[DA]\d+$/.test(o)&&(p=>p&&p.art===1&&(p.pwm!=null?p.pwm>0:p.an))(pins[BOARD.nr(o)]));
    const masse=o=>o.startsWith('GND')||(/^[DA]\d+$/.test(o)&&(p=>p&&p.art===1&&!(p.pwm!=null?p.pwm>0:p.an))(pins[BOARD.nr(o)]));
    const suche=(start,ziel,rueck)=>{
      const her=new Map([[start,null]]),q=[start];
      while(q.length){const o=q.shift();if(ziel(o)){const l=[];let x=o;while(her.get(x)){const k=her.get(x);l.push(k);x=k.von}return rueck?l.map(k=>({...k,von:k.nach,nach:k.von})):l.reverse()}
        for(const k of nachbarn.get(o)||[])if(!her.has(k.nach)&&!(k.ventil&&(rueck?k.nach:k.von)!==k.ventil)){her.set(k.nach,k);q.push(k.nach)}}
      return null;
    };
    const hin=suche(verb.p[0],quelle,true),zur=suche(verb.p[1],masse,false);
    return hin&&zur?[...hin,{art:'teil',id:verb.id,von:verb.p[0],nach:verb.p[1]},...zur]:null;
  }
  return {rechnen,weg,knoten,verbinden,FARBE,RGB};
})();
