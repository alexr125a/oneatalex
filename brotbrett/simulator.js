/* Verbindet Programm (sprache.js) und Schaltung (strom.js): ein ganzes Board im Kleinen, ohne Anzeige.
   regler = was man mit der Hand bedient: {taster-id: 0|1, poti-id: 0..1, abstand-id: Zentimeter, ldr-id: 0..1, ntc-id: Grad, joystick-id: {x,y,k}, pir-id: 0|1} */
class Simulator{
  constructor(teile,code,regler={}){
    this.teile=teile;this.regler=regler;this.pins={};this.toene={};this.text='';this.neu=true;this.spur={};this.servos={};this.wachBis={};this.wach={};this.fragen=[];
    if(code!=null)this.lauf=new Sprache.Lauf(Sprache.lesen(code),this.welt());
  }
  pin(n){return this.pins[n]??={art:0,an:0,pwm:null}}
  welt(){
    const S=this;
    return {
      modus(n,a){const p=S.pin(n);if(!BOARD.pins.has(n))S.hinweis??=`Einen Pin ${n} gibt es an diesem Board nicht.`;else if(a&&BOARD.nurEin.has(n)){S.hinweis??=a===1?`Pin ${n} kann nur zuhören, nicht schalten.`:`Pin ${n} hat keinen inneren Widerstand. INPUT_PULLUP klappt hier nicht.`;a=0}if(p.art!==a){p.art=a;S.neu=true}},
      schreib(n,v){const p=S.pin(n);if(p.an!==v||p.pwm!==null){p.an=v;p.pwm=null;S.neu=true;S.merk(n,v)}if(p.art!==1&&v)S.hinweis??=`Pin ${n} ist kein Ausgang. In setup fehlt pinMode(${n}, OUTPUT);`},
      pwm(n,v){const p=S.pin(n);const kann=BOARD.pwm.has(n);if(!kann)S.hinweis??=BOARD.nurEin.has(n)?`Pin ${n} kann nur zuhören, nicht schalten.`:`Pin ${BOARD.name(n)} kann nicht dimmen. Das können nur die Pins mit ~ davor.`;if(!kann){v=v>127?255:0}if(p.pwm!==v||p.art!==1){p.art=1;p.pwm=v;p.an=+(v>0);S.neu=true;S.merk(n,v/255)}},
      lies(n){const p=S.pin(n);if(p.art===1)return p.an;const o=BOARD.ort(n),r=S.rechne();if(!r.fest(o)&&p.art!==2){S.hinweis??=`Pin ${n} hängt in der Luft und liefert Zufallswerte. INPUT_PULLUP hilft.`;return +(Math.sin(S.lauf.t*.00013)*Math.sin(S.lauf.t*.0017)>.1)}return +(r.u(o)>BOARD.an)},
      analog(n){const o=BOARD.ort(n),r=S.rechne(),m=BOARD.adc;if(!BOARD.analog.has(n)){if(BOARD.id==='esp')S.hinweis??=`Pin ${n} kann nicht messen. Nimm einen von 32 bis 39.`;return 0}
        if(S.funkt&&BOARD.keinWlan?.has(n)){S.hinweis??=`Solange das WLAN an ist, kann Pin ${n} nicht messen. Nimm einen von 32 bis 39.`;return 0}
        return r.fest(o)?Math.max(0,Math.min(m,Math.floor(r.u(o)/BOARD.volt*(m+.99)))):Math.round((330+120*Math.sin(S.lauf.t*.000011)+40*Math.sin(S.lauf.t*.00019))*(m+1)/1024)},
      puls(n){                                          // Abstandssensor: Echo-Dauer in Mikrosekunden
        const r=S.rechne(),o=r.netz(BOARD.ort(n));
        for(const t of S.teile)if(t.t==='abstand'&&r.netz(t.p[2])===o&&r.u(t.p[0])>4&&r.netz(t.p[3])==='GND'){
          const trig=Object.keys(S.pins).some(k=>S.pins[k].art===1&&r.netz(BOARD.ort(+k))===r.netz(t.p[1])&&S.lauf.t-(S.puls?.[k]??-1e9)<5000);
          if(trig)return Math.round((S.regler[t.id]??100)*58.3)}
        return 0},
      ton(n,hz,dauer){const p=S.pin(n);if(hz){p.art=1;S.toene[n]={hz,bis:dauer?S.lauf.t+dauer*1000:Infinity};if(p.pwm!==128){p.pwm=128;S.neu=true}S.spurTon?.push([S.lauf.t/1000,hz])}else if(S.toene[n]){delete S.toene[n];p.pwm=null;p.an=0;S.neu=true}},
      /* w = Winkel, null = losgelassen; n = null heißt: attach fehlt */
      servo(n,w){if(n==null){S.hinweis??='Der Servo weiß noch nicht, an welchem Pin er hängt. In setup fehlt attach.';return}if(w==null){delete S.servos[n];return}
        const p=S.pin(n);if(p.art!==1||p.pwm!==null||p.an){p.art=1;p.an=0;p.pwm=null;S.neu=true}if(S.servos[n]!==w){S.servos[n]=w;S.anders=true;S.spurServo?.push([S.lauf.t/1000,w])}},
      text(t){S.text=(S.text+t).slice(-4000)},
      /* WLAN (nur ESP32): gespielt, es gibt nur das Übungsnetz aus boards.js. Anmelden dauert knapp zwei Sekunden */
      funk(name,pass){S.funkt={ab:S.lauf.t+1.8e6,ok:name===WLAN.name&&pass===WLAN.pass};if(!S.funkt.ok)S.hinweis??=name!==WLAN.name?`Ein WLAN „${name}“ gibt es hier nicht. Das Übungsnetz heißt ${WLAN.name}.`:'Das Passwort stimmt nicht.'},
      verbunden(){return S.online()},
      /* Fragt gerade ein Handy nach einer Seite? → {pfad} oder nichts */
      frage(){return S.online()?S.fragen.shift():null},
      antwort(q,nr,art,text){if(q.fertig)return;q.fertig=true;S.beiAntwort?.(q,nr,art,text)},
    };
  }
  online(){return !!this.funkt?.ok&&this.lauf.t>=this.funkt.ab}
  /* Das Handy ruft eine Adresse auf, zum Beispiel „/“ oder „/an“ */
  ruf(pfad){this.fragen.push({pfad,ab:this.lauf.t})}
  merk(n,v){(this.puls??={});if(!v)this.puls[n]=this.lauf.t;(this.spur[n]??=[]).push([this.lauf.t/1000,v]);if(this.spur[n].length>600)this.spur[n].splice(0,200);this.beiSpur?.()}
  rechne(){if(this.neu||!this.erg){this.erg=Strom.rechnen(this.teile,this.pins,{...this.regler,...this.wach});this.neu=false;this.anders=true}return this.erg}
  stell(id,v){if(this.regler[id]!==v){this.regler[id]=v;this.neu=true}}
  tonEnde(){for(const n in this.toene)if(this.toene[n].bis<=this.lauf.t){delete this.toene[n];const p=this.pins[n];p.pwm=null;p.an=0;this.neu=true}this.wachen()}
  /* Bewegungsmelder: Nach einer Bewegung bleibt er noch drei Sekunden an, wie der echte */
  wachen(){for(const t of this.teile)if(t.t==='pir'){if(this.regler[t.id])this.wachBis[t.id]=this.lauf.t+3e6;const k='#'+t.id,an=this.lauf.t<(this.wachBis[t.id]??-1);if(this.wach[k]!==an){this.wach[k]=an;this.neu=true}}}
  bis(us,max){this.lauf.bis(us,max);this.tonEnde()}
  zeile(){const r=this.lauf.zeile();this.tonEnde();return r}
  /* Welche Summer gerade tönen: {id: hz} */
  summer(){
    const r=this.rechne(),a={};
    for(const t of this.teile)if(t.t==='summer'){const n=Object.keys(this.toene).find(k=>r.netz(BOARD.ort(+k))===r.netz(t.p[0]));if(n&&r.netz(t.p[1])==='GND')a[t.id]=this.toene[n].hz;else if(!n&&r.u(t.p[0])-r.u(t.p[1])>2.5)a[t.id]=2300}
    return a;
  }
  /* Winkel aller Servos, die Strom haben: {id: Grad} */
  winkel(){
    const r=this.rechne(),a={};
    for(const t of this.teile)if(t.t==='servo'&&r.netz(t.p[1])===r.netz(BOARD.fuenf)&&r.netz(t.p[0])==='GND'){const n=Object.keys(this.servos).find(k=>r.netz(BOARD.ort(+k))===r.netz(t.p[2]));if(n)a[t.id]=this.servos[n]}
    return a;
  }
  wege(){
    const r=this.rechne(),l=[];
    for(const t of this.teile)if(t.t==='led'&&r.led[t.id]?.hell>.02){const s=Strom.weg(this.teile,t,this.pins,this.regler);if(s)l.push({schritte:s,hell:r.led[t.id].hell})}
    else if(t.t==='rgb')for(const [f,i] of Strom.RGB){const h=r.led[t.id+'.'+f]?.hell||0;if(h>.02){const s=Strom.weg(this.teile,{id:t.id,p:[t.p[i],t.p[1]]},this.pins,this.regler);if(s)l.push({schritte:s,hell:h})}}
    return l;
  }
}
/* Ein Programm unsichtbar im Schnelldurchlauf prüfen (für die Aufgaben).
   hand = [[ms, {id: Wert}], …] = wann welcher Regler bewegt wird → {fehler, led:{id:[[ms,hell]…]}, text, ton, servo:[[ms,Winkel]…], handy:[[ms,Pfad,Nummer,Text]…], ms}
   Beim ESP32 darf in hand auch {handy:'/an'} stehen: Dann ruft das Handy diese Seite auf */
function probe(teile,code,ms,hand=[],start={}){
  const aus={led:{},text:'',ton:[],servo:[],handy:[],ms};
  try{
    const S=new Simulator(teile,code,{...start}),L=S.lauf;S.spurTon=aus.ton;S.spurServo=aus.servo;S.beiAntwort=(q,nr,art,text)=>aus.handy.push([L.t/1000,q.pfad,nr,text]);
    const ids=teile.flatMap(t=>t.t==='led'?[t.id]:t.t==='rgb'?[t.id,...Strom.RGB.map(f=>t.id+'.'+f[0])]:[]);
    const schau=()=>{const r=S.rechne();for(const id of ids){const l=aus.led[id]??=[],h=Math.round((r.led[id]?.hell||0)*50)/50;if(!l.length||l.at(-1)[1]!==h)l.push([L.t/1000,h])}};
    const plan=[...hand];let runden=0;
    while(L.t<ms*1000&&runden++<4e5){
      while(plan.length&&plan[0][0]*1000<=L.t){const [,o]=plan.shift();for(const k in o)k==='handy'?S.ruf(o[k]):S.stell(k,o[k])}
      const n=Math.min(ms*1000,(plan[0]?.[0]??ms)*1000);
      if(L.warte>0){const r=Math.min(L.warte,Math.max(1,n-L.t));L.t+=r;L.warte-=r}else{L.gen.next()}
      S.tonEnde();if(S.neu)schau();
    }
    schau();aus.text=S.text;aus.hinweis=S.hinweis;
  }catch(e){aus.fehler=e}
  return aus;
}
/* Verlauf einer LED als Abschnitte [{an, von, ms}], ohne den angebrochenen letzten */
function abschnitte(spur=[],grenze=.3){
  const r=[];for(const [t,h] of spur){const an=h>grenze;if(!r.length||r.at(-1).an!==an)r.push({an,von:t})}
  r.forEach((a,i)=>a.ms=(r[i+1]?.von??NaN)-a.von);return r.filter(a=>a.ms>5);
}
const hellBei=(spur=[],t)=>{let h=0;for(const [a,b] of spur)if(a<=t)h=b;return h};
