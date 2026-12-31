/* Hell / Dunkel für ganz One@Alex – wird in jedem Tool ganz oben im <head> geladen,
   damit die Seite gleich in der richtigen Farbe erscheint (kein kurzes Aufblitzen).
   Gespeichert in localStorage „oneatalex-theme“: 'dark' (Standard), 'light' oder 'auto' (wie das Handy). */
(function(){
  const KEY='oneatalex-theme', sys=matchMedia('(prefers-color-scheme: light)');
  function apply(){
    let t='dark';try{t=localStorage.getItem(KEY)||'dark'}catch(e){}
    const light=t==='light'||(t==='auto'&&sys.matches);
    document.documentElement.dataset.theme=light?'light':'dark';
    // Leistenfarbe des Browsers = Hintergrundfarbe der Seite (--bg). Dunkel steht im content, eine eigene helle Farbe in data-hell
    const m=document.querySelector('meta[name=theme-color]');
    if(m){m.dataset.dunkel??=m.content;m.content=light?m.dataset.hell||'#f4f4f1':m.dataset.dunkel}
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

/* Zoomen mit zwei Fingern ist aus (handy.css). Safari hält das Auseinanderziehen dann aber für ein Antippen in der Mitte zwischen
   den Fingern und würde z. B. ein Spiel öffnen. Deshalb: Waren zwei Finger da und einer hat sich bewegt, zählen Klicks kurz danach nicht.
   Zwei Leute, die gleichzeitig nur tippen, stört das nicht. passive = das Scrollen muss nicht auf uns warten */
(function(){
  const start=new Map(), o={passive:true,capture:true};   // start: Finger → Platz beim Aufsetzen
  let zwei=false, bis=0;
  addEventListener('touchstart',e=>{
    if(e.touches.length===e.changedTouches.length){start.clear();zwei=false}   // neue Geste
    for(const t of e.changedTouches)start.set(t.identifier,[t.clientX,t.clientY]);
    if(e.touches.length>1)zwei=true;
  },o);
  addEventListener('touchend',e=>{
    if(zwei)for(const t of e.changedTouches){const p=start.get(t.identifier);if(p&&Math.hypot(t.clientX-p[0],t.clientY-p[1])>12)bis=Date.now()+500}
  },o);
  addEventListener('click',e=>{if(Date.now()<bis){e.preventDefault();e.stopImmediatePropagation()}},true);
})();

/* Weicher Wechsel zwischen den Seiten (@view-transition): Beim Überblenden soll die neue Seite schon gefüllt sein, sonst sähe man
   dazwischen ein leeres dunkles Bild. Dafür zwei Dinge:
   1. Das Überblenden wartet, bis die Seite aufgebaut ist (höchstens 0,9 s). So lange bleibt das alte Bild stehen
   2. Was sonst erst hereingleitet, springt sofort ans Ende. Endloses (z. B. Karlo) läuft normal weiter */
addEventListener('pagereveal',e=>{
  const v=e.viewTransition;if(!v)return;
  const blende=a=>a.effect?.target===document.documentElement;   // am <html> hängt das Überblenden selbst
  let an=true;v.finished.finally(()=>an=false);
  v.ready.then(()=>{
    if(document.readyState!=='loading')return;
    const alle=document.getAnimations().filter(blende);let steht=true;alle.forEach(a=>a.pause());
    const weiter=()=>{if(steht){steht=false;alle.forEach(a=>a.play())}};
    addEventListener('DOMContentLoaded',()=>requestAnimationFrame(weiter));setTimeout(weiter,900);
  }).catch(()=>{});
  (function fertig(){
    for(const a of document.getAnimations())if(a.effect?.target&&!blende(a)&&a.effect.getComputedTiming().endTime!==Infinity)a.finish();
    if(an)requestAnimationFrame(fertig);
  })();
});
