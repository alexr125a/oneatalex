/* Das Programm auf dem Bildschirm: bunte Zeilen, aktuelle Zeile, Fehler, Werte zum Antippen, Lücken.
   Absichtlich kein eigener Texteditor: Zum freien Tippen gibt es ein normales Eingabefeld (tippen()). */
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LUECKE=/⟦(.*?)⟧/g,gefuellt=c=>c.replace(LUECKE,'$1');
function faerben(t){
  return t.replace(/(\/\/.*)|("(?:[^"\\]|\\.)*"?)|\b(\d[\w.]*)\b|\b([A-Za-z_]\w*)\b/g,(g,k,s,z,n)=>k?`<i class="c">${esc(k)}</i>`:s?`<i class="s">${esc(s)}</i>`:z?`<i class="z">${z}</i>`:
    n in Sprache.KONST||n==='true'||n==='false'?`<i class="w">${n}</i>`:Sprache.TYPEN.has(n)||Sprache.WORTE.has(n)?`<i class="k">${n}</i>`:`<i class="f">${n}</i>`);
}
/* Text einfärben, ohne Zeichen wie < zu verlieren: erst zerlegen, dann einzeln umwandeln */
const bunt=t=>t.split(/(\/\/.*|"(?:[^"\\]|\\.)*"?|\w+(?:\.\d+)?)/).map((x,i)=>i%2?faerben(x):esc(x)).join('');
class CodeBlick{
  /* an = {tippWert(von,bis,text), tippZeile(nr)} */
  constructor(host,an={}){this.zl=[];this.host=host;this.an=an;host.classList.add('code');
    host.addEventListener('click',e=>{
      const w=e.target.closest('[data-von]'),l=e.target.closest('[data-l]'),z=e.target.closest('.zl');
      if(w)return this.an.tippWert?.(+w.dataset.von,+w.dataset.bis,w.textContent);
      if(l)return this.an.tippLuecke?.(+l.dataset.l);
      if(z)this.an.tippZeile?.(+z.dataset.n)})}
  /* stellen: [[von,bis]…] grüne Werte · alles: jede Zahl und jedes Festwort ist antippbar · luecken: [Text|null …] */
  zeig(code,{stellen=[],alles=false,luecken=null}={}){
    this.code=code;const orte=[...stellen];
    if(alles)for(const m of code.matchAll(/\/\/.*|"[^"\n]*"|\b(\d+(?:\.\d+)?|HIGH|LOW|OUTPUT|INPUT_PULLUP|INPUT)\b/g))if(m[1])orte.push([m.index,m.index+m[0].length,true]);
    let pos=0,l=-1;
    this.host.innerHTML='<div class="innen">'+code.split('\n').map((z,i)=>{
      const a=pos,e=pos+z.length;pos=e+1;let h='',p=a;
      if(luecken){h=z.split(LUECKE).map((x,j)=>{if(j%2===0)return bunt(x);l++;const v=luecken[l];return `<button type="button" class="luecke${v!=null?' voll':''}" data-l="${l}">${v!=null?esc(v):'?'}</button>`}).join('')}
      else{for(const [v,b,leise] of orte.filter(o=>o[0]>=a&&o[1]<=e).sort((x,y)=>x[0]-y[0])){if(v<p)continue;h+=bunt(code.slice(p,v))+`<button type="button" class="wert${leise?' leise':''}" data-von="${v}" data-bis="${b}">${esc(code.slice(v,b))}</button>`;p=b}h+=bunt(code.slice(p,e))}
      return `<div class="zl" data-n="${i+1}"><b>${i+1}</b><span>${h||' '}</span></div>`}).join('')+'</div>';
    this.zl=this.host.querySelectorAll('.zl');this.z=0;
    if(this.wahl)this.waehle(this.wahl);
  }
  /* aktuelle Zeile: ein Balken, der gleitet. Rollt nur im Kasten mit, nie die Seite */
  zeile(n){
    if(this.z===n)return;this.zl[this.z-1]?.classList.remove('jetzt');this.z=n;const e=this.zl[n-1];if(!e)return;e.classList.add('jetzt');this.insBild(e);
  }
  insBild(e){const h=this.host,o=e.offsetTop,u=o+e.offsetHeight;if(o<h.scrollTop+24)h.scrollTop=Math.max(0,o-44);else if(u>h.scrollTop+h.clientHeight-24)h.scrollTop=u-h.clientHeight+44}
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
/* Bausteine für „Befehl einfügen“ */
const BAUSTEINE=[['Schalten',[['Pin an- oder ausschalten','digitalWrite(13, HIGH);'],['Pin dimmen (nur ~)','analogWrite(9, 128);'],['Ton spielen','tone(6, 1000);'],['Ton aus','noTone(6);'],['Warten','delay(500);']]],
  ['Abfragen',[['Taster abfragen','int taste = digitalRead(2);'],['Spannung messen','int wert = analogRead(A0);'],['Wert umrechnen','int neu = map(wert, 0, 1023, 0, 255);'],['In den Monitor schreiben','Serial.println("Hallo");']]],
  ['Entscheiden und wiederholen',[['Wenn … dann …','if (digitalRead(2) == LOW) {\n  \n}'],['Wenn … sonst …','if (digitalRead(2) == LOW) {\n  \n} else {\n  \n}'],['Mehrmals wiederholen','for (int i = 0; i < 5; i++) {\n  \n}']]],
  ['Für setup',[['Pin als Ausgang','pinMode(13, OUTPUT);'],['Pin als Eingang für Taster','pinMode(2, INPUT_PULLUP);'],['Monitor öffnen','Serial.begin(9600);']]]];
