/* Das Programm auf dem Bildschirm: bunte Zeilen, aktuelle Zeile, Fehler, Werte zum Antippen, Lücken.
   Absichtlich kein eigener Texteditor: Zum freien Tippen gibt es ein normales Eingabefeld (tippen()). */
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LUECKE=/⟦(.*?)⟧/g,gefuellt=c=>c.replace(LUECKE,'$1');
/* Wort im Programm antippen → kurze Erklärung. Neue Befehle hier ergänzen */
const WOERTER={
  setup:'läuft genau einmal, wenn das Board startet.',loop:'läuft danach immer wieder von vorne.',void:'heißt: Dieser Teil gibt keine Antwort zurück.',
  pinMode:'legt fest, was ein Pin macht: schalten oder zuhören.',digitalWrite:'schaltet einen Pin an oder aus.',digitalRead:'fragt einen Pin: HIGH oder LOW?',analogRead:'misst die Spannung an einem Pin, von 0 bis 1023.',analogWrite:'dimmt einen Pin, von 0 (aus) bis 255 (ganz hell).',
  delay:'wartet. 1000 sind eine Sekunde.',delayMicroseconds:'wartet winzig kurz. Eine Million sind eine Sekunde.',map:'rechnet eine Zahl in einen anderen Bereich um.',tone:'spielt einen Ton. Die zweite Zahl ist die Tonhöhe.',noTone:'beendet den Ton.',pulseIn:'misst, wie lange ein Signal dauert.',
  include:'holt eine Bibliothek dazu: eine Sammlung fertiger Befehle.',Servo:'ist die Bibliothek für Servomotoren. So gibst du deinem Servo auch einen Namen.',attach:'sagt dem Servo, an welchem Pin er hängt.',write:'dreht den Servo auf einen Winkel von 0 bis 180 Grad.',read:'fragt den Servo nach seinem Winkel.',detach:'lässt den Servo los.',
  Serial:'ist die Verbindung zum Computer.',begin:'öffnet die Verbindung.',print:'schreibt und bleibt in der Zeile.',println:'schreibt und springt in die nächste Zeile.',
  HIGH:'heißt an: 5 Volt.',LOW:'heißt aus: 0 Volt.',OUTPUT:'heißt Ausgang: Der Pin schaltet etwas.',INPUT:'heißt Eingang: Der Pin hört zu.',INPUT_PULLUP:'heißt Eingang für Taster: Ohne Druck steht der Pin auf HIGH.',
  int:'heißt ganze Zahl. So legst du eine Variable an.',bool:'merkt sich nur Ja oder Nein.',true:'heißt Ja, das stimmt.',false:'heißt Nein, das stimmt nicht.',
  if:'heißt wenn: Der Teil darunter läuft nur, wenn die Klammer stimmt.',else:'heißt sonst: Der Teil läuft, wenn die Klammer nicht stimmt.',for:'wiederholt einen Teil und zählt dabei mit.',while:'heißt solange: wiederholt, bis die Klammer nicht mehr stimmt.',return:'gibt das Ergebnis zurück.',
  '==':'heißt „ist gleich“ und vergleicht zwei Werte.','=':'legt einen Wert in eine Variable.','<':'heißt kleiner als.','>':'heißt größer als.','<=':'heißt kleiner oder gleich.','>=':'heißt größer oder gleich.','++':'zählt um eins hoch.','--':'zählt um eins herunter.',
  ';':'Der Strichpunkt beendet einen Befehl.','{':'Die geschweifte Klammer öffnet einen Teil. Alles bis zur schließenden gehört dazu.','}':'Hier endet der Teil.'};
/* Beim ESP32 stimmen ein paar Zahlen nicht mehr */
const WOERTER_ESP={HIGH:'heißt an: 3,3 Volt.',analogRead:'misst die Spannung an einem Pin, von 0 bis 4095.',include:'holt eine Sammlung fertiger Befehle dazu.',begin:'startet die Verbindung.',
  WiFi:'ist das WLAN-Teil im ESP32.',status:'fragt: Steht die Verbindung schon?',WL_CONNECTED:'heißt: verbunden.',localIP:'ist die Adresse, die das Board im WLAN bekommen hat.',
  WebServer:'ist ein kleiner Server. Er wartet darauf, dass jemand eine Seite aufruft.',on:'legt fest, welcher Befehl zu welcher Adresse gehört.',send:'schickt die Antwort an das Handy.',handleClient:'schaut nach, ob gerade jemand etwas aufruft.',String:'heißt Text. So legst du eine Variable für Text an.',float:'heißt Kommazahl.'};
const wort=w=>BOARD.id==='esp'&&WOERTER_ESP[w]||(Object.hasOwn(WOERTER,w)?WOERTER[w]:null);
const wortText=w=>wort(w)&&(/^[;{}]$/.test(w)?wort(w):`<b class="mono">${esc(w)}</b> ${wort(w)}`);
const dazuW=w=>wort(w)?` data-w="${esc(w)}"`:'';
function faerben(t){
  if(/^\W+$/.test(t)&&!/^["/]/.test(t))return `<i class="o"${dazuW(t)}>${esc(t)}</i>`;
  return t.replace(/(\/\/.*)|("(?:[^"\\]|\\.)*"?)|\b(\d[\w.]*)\b|\b([A-Za-z_]\w*)\b/g,(g,k,s,z,n)=>k?`<i class="c">${esc(k)}</i>`:s?`<i class="s">${esc(s)}</i>`:z?`<i class="z">${z}</i>`:
    n in BOARD.konst||n==='true'||n==='false'?`<i class="w"${dazuW(n)}>${n}</i>`:Sprache.TYPEN.has(n)||Sprache.WORTE.has(n)?`<i class="k"${dazuW(n)}>${n}</i>`:`<i class="f"${dazuW(n)}>${n}</i>`);
}
/* Text einfärben, ohne Zeichen wie < zu verlieren: erst zerlegen, dann einzeln umwandeln */
const bunt=t=>t.split(/(\/\/.*|"(?:[^"\\]|\\.)*"?|\w+(?:\.\d+)?|==|!=|<=|>=|\+\+|--|[=<>;{}])/).map((x,i)=>i%2?faerben(x):esc(x)).join('');
class CodeBlick{
  /* an = {tippWert(von,bis,text), tippZeile(nr), tippWort(wort), tippTeil(nr)} */
  constructor(host,an={}){this.zl=[];this.host=host;this.an=an;host.classList.add('code');
    host.addEventListener('click',e=>{
      const w=e.target.closest('[data-von]'),l=e.target.closest('[data-l]'),z=e.target.closest('.zl');
      if(w)return this.an.tippWert?.(+w.dataset.von,+w.dataset.bis,w.textContent);
      if(l)return this.an.tippLuecke?.(+l.dataset.l);
      const te=e.target.closest('[data-teil]');if(te)return this.an.tippTeil?.(+te.dataset.teil);
      const wo=e.target.closest('[data-w]');if(wo&&this.an.tippWort){this.host.querySelector('.wort-an')?.classList.remove('wort-an');wo.classList.add('wort-an');this.an.tippWort(wo.dataset.w)}
      if(z)this.an.tippZeile?.(+z.dataset.n)})}
  /* stellen: [[von,bis]…] grüne Werte · alles: jede Zahl und jedes Festwort ist antippbar · luecken: [Text|null …]
     teile: [{s:'Stück'} | {z:[erste,letzte Zeile]}] = Stücke zum Antippen */
  zeig(code,{stellen=[],alles=false,luecken=null,teile=[]}={}){
    this.code=code;const orte=[...stellen];let ab=0;
    teile.forEach((t,k)=>{if(t.s){const v=code.indexOf(t.s,ab);ab=v+t.s.length;orte.push([v,ab,false,k])}});
    if(alles)for(const m of code.matchAll(/\/\/.*|"[^"\n]*"|\b(\d+(?:\.\d+)?|HIGH|LOW|OUTPUT|INPUT_PULLUP|INPUT)\b/g))if(m[1])orte.push([m.index,m.index+m[0].length,true]);
    let pos=0,l=-1;
    this.host.innerHTML='<div class="innen">'+code.split('\n').map((z,i)=>{
      const a=pos,e=pos+z.length;pos=e+1;let h='',p=a;
      if(luecken){h=z.split(LUECKE).map((x,j)=>{if(j%2===0)return bunt(x);l++;const v=luecken[l];return `<button type="button" class="luecke${v!=null?' voll':''}" data-l="${l}">${v!=null?esc(v):'?'}</button>`}).join('')}
      else{for(const [v,b,leise,k] of orte.filter(o=>o[0]>=a&&o[1]<=e).sort((x,y)=>x[0]-y[0])){if(v<p)continue;h+=bunt(code.slice(p,v))+(k!=null?`<button type="button" class="stueck" data-teil="${k}">${bunt(code.slice(v,b)).replace(/ data-w="[^"]*"/g,'')}</button>`:`<button type="button" class="wert${leise?' leise':''}" data-von="${v}" data-bis="${b}">${esc(code.slice(v,b))}</button>`);p=b}h+=bunt(code.slice(p,e))}
      const tz=teile.findIndex(t=>t.z&&i+1>=t.z[0]&&i+1<=t.z[1]);
      return `<div class="zl${tz>=0?' stueck':''}" data-n="${i+1}"${tz>=0?` data-teil="${tz}"`:''}><b>${i+1}</b><span>${h||' '}</span></div>`}).join('')+'</div>';
    this.zl=this.host.querySelectorAll('.zl');this.z=0;this.bl=undefined;
    if(this.wahl)this.waehle(this.wahl);
  }
  /* aktuelle Zeile: ein Balken, der gleitet. Rollt nur im Kasten mit, nie die Seite */
  zeile(n){
    if(this.z===n)return;this.zl[this.z-1]?.classList.remove('jetzt');this.z=n;const e=this.zl[n-1];if(!e)return;e.classList.add('jetzt');this.insBild(e);
  }
  insBild(e){const h=this.host,o=e.offsetTop,u=o+e.offsetHeight;if(o<h.scrollTop+24)h.scrollTop=Math.max(0,o-44);else if(u>h.scrollTop+h.clientHeight-24)h.scrollTop=u-h.clientHeight+44}
  /* Zeilen von bis hervorheben, der Rest tritt zurück (null = alles normal) */
  block(v){const s=v&&v.join();if(s===this.bl)return;this.bl=s;this.zl.forEach((e,i)=>{const d=v&&i+1>=v[0]&&i+1<=v[1];e.classList.toggle('block',!!d)});if(v){this.insBild(this.zl[v[1]-1]);this.insBild(this.zl[v[0]-1])}}
  waehle(n){this.wahl=n;this.zl.forEach((e,i)=>e.classList.toggle('gewaehlt',i+1===n))}
  fehler(n,text,fix){
    this.host.querySelector('.fehler')?.remove();this.zl.forEach(e=>e.classList.remove('kaputt'));if(!text)return;
    const e=this.zl[Math.min(this.zl.length,Math.max(1,n))-1];if(!e)return;e.classList.add('kaputt');
    const d=document.createElement('div');d.className='fehler';d.innerHTML=`<span>${esc(text)}</span>${fix?'<button type="button" class="mini" data-fix>Beheben</button>':''}`;e.after(d);this.insBild(d);
    if(fix)d.querySelector('[data-fix]').onclick=()=>this.an.fix?.(fix);
  }
}
/* Einrückung ordnen: nach jeder { zwei Leerzeichen mehr */
function ordnen(code){let t=0;return code.replace(/\r/g,'').split('\n').map(z=>{const s=z.trim(),ohne=s.replace(/\/\/.*|"[^"]*"/g,'');if(/^[})]/.test(ohne))t--;const r=s?'  '.repeat(Math.max(0,t))+s:'';t+=(ohne.match(/{/g)||[]).length-(ohne.match(/}/g)||[]).length+(/^[})]/.test(ohne)?1:0);t=Math.max(0,t);return r}).join('\n').replace(/\n{3,}/g,'\n\n').trimEnd()}
/* Bausteine für „Befehl einfügen“: [Text, Code, wohin], ohne Angabe ans Ende von loop (Gruppe „Für setup“: ans Ende von setup) */
const BAUSTEINE_UNO=[['Schalten',[['Pin an- oder ausschalten','digitalWrite(13, HIGH);'],['Pin dimmen (nur ~)','analogWrite(9, 128);'],['Ton spielen','tone(6, 1000);'],['Ton aus','noTone(6);'],['Warten','delay(500);']]],
  ['Abfragen',[['Taster abfragen','int taste = digitalRead(2);'],['Spannung messen','int wert = analogRead(A0);'],['Wert umrechnen','int neu = map(wert, 0, 1023, 0, 255);'],['In den Monitor schreiben','Serial.println("Hallo");']]],
  ['Entscheiden und wiederholen',[['Wenn … dann …','if (digitalRead(2) == LOW) {\n  \n}'],['Wenn … sonst …','if (digitalRead(2) == LOW) {\n  \n} else {\n  \n}'],['Mehrmals wiederholen','for (int i = 0; i < 5; i++) {\n  \n}']]],
  ['Für setup',[['Pin als Ausgang','pinMode(13, OUTPUT);'],['Pin als Eingang für Taster','pinMode(2, INPUT_PULLUP);'],['Monitor öffnen','Serial.begin(9600);']]],
  ['Servo',[['Bibliothek und Name (ganz oben)','#include <Servo.h>\nServo motor;','oben'],['Pin festlegen (in setup)','motor.attach(9);','setup'],['Auf einen Winkel drehen','motor.write(90);']]]];
const BAUSTEINE_ESP=[['Schalten',[['Pin an- oder ausschalten','digitalWrite(26, HIGH);'],['Pin dimmen','analogWrite(26, 128);'],['Ton spielen','tone(27, 1000);'],['Ton aus','noTone(27);'],['Warten','delay(500);']]],
  ['Abfragen',[['Taster abfragen','int taste = digitalRead(33);'],['Spannung messen','int wert = analogRead(34);'],['Wert umrechnen','int neu = map(wert, 0, 4095, 0, 255);'],['In den Monitor schreiben','Serial.println("Hallo");']]],
  ['Entscheiden und wiederholen',[['Wenn … dann …','if (digitalRead(33) == LOW) {\n  \n}'],['Wenn … sonst …','if (digitalRead(33) == LOW) {\n  \n} else {\n  \n}'],['Mehrmals wiederholen','for (int i = 0; i < 5; i++) {\n  \n}']]],
  ['Für setup',[['Pin als Ausgang','pinMode(26, OUTPUT);'],['Pin als Eingang für Taster','pinMode(33, INPUT_PULLUP);'],['Monitor öffnen','Serial.begin(115200);']]]];
const bausteine=()=>BOARD.id==='esp'?BAUSTEINE_ESP:BAUSTEINE_UNO;
