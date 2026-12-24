/* Hell / Dunkel für ganz One@Alex – wird in jedem Tool ganz oben im <head> geladen,
   damit die Seite gleich in der richtigen Farbe erscheint (kein kurzes Aufblitzen).
   Gespeichert in localStorage „oneatalex-theme“: 'dark' (Standard), 'light' oder 'auto' (wie das Handy). */
(function(){
  const KEY='oneatalex-theme', sys=matchMedia('(prefers-color-scheme: light)');
  function apply(){
    let t='dark';try{t=localStorage.getItem(KEY)||'dark'}catch(e){}
    const light=t==='light'||(t==='auto'&&sys.matches);
    document.documentElement.dataset.theme=light?'light':'dark';
    let m=document.querySelector('meta[name=theme-color]');
    if(m)m.content=light?'#f4f4f1':'#0a0a0a';
  }
  apply();
  sys.addEventListener('change',apply);
  window.addEventListener('storage',e=>{if(e.key===KEY)apply()});   // in einem anderen Tab geändert
  window.setTheme=t=>{try{localStorage.setItem(KEY,t)}catch(e){}apply()};
  window.getTheme=()=>{try{return localStorage.getItem(KEY)||'dark'}catch(e){return 'dark'}};
})();

/* Helfer für große Bildschirme (desktop.css vergrößert dort die ganze Seite): Wie stark ist dieses Element vergrößert? Am Handy 1.
   getBoundingClientRect() liefert vergrößerte Werte, translate() und left/top erwarten unvergrößerte: also durch lupe(el) teilen */
window.lupe=el=>{const z=el.offsetWidth?el.getBoundingClientRect().width/el.offsetWidth:1;return Math.abs(z-1)<.02?1:z};
