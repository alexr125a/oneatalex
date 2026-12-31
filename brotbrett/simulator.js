/* Verbindet Programm (sprache.js) und Schaltung (strom.js): ein ganzes Board im Kleinen, ohne Anzeige.
   regler = was man mit der Hand bedient: {taster-id: 0|1, poti-id: 0..1, abstand-id: Zentimeter} */
class Simulator{
  constructor(teile,code,regler={}){
    this.teile=teile;this.regler=regler;this.pins={};this.toene={};this.text='';this.neu=true;this.spur={};
    if(code!=null)this.lauf=new Sprache.Lauf(Sprache.lesen(code),this.welt());
  }
  pin(n){return this.pins[n]??={art:0,an:0,pwm:null}}
  welt(){
    const S=this;
    return {
      modus(n,a){const p=S.pin(n);if(p.art!==a){p.art=a;S.neu=true}},
      schreib(n,v){const p=S.pin(n);if(p.an!==v||p.pwm!==null){p.an=v;p.pwm=null;S.neu=true;S.merk(n,v)}if(p.art!==1&&v)S.hinweis??=`Pin ${n} ist kein Ausgang. In setup fehlt pinMode(${n}, OUTPUT);`},
      pwm(n,v){const p=S.pin(n);if(!PWM_PINS.has(n))S.hinweis??=`Pin ${n>=14?'A'+(n-14):n} kann nicht dimmen. Das können nur die Pins mit ~ davor.`;if(!PWM_PINS.has(n)){v=v>127?255:0}if(p.pwm!==v||p.art!==1){p.art=1;p.pwm=v;p.an=+(v>0);S.neu=true;S.merk(n,v/255)}},
      lies(n){const p=S.pin(n);if(p.art===1)return p.an;const o=n<14?'D'+n:'A'+(n-14),r=S.rechne();if(!r.fest(o)&&p.art!==2){S.hinweis??=`Pin ${n} hängt in der Luft und liefert Zufallswerte. INPUT_PULLUP hilft.`;return +(Math.sin(S.lauf.t*.00013)*Math.sin(S.lauf.t*.0017)>.1)}return +(r.u(o)>2.5)},
      analog(n){const o='A'+(n-14),r=S.rechne();if(n<14)return 0;return r.fest(o)?Math.max(0,Math.min(1023,Math.floor(r.u(o)/5*1023.99))):Math.round(330+120*Math.sin(S.lauf.t*.000011)+40*Math.sin(S.lauf.t*.00019))},
      puls(n){                                          // Abstandssensor: Echo-Dauer in Mikrosekunden
        const r=S.rechne(),o=r.netz('D'+n);
        for(const t of S.teile)if(t.t==='abstand'&&r.netz(t.p[2])===o&&r.u(t.p[0])>4&&r.netz(t.p[3])==='GND'){
          const trig=Object.keys(S.pins).some(k=>S.pins[k].art===1&&r.netz('D'+k)===r.netz(t.p[1])&&S.lauf.t-(S.puls?.[k]??-1e9)<5000);
          if(trig)return Math.round((S.regler[t.id]??100)*58.3)}
        return 0},
      ton(n,hz,dauer){const p=S.pin(n);if(hz){p.art=1;S.toene[n]={hz,bis:dauer?S.lauf.t+dauer*1000:Infinity};if(p.pwm!==128){p.pwm=128;S.neu=true}S.spurTon?.push([S.lauf.t/1000,hz])}else if(S.toene[n]){delete S.toene[n];p.pwm=null;p.an=0;S.neu=true}},
      text(t){S.text=(S.text+t).slice(-4000)},
    };
  }
  merk(n,v){(this.puls??={});if(!v)this.puls[n]=this.lauf.t;(this.spur[n]??=[]).push([this.lauf.t/1000,v]);if(this.spur[n].length>600)this.spur[n].splice(0,200);this.beiSpur?.()}
  rechne(){if(this.neu||!this.erg){this.erg=Strom.rechnen(this.teile,this.pins,this.regler);this.neu=false;this.anders=true}return this.erg}
  stell(id,v){if(this.regler[id]!==v){this.regler[id]=v;this.neu=true}}
  tonEnde(){for(const n in this.toene)if(this.toene[n].bis<=this.lauf.t){delete this.toene[n];const p=this.pins[n];p.pwm=null;p.an=0;this.neu=true}}
  bis(us,max){this.lauf.bis(us,max);this.tonEnde()}
  zeile(){const r=this.lauf.zeile();this.tonEnde();return r}
  /* Welche Summer gerade tönen: {id: hz} */
  summer(){
    const r=this.rechne(),a={};
    for(const t of this.teile)if(t.t==='summer'){const n=Object.keys(this.toene).find(k=>r.netz('D'+k)===r.netz(t.p[0]));if(n&&r.netz(t.p[1])==='GND')a[t.id]=this.toene[n].hz;else if(!n&&r.u(t.p[0])-r.u(t.p[1])>2.5)a[t.id]=2300}
    return a;
  }
  wege(){
    const r=this.rechne(),l=[];
    for(const t of this.teile)if(t.t==='led'&&r.led[t.id]?.hell>.02){const s=Strom.weg(this.teile,t,this.pins,this.regler);if(s)l.push({schritte:s,hell:r.led[t.id].hell})}
    return l;
  }
}
const PWM_PINS=new Set([3,5,6,9,10,11]);
/* Ein Programm unsichtbar im Schnelldurchlauf prüfen (für die Aufgaben).
   hand = [[ms, {id: Wert}], …] = wann welcher Regler bewegt wird → {fehler, led:{id:[[ms,hell]…]}, text, ton, ms} */
function probe(teile,code,ms,hand=[],start={}){
  const aus={led:{},text:'',ton:[],ms};
  try{
    const S=new Simulator(teile,code,{...start}),L=S.lauf;S.spurTon=aus.ton;
    const schau=()=>{const r=S.rechne();for(const t of teile)if(t.t==='led'){const l=aus.led[t.id]??=[],h=Math.round((r.led[t.id]?.hell||0)*50)/50;if(!l.length||l.at(-1)[1]!==h)l.push([L.t/1000,h])}};
    const plan=[...hand];let runden=0;
    while(L.t<ms*1000&&runden++<4e5){
      while(plan.length&&plan[0][0]*1000<=L.t){const [,o]=plan.shift();for(const k in o)S.stell(k,o[k])}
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
