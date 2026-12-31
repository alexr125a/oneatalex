/* Das gespielte Handy für die WLAN-Lektionen: Es ist im selben WLAN wie der ESP32 und ruft dessen Seiten auf.
   Die Seite kommt aus dem Programm. Gezeigt wird sie in einem eigenen Bereich (Shadow DOM), in den nur bekannte, harmlose Teile kommen (sauber):
   Skripte und Bilder fallen weg, nichts wird aus dem Internet geladen, und jeder Klick geht als Anfrage an das Board im Simulator.
   Ein iframe mit sandbox ging nicht, Safari meldet daraus keine Klicks.
     neu Handy(platz, werk, was)   was = true (leer) oder die Adresse, die es von selbst aufruft, sobald das Board im WLAN ist
     beiSeite(pfad, nummer)        wird nach jeder Antwort gerufen */
const ERLAUBT=new Set('A B I U EM STRONG SMALL BR HR P DIV SPAN H1 H2 H3 H4 H5 H6 UL OL LI TABLE THEAD TBODY TR TD TH PRE CODE CENTER BUTTON MAIN HEADER FOOTER SECTION LABEL STYLE TITLE'.split(' '));
function sauber(html){
  const d=new DOMParser().parseFromString(html,'text/html'),ohne=t=>/url\s*\(|@import|image-set|expression|\\/i.test(t);
  for(const e of [...d.querySelectorAll('*')]){
    if(e===d.documentElement||e===d.head||e===d.body)continue;
    if(!ERLAUBT.has(e.tagName)||e.namespaceURI!=='http://www.w3.org/1999/xhtml'||e.tagName==='STYLE'&&ohne(e.textContent)){e.remove();continue}
    for(const a of [...e.attributes])if(!(a.name==='href'&&!/:|^\s*[\/\\]{2}/.test(a.value)||a.name==='class'||a.name==='id'||a.name==='style'&&!ohne(a.value)))e.removeAttribute(a.name);
  }
  d.querySelectorAll('title').forEach(e=>e.remove());return [...d.head.childNodes,...d.body.childNodes];
}
class Handy{
  constructor(host,werk,was){
    this.werk=werk;this.erst=was===true?null:was;this.host=host;this.pfad='/';this.zahl=0;
    host.innerHTML=`<div class="handy"><div class="adr"><span></span><button type="button" aria-label="Seite neu laden">${I.neu}</button></div><div class="schirm"><div class="seite" hidden></div><p></p></div></div>`;
    this.adr=host.querySelector('.adr span');this.rahmen=host.querySelector('.seite');this.blatt=this.rahmen.attachShadow({mode:'open'});this.info=host.querySelector('p');this.kasten=host.querySelector('.handy');
    host.querySelector('button').onclick=()=>this.ruf(this.pfad);
    this.blatt.addEventListener('click',e=>{const h=e.target.closest?.('a')?.getAttribute('href');if(h==null)return;e.preventDefault();this.ruf('/'+h.replace(/^\//,''))});
    this.sag('Hier erscheint gleich die Seite vom Board.');this.zeigAdresse();
  }
  sag(t){this.info.textContent=t;this.info.hidden=false;this.rahmen.hidden=true}
  zeigAdresse(){this.adr.textContent=WLAN.ip+(this.pfad==='/'?'':this.pfad)}
  /* Programm gestartet: warten, bis das Board im WLAN ist */
  start(){clearInterval(this.uhr);clearTimeout(this.frist);clearTimeout(this.auto);this.pfad='/';this.zeigAdresse();this.sag('Das Board meldet sich im WLAN an …');
    this.uhr=setInterval(()=>{const S=this.werk.sim;if(!S)return;if(!S.funkt&&S.lauf.t>1.5e6)this.sag('Das Board ist noch nicht im WLAN.');if(S.online()){clearInterval(this.uhr);if(this.erst)this.ruf(this.erst);else this.sag('Das Board ist im WLAN. Tippe oben auf den Pfeil.')}},250)}
  stopp(){clearInterval(this.uhr);clearTimeout(this.frist);clearTimeout(this.auto);this.kasten.classList.remove('laedt');this.sag('Das Board ist aus.')}
  ruf(pfad){
    clearTimeout(this.auto);clearTimeout(this.frist);this.pfad=pfad;this.zeigAdresse();const S=this.werk.sim;
    if(!S||this.werk.modus!=='laeuft')return this.sag('Das Board antwortet nicht. Läuft das Programm?');
    this.kasten.classList.add('laedt');S.fragen.length=0;S.ruf(pfad);
    this.frist=setTimeout(()=>{this.kasten.classList.remove('laedt');S.fragen.length=0;this.sag(S.online()?'Die Seite antwortet nicht.':'Das Board ist noch nicht im WLAN.')},3000);
  }
  kam(q,nr,art,text){
    clearTimeout(this.frist);setTimeout(()=>{
      if(this.tot)return;this.kasten.classList.remove('laedt');this.info.hidden=true;this.rahmen.hidden=false;
      const neu=/<meta[^>]*refresh[^>]*content=['"]?(\d+)/i.exec(text);if(neu)this.auto=setTimeout(()=>this.ruf(q.pfad),Math.max(1,+neu[1])*1000);   // die Seite will sich selbst neu laden: Das übernimmt das Handy
      const html=/html/.test(art)?text:`<pre>${esc(text)}</pre>`;
      if(this.html!==html){this.html=html;this.blatt.innerHTML='<style>:host{color:#111;font:15px/1.4 -apple-system,system-ui,sans-serif}.b{padding:12px;overflow-wrap:anywhere}h1{font-size:21px;line-height:1.25;margin:0 0 8px}pre{white-space:pre-wrap;font:inherit;margin:0}a{color:#0a58ca}</style><div class="b"></div>';this.blatt.lastChild.append(...sauber(html))}
      this.zahl++;this.beiSeite?.(q.pfad,nr,text)},160);
  }
  weg(){this.tot=true;clearInterval(this.uhr);clearTimeout(this.frist);clearTimeout(this.auto);this.host.innerHTML=''}
}
