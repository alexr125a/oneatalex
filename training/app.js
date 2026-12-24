{
/* Trainingstracker – Trainingspläne mit Tagen (z. B. Push / Pull / Legs), pro Tag die Übungen tracken,
   vergangene Trainings im Kalender ansehen (Tage ohne Training = Ruhetag / ausgelassen),
   Fortschritt pro Übung als Diagramm.
   Alles läuft im Browser, die Daten bleiben auf diesem Gerät (localStorage). */

/* ---------- Kleine Helfer ---------- */
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,10);
const pad=n=>String(n).padStart(2,'0');
const kgFmt=new Intl.NumberFormat('de-DE',{maximumFractionDigits:2});
const kg=n=>kgFmt.format(Math.round(n*10)/10)+' kg';
// Zahl aus dem Eingabefeld lesen: „82,5“ und „82.5“ klappen beide
const num=v=>{const n=parseFloat(String(v).replace(/\s/g,'').replace(',','.'));return isFinite(n)&&n>=0?n:NaN};
const plural=(n,one,many)=>`${n} ${n===1?one:many}`;

// Datum immer als Text „2026-12-12“ speichern – lässt sich einfach sortieren und vergleichen
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>iso(new Date());
const parseDay=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(s,n)=>{const d=parseDay(s);d.setDate(d.getDate()+n);return iso(d)};
const dayLong=s=>parseDay(s).toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'});
const dayShort=s=>parseDay(s).toLocaleDateString('de-DE',{weekday:'short',day:'2-digit',month:'2-digit'});
const ago=s=>{const d=Math.round((parseDay(today())-parseDay(s))/864e5);return d===0?'heute':d===1?'gestern':d<0?'geplant':`vor ${d} Tagen`};

// Geschätztes Maximum für 1 Wiederholung (Epley-Formel): Gewicht × (1 + Wiederholungen ÷ 30)
const orm=s=>s.reps<=1?s.kg:s.kg*(1+s.reps/30);
const setTxt=s=>`${kgFmt.format(s.kg)} kg × ${s.reps}`;

/* ---------- Animationen (aus, wenn am Gerät „Bewegung reduzieren“ eingestellt ist) ---------- */
const SOFT='cubic-bezier(.22,1,.36,1)';   // zügig los, lange sanft auslaufen – wie im Fixkosten Optimierer
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const moving=()=>!calm.matches;
// Elemente gleiten nacheinander von unten herein
function rise(els,step=45,dy=14){
  if(!moving())return;
  [...els].filter(Boolean).forEach((el,i)=>el.animate([{opacity:0,transform:`translateY(${dy}px)`},{opacity:1,transform:'none'}],
    {duration:520,delay:i*step,easing:SOFT,fill:'backwards'}));
}
// Element „ploppt“ auf (klein → etwas zu groß → normal)
function pop(el){
  if(!moving()||!el)return;
  el.animate([{transform:'scale(.5)',opacity:0},{transform:'scale(1.1)',opacity:1,offset:.6},{transform:'scale(1)'}],{duration:450,easing:SOFT});
}
// Zahl zählt weich vom alten zum neuen Wert hoch, statt zu springen
function countTo(el,value,fmt){
  const from=el._v??0;el._v=value;
  cancelAnimationFrame(el._raf);
  if(!moving()||Math.abs(value-from)<0.01){el.textContent=fmt(value);return}
  const start=performance.now(), dur=800;
  const step=now=>{
    const t=Math.min(Math.max(0,(now-start)/dur),1), ease=1-Math.pow(1-t,4);
    el.textContent=fmt(from+(value-from)*ease);
    if(t<1)el._raf=requestAnimationFrame(step);
  };
  el._raf=requestAnimationFrame(step);
}
// Kurze Meldung unten am Bildschirm
let toastT;
function toast(html){
  const t=$('toast');
  t.innerHTML=html;t.hidden=false;t.classList.remove('show');
  void t.offsetWidth;            // Trick: Browser „vergisst“ den alten Zustand → Animation startet neu
  t.classList.add('show');
  clearTimeout(toastT);
  toastT=setTimeout(()=>{t.classList.remove('show');setTimeout(()=>t.hidden=true,350)},2800);
}

/* ---------- Vorlagen für neue Pläne ---------- */
const TEMPLATES={
  ppl:{name:'Push Pull Legs',days:[
    ['Push',['Bankdrücken','Schrägbankdrücken (Kurzhantel)','Schulterdrücken','Seitheben','Trizepsdrücken am Kabel']],
    ['Pull',['Latziehen','Langhantelrudern','Kabelrudern','Face Pulls','Bizepscurls']],
    ['Legs',['Kniebeuge','Rumänisches Kreuzheben','Beinpresse','Beinbeuger','Wadenheben']]]},
  ul:{name:'Upper Lower',days:[
    ['Upper',['Bankdrücken','Langhantelrudern','Schulterdrücken','Latziehen','Bizepscurls','Trizepsdrücken am Kabel']],
    ['Lower',['Kniebeuge','Rumänisches Kreuzheben','Beinpresse','Beinbeuger','Wadenheben']]]}
};

/* ---------- Daten ----------
   exercises: jede Übung gibt es nur EINMAL {id, name} – Pläne verweisen nur auf die id.
              Darum gehören Daten zu „Latziehen“ zusammen, egal in welchem Plan es steht.
   plans:     [{id, name, days:[{id, name, ex:[Übungs-ids]}]}]
   workouts:  ein Training an einem Datum {id, date, planId, dayId, planName, dayName}
   sets:      ein Satz {id, wid (welches Training), ex (Übungs-id), kg, reps, t (Reihenfolge)}
   exercises bekommen dazu: muscles {muskel: 1 = leicht | 2 = stark} (siehe muscles.js), note (Notiz), target {sets, lo, hi} (Ziel z. B. 3 × 8–10)
   sets:      warm:true = Aufwärmsatz – zählt nicht in Statistik, Volumen und Bestwert
   body:      Körpergewicht [{date, kg}]
   settings:  {rest: Pausenzeit in Sekunden (0 = aus), warm: Aufwärmsätze tracken ja/nein, showMus: Muskel-Figur im Training offen,
               wake: Bildschirm im Training anlassen, vib/sound: Vibration/Ton, step: kg pro Tipp auf − / +,
               bkDays: an Sicherung erinnern nach X Tagen (0 = nie), bkSnooze: Erinnerung „später“ bis Datum}
   marks:     Tage ohne Training, von Hand festgelegt: {"2026-12-10":"rest" oder "skip"}
   since:     ab diesem Tag werden leere Tage automatisch als Ruhetag gezeigt (= erster Start)
   workouts bekommen start/end (Zeitstempel), wenn das Training über „Training starten“ lief
   session:   gerade geöffnetes Training {planId, dayId, date, start, swap:{alt:neu}, rest:{end,dur}} oder null */
let state=blank();
function blank(){return {exercises:[],plans:[],activePlan:null,workouts:[],sets:[],marks:{},since:today(),body:[],settings:{rest:90,warm:false,showMus:false,wake:true,vib:true,sound:true,step:2.5,bkDays:14,bkSnooze:''},session:null}}
const work=s=>!s.warm;   // Arbeitssatz = kein Aufwärmsatz


// Übung über den Namen finden – gibt es sie noch nicht, wird sie angelegt
function exId(name){
  name=String(name).trim().slice(0,60);
  if(!name)return null;
  let e=state.exercises.find(x=>x.name.toLowerCase()===name.toLowerCase());
  // neue Übung: erster Buchstabe groß („dips“ → „Dips“)
  if(!e){const n=name[0].toUpperCase()+name.slice(1);e={id:uid(),name:n,muscles:guessMuscles(n)};state.exercises.push(e)}
  return e.id;
}
const exById=id=>state.exercises.find(e=>e.id===id);
const isKnownEx=name=>state.exercises.some(e=>e.name.toLowerCase()===String(name).trim().toLowerCase());
// Kurzbeschreibung „Brust, Trizeps“ – starke Muskeln zuerst
const musSummary=m=>Object.entries(m||{}).sort((a,b)=>b[1]-a[1]).map(([k])=>MUSCLES[k]).join(', ');

/* ---------- Muskel-Editor: Figur antippen → leicht → stark → aus ---------- */
// Alle Muskeln als Knöpfe (am Handy leichter zu treffen als die Figur): Punkte zeigen die Stufe
const musChips=m=>Object.keys(MUSCLES).map(k=>{const v=m[k]||0;
  return `<button type="button" class="mchip l${v}" data-mu="${k}" aria-label="${MUSCLES[k]}: ${['aus','leicht','stark'][v]}"><span>${MUSCLES[k]}</span><i aria-hidden="true"><b></b><b></b></i></button>`}).join('');
function musEditor(id){
  const m=exById(id)?.muscles||{};
  return `<div class="mus-ed" data-mus-ed="${id}">
    <div class="mus-head"><span class="lbl">Trainierte Muskeln<span class="beta">Beta</span></span><span class="mus-key"><i class="k1"></i>leicht <i class="k2"></i>stark</span></div>
    ${figureSVG(k=>'l'+(m[k]||0),{small:true,label:'Muskeln von '+exName(id)})}
    <p class="hint tap-hint">Auf der Figur oder unten antippen: 1× leicht · 2× stark · 3× aus</p>
    <div class="mus-chips">${musChips(m)}</div></div>`;
}
document.addEventListener('click',e=>{
  const t=e.target.closest('.mus-ed [data-mu]');if(!t)return;
  const box=t.closest('.mus-ed'), ex=exById(box.dataset.musEd);if(!ex)return;
  const k=t.dataset.mu, m=ex.muscles=ex.muscles||{}, lv=(m[k]||0)+1;
  if(lv>2)delete m[k];else m[k]=lv;
  // nur diese Figur neu einfärben, nicht alles neu zeichnen
  const els=box.querySelectorAll(`.mu[data-mu="${k}"]`);
  els.forEach(el=>el.setAttribute('class','mu l'+(m[k]||0)));
  musFlash(els);
  box.querySelector('.mus-chips').innerHTML=musChips(m);
  document.querySelectorAll(`[data-mus-sum="${ex.id}"]`).forEach(el=>el.textContent=musSummary(m)||'Muskeln eintragen');
  buzz();save();
});
const exName=id=>exById(id)?.name??'Unbekannte Übung';
function addPlan(tpl,name){
  const t=TEMPLATES[tpl];
  const p={id:uid(),name:name||t?.name||'Neuer Plan',
    days:t?t.days.map(([n,ex])=>({id:uid(),name:n,ex:ex.map(exId)})):[{id:uid(),name:'Tag 1',ex:[]}]};
  state.plans.push(p);
  return p;
}
const activePlan=()=>state.plans.find(p=>p.id===state.activePlan)||state.plans[0];
const findDay=(pid,did)=>{const p=state.plans.find(x=>x.id===pid);return p&&{p,d:p.days.find(x=>x.id===did)}};
const setsOfW=wid=>state.sets.filter(s=>s.wid===wid).sort((a,b)=>a.t-b.t);
// alle Sätze mit dem Datum ihres Trainings
function datedSets(){
  const date=new Map(state.workouts.map(w=>[w.id,w.date]));
  return state.sets.filter(s=>work(s)&&date.has(s.wid)).map(s=>({...s,date:date.get(s.wid)}));
}
// Trainingsdauer in Minuten: von „Training starten“ bis „beenden“ – bei älteren Trainings vom ersten bis zum letzten Satz
function durMin(w){
  if(w.start&&w.end)return Math.round((w.end-w.start)/6e4);
  const sets=setsOfW(w.id);
  return sets.length>1?Math.round((Math.max(...sets.map(s=>s.t))-Math.min(...sets.map(s=>s.t)))/6e4):0;
}
const durTxt=m=>m<60?m+' min':Math.floor(m/60)+' h '+pad(m%60)+' min';
// Laufende Uhr „0:23:41“
const clockTxt=ms=>{const t=Math.max(0,Math.floor(ms/1000));return Math.floor(t/3600)+':'+pad(Math.floor(t/60)%60)+':'+pad(t%60)};
// Trainings ohne Sätze werden nicht aufgehoben
function dropEmptyWorkouts(){
  const used=new Set(state.sets.map(s=>s.wid));
  state.workouts=state.workouts.filter(w=>used.has(w.id));
}
// Trainings nach Datum gruppiert
function workoutsByDate(){
  const m=new Map();
  state.workouts.forEach(w=>{if(!m.has(w.date))m.set(w.date,[]);m.get(w.date).push(w)});
  return m;
}
/* Was war an diesem Tag?
   'train' = trainiert · 'rest' / 'skip' = von dir festgelegt
   'auto'  = vergangener Tag ohne Training → automatisch Ruhetag · null = Zukunft / vor dem ersten Start */
function dayStatus(ds,byDate){
  if(byDate.get(ds)?.length)return 'train';
  if(state.marks[ds])return state.marks[ds];
  if(ds<today()&&ds>=state.since)return 'auto';
  return null;
}
const STATUS_TAG={rest:'Rest',auto:'Rest',skip:'Skip'};

// Rückgängig: vor jeder Lösch-Aktion wird der Stand gemerkt
let undoState=null;
function snapshot(){undoState=JSON.stringify(state);$('undo').hidden=false;pop($('undo'))}
$('undo').addEventListener('click',()=>{
  if(!undoState)return;
  state=JSON.parse(undoState);undoState=null;$('undo').hidden=true;
  renderAll();save();
});

/* ---------- Training: Woche, Plan und Tag wählen ---------- */
function renderWeek(){
  const byDate=workoutsByDate(), t=today();
  const monday=addDays(t,-((parseDay(t).getDay()+6)%7));
  const days=[...Array(7)].map((_,i)=>addDays(monday,i));
  const ws=state.workouts.filter(w=>w.date>=monday&&w.date<=days[6]);
  const wids=new Set(ws.map(w=>w.id));
  const vol=state.sets.filter(s=>work(s)&&wids.has(s.wid)).reduce((a,s)=>a+s.kg*s.reps,0);
  const box=$('week');
  // Aufbau nur einmal erstellen – danach nur die Zahlen ändern, damit sie hochzählen können
  if(!box.dataset.ready){
    box.innerHTML=`<div class="week-top"><h2>Diese Woche <a class="link" href="#woche">Details ›</a></h2><div class="week-nums">
      <span><b class="num" id="wkCount">0</b> Trainings</span><span><b class="num" id="wkVol">0 kg</b> Volumen</span></div></div>
      <div class="week-days" id="wkDays"></div>`;
    box.dataset.ready='1';
  }
  $('wkDays').innerHTML=days.map(ds=>{
    const st=dayStatus(ds,byDate), w=byDate.get(ds)?.[0];
    return `<button type="button" class="wday ${st||'none'}${ds===t?' today':''}" data-cal="${ds}" aria-label="${dayLong(ds)}">
      <span class="wd-name">${parseDay(ds).toLocaleDateString('de-DE',{weekday:'short'}).slice(0,2)}</span>
      <span class="dot">${st==='train'?'✓':st==='skip'?'–':''}</span>
      <span class="wd-tag">${w?esc(w.dayName):st?STATUS_TAG[st]:''}</span></button>`;
  }).join('');
  countTo($('wkCount'),ws.length,v=>String(Math.round(v)));
  countTo($('wkVol'),vol,v=>kgFmt.format(Math.round(v))+' kg');
}

function renderHome(){
  renderWeek();updateClock();renderRemind();
  const p=activePlan();
  $('planSel').innerHTML=state.plans.map(x=>`<option value="${x.id}"${x===p?' selected':''}>${esc(x.name)}</option>`).join('');
  if(!p){$('dayTiles').innerHTML=`<div class="card empty">${EMPTY_ICO}<b>Noch kein Plan</b><p>Leg unter „Pläne bearbeiten“ einen Plan an – z. B. aus einer Vorlage.</p></div>`}
  else $('dayTiles').innerHTML=p.days.map(d=>{
    const last=state.workouts.filter(w=>w.dayId===d.id).map(w=>w.date).sort().pop();
    const done=last===today();
    return `<button class="day-tile${done?' done':''}" type="button" data-start="${d.id}">
      <b>${esc(d.name)}</b>
      <span>${plural(d.ex.length,'Übung','Übungen')}</span>
      <span class="when">${done?'✓ heute trainiert':last?'zuletzt '+ago(last):'noch nie trainiert'}</span>
      <span class="go" aria-hidden="true">→</span>
    </button>`;
  }).join('');
  // die letzten 5 Trainings, neuestes oben – antippen öffnet den Kalender an diesem Tag
  const recent=[...state.workouts].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);
  $('recent').innerHTML=recent.length?recent.map(w=>{
    const sets=setsOfW(w.id).filter(work);
    return `<button class="list-row" type="button" data-cal="${w.date}"><b>${esc(w.dayName)}</b><span>${dayShort(w.date)} · ${plural(new Set(sets.map(s=>s.ex)).size,'Übung','Übungen')} · ${plural(sets.length,'Satz','Sätze')}</span><i aria-hidden="true">›</i></button>`;
  }).join(''):'<p class="hint pad">Hier erscheinen deine Trainings, sobald du den ersten Satz einträgst.</p>';
}
$('planSel').addEventListener('change',()=>{state.activePlan=$('planSel').value;renderHome();rise($('dayTiles').children);save()});

// kleines Bild für leere Zustände: die Hantel aus dem Symbol
const EMPTY_ICO=`<div class="empty-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="7" y="10.8" width="10" height="2.4" rx=".8"/><rect x="4.4" y="6.5" width="3" height="11" rx="1.2"/><rect x="16.6" y="6.5" width="3" height="11" rx="1.2"/><rect x="2" y="9" width="2.4" height="6" rx="1"/><rect x="19.6" y="9" width="2.4" height="6" rx="1"/></svg></div>`;

/* ---------- Einheit: die Übungen des Tages tracken ---------- */
const curWorkout=()=>{const s=state.session;return s&&state.workouts.find(w=>w.date===s.date&&w.dayId===s.dayId&&w.planId===s.planId)};
let freshSet=null;   // id des gerade gespeicherten Satzes → der wird animiert
let editSet=null;    // id des Satzes, der gerade geändert wird
let openOpts=null;   // Übung, deren „⋯“-Bereich offen ist
// Übung für heute getauscht? → liefert die ursprüngliche Übung aus dem Plan
const swapOf=id=>{const sw=state.session?.swap||{};return Object.keys(sw).find(k=>sw[k]===id)};

function renderSession(){
  const s=state.session, f=s&&findDay(s.planId,s.dayId);
  if(!f||!f.d)return;
  $('sTitle').textContent=f.d.name;
  $('sPlan').textContent=f.p.name+' · '+(s.date===today()?'heute':dayLong(s.date));
  $('sDate').value=s.date;
  $('restSel').value=String(state.settings.rest);
  $('warmTg').checked=state.settings.warm;
  const w=curWorkout(), done=w?setsOfW(w.id):[];
  // Übungen des Tages (heute getauschte ersetzt) + Übungen, die in diesem Training schon Sätze haben
  const plan=f.d.ex.map(id=>s.swap?.[id]||id);
  const ids=[...new Set([...plan,...done.map(x=>x.ex)])];
  const all=datedSets();
  // Fortschrittsbalken: wie viele Übungen haben schon mindestens einen Satz?
  const started=ids.filter(id=>done.some(x=>x.ex===id)).length;
  $('sBar').style.width=(ids.length?started/ids.length*100:0)+'%';
  $('sProg').textContent=`${started}/${ids.length} Übungen · ${plural(done.filter(work).length,'Satz','Sätze')}`;
  $('sList').innerHTML=ids.length?ids.map(id=>exCard(id,done.filter(x=>x.ex===id),all.filter(x=>x.ex===id&&x.date<s.date))).join('')
    :`<div class="card empty">${EMPTY_ICO}<b>Noch keine Übungen</b><p>Füg unten die erste Übung zu „${esc(f.d.name)}“ hinzu.</p></div>`;
  updateClock();
  if(freshSet){
    const chip=document.querySelector(`.set[data-set="${freshSet}"]`);
    pop(chip);
    // die ganze Karte leuchtet kurz orange auf
    if(chip&&moving())chip.closest('.ex-card').animate([{boxShadow:'0 0 0 2px rgb(255 107 0 / .7)'},{boxShadow:'0 0 0 2px rgb(255 107 0 / 0)'}],{duration:900,easing:'ease-out'});
    freshSet=null;
  }
}

// Steigerung: Hast du letztes Mal beim schwersten Gewicht alle Ziel-Sätze mit der oberen Wiederholungszahl geschafft? → +2,5 kg
function nextUp(e,last){
  const t=e?.target;if(!t||!last.length)return null;
  const top=Math.max(...last.map(x=>x.kg)), atTop=last.filter(x=>x.kg===top);
  return atTop.length>=t.sets&&atTop.every(x=>x.reps>=t.hi)?top+2.5:null;
}
const range=t=>t.lo===t.hi?t.lo:`${t.lo}–${t.hi}`;

// Eine Karte pro Übung: Notiz, letztes Mal, Ziel, heutige Sätze, Eingabe für den nächsten Satz
function exCard(id,sets,before){
  const e=exById(id), orig=swapOf(id), t=e?.target;
  const lastDate=before.map(x=>x.date).sort().pop();
  const last=lastDate?before.filter(x=>x.date===lastDate).sort((a,b)=>a.t-b.t):[];
  const workDone=sets.filter(work), up=nextUp(e,last);
  const editing=sets.find(x=>x.id===editSet);
  // Vorschlag für den nächsten Satz: wie der letzte Satz heute – sonst Steigerung oder der erste vom letzten Mal
  const hint=editing||sets[sets.length-1]||(up!=null?{kg:up,reps:t.lo}:last[0]);
  const warmOn=editing?editing.warm:!!sets[sets.length-1]?.warm;
  let n=0;   // Nummer zählt nur Arbeitssätze, Aufwärmsätze heißen „A“
  return `<div class="card ex-card${sets.length?' started':''}">
    <div class="ex-top"><h3>${sets.length?'<span class="check" aria-hidden="true">✓</span>':''}${esc(exName(id))}</h3>
      <div class="ex-acts"><a class="link" href="#fortschritt" data-prog="${id}">Verlauf ›</a>
      <button class="icon-btn more-btn${openOpts===id?' on':''}" type="button" data-opts="${id}" aria-expanded="${openOpts===id}" aria-label="Einstellungen zu ${esc(exName(id))}">⋯</button></div></div>
    ${orig?`<p class="swap-note">↔ Heute statt <b>${esc(exName(orig))}</b> · <button type="button" class="txt-btn" data-unswap="${orig}">zurücktauschen</button></p>`:''}
    ${e?.note?`<p class="note">📝 ${esc(e.note)}</p>`:''}
    <p class="last">${last.length?`Letztes Mal (${ago(lastDate)}): <span class="num">${last.map(setTxt).join(' · ')}</span>`:'Zum ersten Mal – viel Erfolg!'}</p>
    ${t?`<p class="goal"><span class="pill">Ziel ${t.sets} × ${range(t)}</span>${up!=null&&!workDone.length?`<span class="up">💪 Ziel geschafft – heute ${kg(up)}!</span>`:''}</p>`:''}
    ${sets.length?`<ol class="sets">${sets.map(x=>`<li class="set num${x.warm?' warm':''}${x.id===editSet?' editing':''}" data-set="${x.id}" title="Antippen zum Ändern"><i>${x.warm?'A':++n}</i>${setTxt(x)}<button type="button" data-del="${x.id}" aria-label="Satz löschen">×</button></li>`).join('')}</ol>`:''}
    ${!sets.length&&last.length?`<button type="button" class="btn ghost copy" data-copy="${id}">↺ Sätze vom letzten Mal übernehmen</button>`:''}
    <form class="set-form" data-ex="${id}"${editing?` data-edit-set="${editing.id}"`:''} autocomplete="off">
      <div class="stp"><button type="button" data-stp="kg|-1" aria-label="Gewicht weniger">−</button>
        <input name="kg" inputmode="decimal" placeholder="kg" aria-label="Gewicht in kg" value="${hint?String(hint.kg).replace('.',','):''}">
        <button type="button" data-stp="kg|1" aria-label="Gewicht mehr">+</button></div>
      <span class="x">×</span>
      <div class="stp"><button type="button" data-stp="reps|-1" aria-label="Eine Wiederholung weniger">−</button>
        <input name="reps" inputmode="numeric" placeholder="Wdh." aria-label="Wiederholungen" value="${hint?hint.reps:''}">
        <button type="button" data-stp="reps|1" aria-label="Eine Wiederholung mehr">+</button></div>
      <div class="sf-row">${state.settings.warm?`<label class="warm-tg" title="Aufwärmsatz"><input type="checkbox" name="warm"${warmOn?' checked':''}><span>A</span></label>`:''}
        <button class="btn">${editing?'✓ Ändern':'＋ Satz'}</button></div>
    </form>
    ${openOpts===id?exOpts(id,e):''}
  </div>`;
}

/* Muskeln im Training: zusammengeklappt nur eine Zeile („Brust, Trizeps“), aufgeklappt die Figur.
   Ob sie offen ist, merkt sich die App (settings.showMus). Neue Übungen zeigen sie immer. */
let musForce=null;   // Übung, bei der die Figur gerade erzwungen offen ist (neu angelegt)
function musToggle(id,e){
  const on=state.settings.showMus||musForce===id;
  return `<button type="button" class="mus-toggle${on?' on':''}" data-mustg="${id}" aria-expanded="${on}">
      <span class="mt-txt"><b>Trainierte Muskeln<span class="beta">Beta</span></b><small data-mus-sum="${id}">${esc(musSummary(e?.muscles))||'Muskeln eintragen'}</small></span>
      <span class="mt-act">${on?'Figur ausblenden':'Figur zeigen'}<i aria-hidden="true">›</i></span></button>
    ${on?musEditor(id):''}`;
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-mustg]');if(!b)return;
  const id=b.dataset.mustg, on=state.settings.showMus||musForce===id;
  state.settings.showMus=!on;musForce=null;save();renderSession();
  if(!on)figIntro(document.querySelector('.ex-opts'));
});

// „⋯“-Bereich einer Übung: Muskeln, Ziel, Notiz, heute tauschen
function exOpts(id,e){
  const t=e?.target||{};
  return `<div class="ex-opts" data-for="${id}">
    ${musToggle(id,e)}
    <div class="opt-row">
      <div class="goal-in"><span class="lbl">Ziel (Sätze × Wdh. von–bis)</span>
        <div><input data-goal="sets" inputmode="numeric" placeholder="3" value="${t.sets??''}" aria-label="Ziel: Anzahl Sätze"><span>×</span>
        <input data-goal="lo" inputmode="numeric" placeholder="8" value="${t.lo??''}" aria-label="Ziel: Wiederholungen von"><span>–</span>
        <input data-goal="hi" inputmode="numeric" placeholder="10" value="${t.hi??''}" aria-label="Ziel: Wiederholungen bis"></div></div>
    </div>
    <label>Notiz zur Übung<textarea data-note="${id}" maxlength="200" rows="2" placeholder="z. B. Sitz auf Stufe 4, Griff eng">${esc(e?.note||'')}</textarea></label>
    <form class="swap-form" data-swap="${id}" autocomplete="off">
      <label>Nur heute ersetzen durch<input name="ex" list="exNames" maxlength="60" placeholder="z. B. Hackenschmidt"></label>
      <button class="btn ghost">Tauschen</button>
    </form>
  </div>`;
}

// Neuen Satz anlegen (legt das Training an, falls es noch keins gibt)
function addSet(ex,kgv,reps,warm,t=Date.now()){
  const s=state.session, f=findDay(s.planId,s.dayId);
  if(!s.start&&s.date===today())startTraining(true);   // erster Satz heute startet die Uhr automatisch
  let w=curWorkout();
  if(!w){w={id:uid(),date:s.date,planId:f.p.id,dayId:f.d.id,planName:f.p.name,dayName:f.d.name};state.workouts.push(w)}
  if(s.start&&!w.start)w.start=s.start;
  const set={id:uid(),wid:w.id,ex,kg:kgv,reps,t};
  if(warm)set.warm=true;
  state.sets.push(set);
  delete state.marks[s.date];   // an diesem Tag wurde trainiert → kein Ruhetag mehr
  return set;
}

// Satz speichern oder ändern (ein Empfänger für alle Übungs-Karten)
document.addEventListener('submit',e=>{
  const form=e.target.closest('.set-form');if(!form)return;
  e.preventDefault();
  const s=state.session, f=s&&findDay(s.planId,s.dayId);if(!f||!f.d)return;
  const w8=num(form.kg.value), reps=parseInt(form.reps.value,10), warm=!!form.warm?.checked;
  if(isNaN(w8)){shake(form.kg);return}
  if(!(reps>=1&&reps<=200)){shake(form.reps);return}
  if(form.dataset.editSet){   // bestehenden Satz ändern
    const x=state.sets.find(y=>y.id===form.dataset.editSet);
    if(x){x.kg=w8;x.reps=reps;if(warm)x.warm=true;else delete x.warm;freshSet=x.id}
    editSet=null;renderAll();save();return;
  }
  // Neuer Bestwert? (nur Arbeitssätze, und nur wenn es schon frühere gab)
  const prev=state.sets.filter(x=>x.ex===form.dataset.ex&&work(x));
  const best=prev.length?Math.max(...prev.map(x=>x.kg)):null;
  const bodyOnly=prev.length&&best===0&&w8===0, bestReps=bodyOnly?Math.max(...prev.map(x=>x.reps)):null;   // z. B. Klimmzüge ohne Zusatzgewicht
  const set=addSet(form.dataset.ex,w8,reps,warm);
  freshSet=set.id;
  renderAll();save();
  buzz();startRest();
  if(!warm&&best!=null&&w8>best)toast(`<span class="trophy" aria-hidden="true">🏆</span> Neuer Bestwert bei <b>${esc(exName(set.ex))}</b>: ${kg(w8)}`);
  else if(!warm&&bodyOnly&&reps>bestReps)toast(`<span class="trophy" aria-hidden="true">🏆</span> Neuer Bestwert bei <b>${esc(exName(set.ex))}</b>: ${reps} Wdh.`);
});
// − / + neben kg und Wdh.: Gewicht in Schritten (Einstellungen, Standard 2,5 kg), Wiederholungen in 1er-Schritten
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-stp]');if(!b)return;
  const [name,dir]=b.dataset.stp.split('|'), inp=b.closest('form').elements[name];
  const step=name==='kg'?state.settings.step:1;
  let v=name==='kg'?num(inp.value):parseInt(inp.value,10);if(isNaN(v))v=0;
  v=Math.max(name==='kg'?0:1,Math.round((v+(+dir)*step)*100)/100);
  inp.value=name==='kg'?String(v).replace('.',','):v;
  if(moving())inp.animate([{transform:`translateY(${dir>0?-4:4}px)`,opacity:.4},{transform:'none',opacity:1}],{duration:220,easing:SOFT});
});
// Falsche Eingabe: Feld wackelt kurz
function shake(el){
  el.focus();
  if(moving())el.animate([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(-3px)'},{transform:'translateX(0)'}],{duration:320});
}

// Übung nur für heute tauschen (z. B. Gerät belegt) – der Plan bleibt, wie er ist
document.addEventListener('submit',e=>{
  const form=e.target.closest('.swap-form');if(!form)return;
  e.preventDefault();
  const s=state.session, cur=form.dataset.swap, orig=swapOf(cur)||cur, id=exId(form.ex.value);
  if(!s||!id||id===cur){shake(form.ex);return}
  s.swap={...s.swap};
  if(id===orig)delete s.swap[orig];else s.swap[orig]=id;
  openOpts=null;renderAll();save();
  toast(`↔ Heute <b>${esc(exName(id))}</b> statt ${esc(exName(orig))}`);
});

// Ziel und Notiz werden beim Verlassen des Feldes gespeichert
$('sList').addEventListener('change',e=>{
  const t=e.target, box=t.closest('.ex-opts');if(!box)return;
  const ex=exById(box.dataset.for);if(!ex)return;
  if(t.dataset.note!==undefined)ex.note=t.value.trim().slice(0,200);
  else if(t.dataset.goal){
    const v=k=>parseInt(box.querySelector(`[data-goal="${k}"]`).value,10);
    let [n,lo,hi]=[v('sets'),v('lo'),v('hi')];
    if(!(lo>=1))lo=hi;if(!(hi>=1))hi=lo;
    if(n>=1&&n<=20&&lo>=1&&hi<=100){ex.target={sets:n,lo:Math.min(lo,hi),hi:Math.max(lo,hi)}}
    else if(!box.querySelector('[data-goal="sets"]').value&&isNaN(lo))delete ex.target;   // alles leer = kein Ziel
    else return;
  }else return;
  save();   // die Karte zeigt die Änderung, sobald du „⋯“ wieder schließt
});

$('restSel').addEventListener('change',()=>{state.settings.rest=+$('restSel').value;save()});
$('warmTg').addEventListener('change',()=>{state.settings.warm=$('warmTg').checked;renderSession();save()});
$('sDate').addEventListener('change',()=>{if(state.session&&$('sDate').value){state.session.date=$('sDate').value;renderAll();save()}});

// Übung dauerhaft zum Tag hinzufügen – gleicher Name = gleiche Übung, auch aus anderen Plänen
$('sAdd').addEventListener('submit',e=>{
  e.preventDefault();
  const s=state.session, f=s&&findDay(s.planId,s.dayId), known=isKnownEx($('sAddName').value), id=exId($('sAddName').value);
  if(!f||!f.d||!id){shake($('sAddName'));return}
  const isNew=!f.d.ex.includes(id);
  if(isNew)f.d.ex.push(id);
  if(!known){openOpts=id;musForce=id}   // ganz neue Übung → gleich die Muskeln eintragen lassen
  $('sAddName').value='';
  renderAll();save();
  const card=document.querySelector(`.set-form[data-ex="${id}"]`)?.closest('.ex-card');
  if(isNew)rise([card]);
  if(!known){figIntro(card);card?.scrollIntoView({behavior:moving()?'smooth':'auto',block:'start'});toast('💪 Tipp auf der Figur an, welche Muskeln die Übung trainiert')}
});

/* Training starten: merkt sich die Startzeit → daraus wird die Dauer */
function startTraining(quiet){
  const s=state.session;if(!s||s.start)return;
  s.start=Date.now();
  const w=curWorkout();if(w&&!w.start)w.start=s.start;
  if(quiet)return;
  save();renderSession();buzz();
  toast('▶ Training läuft – viel Erfolg!');
  pop($('sClock'));
}
$('sGo').addEventListener('click',()=>startTraining());

$('sDone').addEventListener('click',()=>{
  const s=state.session, d=s?.date, w=curWorkout();
  if(w&&s.start){w.start=w.start||s.start;w.end=Date.now()}
  const sets=w?setsOfW(w.id).filter(work):[];
  stopRest();state.session=null;editSet=openOpts=null;save();
  if(d&&state.workouts.some(x=>x.date===d)){calSel=d;calMonth=new Date(parseDay(d).getFullYear(),parseDay(d).getMonth(),1);location.hash='#kalender'}
  else location.hash='#training';
  if(w&&sets.length)setTimeout(()=>showSummary(w),moving()?350:0);   // nach dem Seitenwechsel
  updateWake();
});

/* Zusammenfassung nach „Training beenden“: Dauer, Sätze, Volumen, Vergleich mit dem letzten Mal desselben Tags, neue Bestwerte */
function showSummary(w){
  const sets=setsOfW(w.id).filter(work), vol=sets.reduce((a,x)=>a+x.kg*x.reps,0), m=durMin(w);
  const prevW=state.workouts.filter(x=>x.id!==w.id&&x.dayId===w.dayId&&x.date<w.date).sort((a,b)=>b.date.localeCompare(a.date))[0];
  const prevVol=prevW?setsOfW(prevW.id).filter(work).reduce((a,x)=>a+x.kg*x.reps,0):0;
  const pct=prevVol?(vol/prevVol-1)*100:null;
  const prs=prList(datedSets()).filter(p=>p.date===w.date&&sets.some(x=>x.ex===p.ex));
  const tile=(lbl,v)=>`<div><b class="num">${v}</b><small>${lbl}</small></div>`;
  const d=$('sumDlg');
  d.innerHTML=`<div class="ask-ico sum-ico" aria-hidden="true">💪</div>
    <h3 id="sumTitle">Geschafft!</h3>
    <p>${esc(w.dayName)} · ${dayLong(w.date)}</p>
    <div class="sum-tiles">${tile('Dauer',m>=1?durTxt(m):'–')}${tile('Sätze',sets.length)}${tile('Volumen',tonnes(vol))}</div>
    ${pct!=null?`<p class="sum-cmp ${trend(pct)}">${pct>=0.5?'▲':pct<=-0.5?'▼':'●'} <b>${pctTxt(pct)}</b> Volumen im Vergleich zum letzten Mal <span>(${dayShort(prevW.date)})</span></p>`
      :`<p class="sum-cmp">Erstes Training „${esc(w.dayName)}“ – ab dem nächsten Mal siehst du hier den Vergleich.</p>`}
    ${prs.length?`<div class="sum-prs"><b>${prs.length===1?'Neuer Bestwert':plural(prs.length,'neuer Bestwert','neue Bestwerte')}</b>${prs.slice(0,4).map(p=>`<span>🏆 ${esc(exName(p.ex))} <i class="num">${prTxt(p)}</i></span>`).join('')}</div>`:''}
    <div class="ask-btns one"><button type="button" class="btn" data-close>Super!</button></div>`;
  openDlg(d);
  if(prs.length)buzz(2);
}
/* Fenster öffnen/schließen mit Animation – für Einstellungen und Zusammenfassung */
function openDlg(d){
  d.classList.remove('out');d.showModal();
  d.onclick=e=>{if(e.target===d||e.target.closest('[data-close]'))closeDlg(d)};
  d.oncancel=e=>{e.preventDefault();closeDlg(d)};
}
function closeDlg(d){
  if(!d.open)return;
  if(!moving()){d.close();return}
  d.classList.add('out');setTimeout(()=>{d.close();d.classList.remove('out')},190);
}

// Trainingsuhr: läuft ab „Training starten“ (bzw. dem ersten Satz) sekundengenau mit
function updateClock(){
  const s=state.session, on=!!(s&&s.start);
  const el=$('sClock');
  el.hidden=!on;
  if(on)el.textContent='⏱ '+clockTxt(Date.now()-s.start);
  // Startknopf nur heute und solange das Training noch nicht läuft
  $('sStart').hidden=!s||on||s.date!==today();
  const lbl=on?'■ Training beenden':'Fertig';if($('sDone').textContent!==lbl)$('sDone').textContent=lbl;
  $('sDone').classList.toggle('ghost',!on);
  // Hinweis auf der Startseite: „Training läuft“
  const live=$('live'), f=on&&findDay(s.planId,s.dayId);
  live.hidden=!f?.d;
  // nur beim ersten Mal (oder anderem Tag) neu bauen – danach nur die Uhrzeit ändern, sonst startet der Puls-Punkt jede Sekunde neu
  if(f?.d){
    if(live.dataset.day!==s.dayId+s.start){live.dataset.day=s.dayId+s.start;live.innerHTML=`<span class="pulse" aria-hidden="true"></span><div><b>Training läuft · ${esc(f.d.name)}</b><span class="num">${clockTxt(Date.now()-s.start)}</span></div><i aria-hidden="true">Weiter ›</i>`;}
    else live.querySelector('.num').textContent=clockTxt(Date.now()-s.start);
  }else delete live.dataset.day;
  updateWake();
}
/* Bildschirm anlassen, solange ein Training läuft (Einstellung „Bildschirm anlassen“).
   Das iPhone gibt die Sperre selbst wieder frei, wenn die App in den Hintergrund geht – beim Zurückkommen holen wir sie neu. */
let wakeLock=null, wakeBusy=false;
async function updateWake(){
  const want=!!(state.settings.wake&&state.session?.start&&!document.hidden);
  if(!('wakeLock' in navigator)||wakeBusy)return;
  if(want&&!wakeLock){
    wakeBusy=true;
    try{wakeLock=await navigator.wakeLock.request('screen');wakeLock.addEventListener('release',()=>{wakeLock=null})}catch(err){}
    wakeBusy=false;
  }else if(!want&&wakeLock){const l=wakeLock;wakeLock=null;l.release().catch(()=>{})}
}
setInterval(()=>{if(current==='einheit'||current==='training')updateClock()},1000);

/* ---------- Pausen-Timer ---------- */
const mmss=ms=>{const t=Math.ceil(ms/1000);return Math.floor(t/60)+':'+pad(t%60)};
let restT=null, restHide=null;
function startRest(){
  const sec=state.settings.rest;if(!sec||!state.session)return;
  unlockAudio();
  state.session.rest={end:Date.now()+sec*1000,dur:sec*1000};save();
  const el=$('rest'), wasHidden=el.hidden||el.classList.contains('done');
  tickRest();
  if(wasHidden&&moving())el.animate([{opacity:0,transform:'translate(-50%,30px)'},{opacity:1,transform:'translate(-50%,0)'}],{duration:450,easing:SOFT});
}
function tickRest(){
  const r=state.session?.rest, el=$('rest');
  if(!r){if(!el.classList.contains('done'))hideRest();return}
  const left=r.end-Date.now();
  if(left<=0){finishRest(Date.now()-r.end>60000);return}   // schon über eine Minute vorbei (App war zu) → still beenden
  clearTimeout(restHide);
  el.hidden=false;el.classList.remove('done');document.body.classList.add('resting');
  $('restLbl').textContent='Pause';
  $('restTime').textContent=mmss(left);
  $('restRing').style.strokeDashoffset=100*(1-left/r.dur);
  if(!restT)restT=setInterval(tickRest,250);
}
function finishRest(silent){
  if(state.session)state.session.rest=null;save();
  clearInterval(restT);restT=null;
  if(silent){hideRest();return}
  const el=$('rest');
  el.classList.add('done');$('restLbl').textContent='Pause vorbei';$('restTime').textContent='Los geht’s!';$('restRing').style.strokeDashoffset=0;
  buzz(3);beep();
  clearTimeout(restHide);restHide=setTimeout(hideRest,5000);
}
function hideRest(){
  const el=$('rest');clearInterval(restT);restT=null;
  document.body.classList.remove('resting');
  if(el.hidden)return;
  if(!moving()){el.hidden=true;el.classList.remove('done');return}
  el.animate([{opacity:1,transform:'translate(-50%,0)'},{opacity:0,transform:'translate(-50%,30px)'}],{duration:300,easing:'ease-in'}).onfinish=()=>{el.hidden=true;el.classList.remove('done')};
}
function stopRest(){if(state.session)state.session.rest=null;hideRest()}
$('rest').addEventListener('click',e=>{
  const v=e.target.closest('[data-rest]')?.dataset.rest, r=state.session?.rest;if(!v)return;
  if(v==='x'||!r){stopRest();save();return}
  r.end+=(+v)*1000;r.dur=Math.max(r.dur,r.end-Date.now());save();
  if(r.end<=Date.now()){stopRest();save()}else tickRest();
});
// App kommt aus dem Hintergrund zurück → Timer sofort aktualisieren
document.addEventListener('visibilitychange',()=>{if(!document.hidden){tickRest();updateClock()}});

/* Vibration: Android kann das direkt. Am iPhone (ab iOS 18) klappt nur ein Trick:
   ein unsichtbarer Schalter wird „angetippt“ – das iPhone gibt dabei ein kurzes Klopfen. */
function buzz(n=1){
  if(!state.settings.vib)return;
  if(navigator.vibrate&&!/iP(hone|ad)/.test(navigator.userAgent)){navigator.vibrate(n>1?[250,120,250,120,400]:25);return}
  for(let i=0;i<n;i++)setTimeout(()=>{
    const l=document.createElement('label'), c=document.createElement('input');
    c.type='checkbox';c.setAttribute('switch','');l.style.display='none';l.setAttribute('aria-hidden','true');
    l.appendChild(c);document.head.appendChild(l);l.click();l.remove();
  },i*220);
}
// Ton am Ende der Pause: drei kurze Pieptöne (nur hörbar, wenn das Handy nicht stumm ist)
let actx=null;
function unlockAudio(){   // muss einmal bei einem Tipp passieren, sonst darf die Seite später keinen Ton abspielen
  try{
    if(navigator.audioSession)navigator.audioSession.type='transient';   // iPhone: Musik nur kurz leiser, nicht stoppen
    actx=actx||new (window.AudioContext||window.webkitAudioContext)();
    if(actx.state==='suspended')actx.resume();
  }catch(err){}
}
function beep(){
  if(!actx||!state.settings.sound)return;
  try{[0,.28,.56].forEach((d,i)=>{
    const o=actx.createOscillator(), g=actx.createGain(), t=actx.currentTime+d;
    o.frequency.value=i===2?1175:880;o.connect(g);g.connect(actx.destination);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.35,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.2);
    o.start(t);o.stop(t+.22);
  })}catch(err){}
}

/* ---------- Kalender ---------- */
let calMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1), calSel=today();
function renderCal(dir=0){
  const y=calMonth.getFullYear(), m=calMonth.getMonth(), byDate=workoutsByDate(), t=today();
  $('calTitle').textContent=calMonth.toLocaleDateString('de-DE',{month:'long',year:'numeric'});
  let h=['Mo','Di','Mi','Do','Fr','Sa','So'].map(d=>`<span class="wd">${d}</span>`).join('');
  h+='<span></span>'.repeat((new Date(y,m,1).getDay()+6)%7);
  const n={train:0,rest:0,skip:0};
  for(let d=1;d<=new Date(y,m+1,0).getDate();d++){
    const ds=iso(new Date(y,m,d)), ws=byDate.get(ds)||[], st=dayStatus(ds,byDate);
    if(st==='train')n.train+=ws.length;else if(st==='skip')n.skip++;else if(st)n.rest++;
    const tag=st==='train'?`<span class="tag">${esc(ws[0].dayName)}</span>${ws.length>1?`<span class="more">+${ws.length-1}</span>`:''}`
      :st?`<span class="tag ${st}">${STATUS_TAG[st]}</span>`:'';
    h+=`<button type="button" class="cd ${st||''}${ds===t?' today':''}${ds===calSel?' sel':''}" data-date="${ds}" aria-label="${dayLong(ds)}${ws.length?': '+ws.map(w=>w.dayName).join(', '):st?': '+(st==='skip'?'ausgelassen':'Ruhetag'):''}">
      <span class="n">${d}</span>${tag}</button>`;
  }
  $('cal').innerHTML=h;
  $('calCount').innerHTML=`<span><i class="lg train"></i>${plural(n.train,'Training','Trainings')}</span><span><i class="lg rest"></i>${plural(n.rest,'Ruhetag','Ruhetage')}</span><span><i class="lg skip"></i>${n.skip} ausgelassen</span>`;
  // Monat wechseln: Kalender gleitet aus der passenden Richtung herein
  if(dir&&moving())$('cal').animate([{opacity:0,transform:`translateX(${dir*28}px)`},{opacity:1,transform:'none'}],{duration:420,easing:SOFT});
  renderCalDetail(byDate.get(calSel)||[],dayStatus(calSel,byDate));
}
function renderCalDetail(ws,st){
  if(!ws.length){
    const past=calSel<=today(), p=activePlan();
    const info={auto:'Kein Training getrackt – automatisch als Ruhetag eingetragen.',rest:'Als Ruhetag markiert.',skip:'Als ausgelassen markiert – das Training ist ausgefallen.'}[st]
      ||(calSel===today()?'Heute noch kein Training.':calSel>today()?'Dieser Tag liegt in der Zukunft.':'Vor deinem ersten Start mit dem Tracker.');
    $('calDetail').innerHTML=`<div class="card"><h2>${dayLong(calSel)}</h2><p class="hint">${info}</p>
      ${past?`<div class="mark-seg" role="group" aria-label="Was war an diesem Tag?">
        <button type="button" data-mark="rest" class="${st==='rest'||st==='auto'?'on':''}"><span aria-hidden="true">😴</span> Ruhetag</button>
        <button type="button" data-mark="skip" class="${st==='skip'?'on':''}"><span aria-hidden="true">⏭</span> Ausgelassen</button></div>
      ${p?`<h3 class="sub">Training nachtragen</h3><div class="mini-days">${p.days.map(d=>`<button type="button" class="btn ghost" data-backfill="${d.id}">${esc(d.name)}</button>`).join('')}</div>`:''}`:''}
    </div>`;
    return;
  }
  $('calDetail').innerHTML=ws.map(w=>{
    const sets=setsOfW(w.id), vol=sets.filter(work).reduce((a,s)=>a+s.kg*s.reps,0), dur=durMin(w);
    const canEdit=findDay(w.planId,w.dayId)?.d;
    const groups=[...new Set(sets.map(s=>s.ex))].map(id=>{
      const list=sets.filter(s=>s.ex===id);
      return `<div class="ex-group"><div class="ex-head">${esc(exName(id))}<span class="num">${plural(list.filter(work).length,'Satz','Sätze')}</span></div>
        <div class="chips">${list.map(s=>`<span class="chip num${s.warm?' warm':''}">${s.warm?'A · ':''}${setTxt(s)}</span>`).join('')}</div></div>`;
    }).join('');
    return `<div class="card">
      <div class="wo-head"><div><h2>${esc(w.dayName)}</h2><span class="hint">${dayLong(w.date)} · ${esc(w.planName)}${dur>=1?` · ⏱ ${durTxt(dur)}`:''}${w.start?` · ${new Date(w.start).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})} Uhr`:''}</span></div>
        <span class="vol num"><b data-vol="${vol}">${kg(vol)}</b><small>Volumen</small></span></div>
      ${groups}
      <div class="acts">${canEdit?`<button class="btn ghost" type="button" data-edit="${w.id}">Bearbeiten</button>`:''}<button class="btn ghost danger" type="button" data-wdel="${w.id}">Löschen</button></div>
    </div>`;
  }).join('');
  document.querySelectorAll('#calDetail [data-vol]').forEach(el=>countTo(el,+el.dataset.vol,kg));
}
$('calPrev').addEventListener('click',()=>{calMonth=new Date(calMonth.getFullYear(),calMonth.getMonth()-1,1);renderCal(-1)});
$('calNext').addEventListener('click',()=>{calMonth=new Date(calMonth.getFullYear(),calMonth.getMonth()+1,1);renderCal(1)});

/* ---------- Fortschritt: Kennzahlen und Diagramm ---------- */
const METRIC={
  max:{name:'Schwerster Satz',hint:'Pro Training der schwerste Satz dieser Übung.'},
  orm:{name:'Geschätztes Maximum',hint:'Was du rechnerisch für 1 Wiederholung schaffen würdest: Gewicht × (1 + Wiederholungen ÷ 30), bester Satz des Tages. So lassen sich Sätze mit unterschiedlich vielen Wiederholungen vergleichen.'},
  vol:{name:'Volumen',hint:'Pro Training alle Sätze dieser Übung zusammengezählt (Gewicht × Wiederholungen).'},
  reps:{name:'Meiste Wiederholungen',hint:'Übung ohne Gewicht: pro Training der Satz mit den meisten Wiederholungen.'}
};
let progEx=null;

function renderExFilter(all){
  // nur Übungen mit Einträgen, die zuletzt trainierte zuerst
  const last=new Map();
  all.forEach(s=>{if(!last.has(s.ex)||s.date>last.get(s.ex))last.set(s.ex,s.date)});
  const list=[...last.keys()].sort((a,b)=>last.get(b).localeCompare(last.get(a)));
  if(!list.includes(progEx))progEx=list[0]||null;
  $('aEx').innerHTML=list.map(id=>`<option value="${id}"${id===progEx?' selected':''}>${esc(exName(id))}</option>`).join('');
}

// Ein Punkt pro Trainingstag: schwerster Satz, geschätztes Maximum und Volumen
function daily(all,ex,days){
  const from=days?iso(new Date(Date.now()-days*864e5)):'';
  const by=new Map();
  all.filter(s=>s.ex===ex&&s.date>=from).sort((a,b)=>a.date.localeCompare(b.date)||a.t-b.t)
    .forEach(s=>{if(!by.has(s.date))by.set(s.date,[]);by.get(s.date).push(s)});
  return [...by].map(([date,sets])=>({date,sets,
    max:Math.max(...sets.map(s=>s.kg)),orm:Math.max(...sets.map(orm)),vol:sets.reduce((a,s)=>a+s.kg*s.reps,0),reps:Math.max(...sets.map(s=>s.reps))}));
}

function renderStats(all,pts,metric){
  if(metric==='reps'){   // Übung ohne Gewicht
    const mine=all.filter(s=>s.ex===progEx), top=mine.reduce((b,s)=>!b||s.reps>b.reps?s:b,null);
    const first=pts[0], last=pts[pts.length-1], diff=pts.length>1?last.reps-first.reps:null;
    const tile=(lbl,n,f,sub)=>`<div class="stat"><div class="lbl">${lbl}</div><div class="val num"${n==null?'>–':` data-n="${n}" data-f="${f}">`}</div><div class="sub">${sub}</div></div>`;
    $('stats').innerHTML=tile('Bestwert',top.reps,'r',dayShort(top.date))+tile('Zuletzt',last?last.reps:null,'r','meiste Wdh. beim letzten Training')
      +tile('Trainings',pts.length,'int','im Zeitraum')+tile('Veränderung',diff,'d',diff==null?'ab 2 Trainings':'erstes → letztes');
    const FMT={r:v=>Math.round(v)+' Wdh.',int:v=>String(Math.round(v)),d:v=>(v>=0.5?'▲ +':v<=-0.5?'▼ ':'± ')+Math.round(v)+' Wdh.'};
    document.querySelectorAll('#stats [data-n]').forEach(el=>countTo(el,+el.dataset.n,FMT[el.dataset.f]));
    return;
  }
  const best=all.filter(s=>s.ex===progEx).reduce((b,s)=>!b||s.kg>b.kg?s:b,null);
  const first=pts[0], last=pts[pts.length-1], diff=pts.length>1?last[metric]-first[metric]:null;
  // data-n = Zahl, die hochgezählt wird; data-f = wie sie angezeigt wird
  const tile=(lbl,n,f,sub)=>`<div class="stat"><div class="lbl">${lbl}</div><div class="val num"${n==null?'>–':` data-n="${n}" data-f="${f}">`}</div><div class="sub">${sub}</div></div>`;
  $('stats').innerHTML=
    tile('Bestwert',best.kg,'kg',`${setTxt(best)} · ${dayShort(best.date)}`)+
    tile('Geschätztes Maximum',last?last.orm:null,'kg','beim letzten Training')+
    tile('Trainings',pts.length,'int','im Zeitraum')+
    tile('Veränderung',diff,'diff',diff==null?'ab 2 Trainings':'erstes → letztes');
  const FMT={kg,int:v=>String(Math.round(v)),diff:v=>(v>0.05?'▲ +':v<-0.05?'▼ ':'± ')+kg(v)};
  document.querySelectorAll('#stats [data-n]').forEach(el=>countTo(el,+el.dataset.n,FMT[el.dataset.f]));
}

// „Schöne“ Schrittweite für die Achse: 1, 2, 2,5 oder 5 mal 10er-Potenz
function niceStep(raw){const p=Math.pow(10,Math.floor(Math.log10(raw))),f=raw/p;return (f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*p}

let chartPts=[], chartMetric='max';
/* Liniendiagramm zeichnen – wird für Übungen und fürs Körpergewicht benutzt.
   c = {svg, box, tip, pts:[{date, v}], tipHtml(p), empty: Text ohne Daten, unit(v): Beschriftung} */
function drawChart(c,anim){
  const svg=c.svg, box=c.box;
  c.tip.hidden=true;svg._c=c;
  const W=box.clientWidth||600, H=box===$('bwBox')?200:260, P={l:52,r:18,t:22,b:30};
  svg.style.height=H+'px';
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  const pts=c.pts;
  if(!pts.length){svg.innerHTML=`<text class="ax" x="${W/2}" y="${H/2}" text-anchor="middle">${c.empty}</text>`;svg._xy=null;return}
  // Zeitachse (x) nach echtem Datum, Werteachse (y) mit etwas Luft oben und unten
  const t=pts.map(p=>parseDay(p.date).getTime()), t0=t[0], t1=t[t.length-1];
  const vals=pts.map(p=>p.v);
  let lo=Math.min(...vals), hi=Math.max(...vals);
  const span=(hi-lo)||hi*.1||1;
  lo=Math.max(0,lo-span*.2);hi=hi+span*.2;
  const step=niceStep((hi-lo)/4);
  lo=Math.floor(lo/step)*step;hi=Math.ceil(hi/step)*step;
  const X=v=>t1===t0?(P.l+W-P.r)/2:P.l+(v-t0)/(t1-t0)*(W-P.l-P.r);
  const Y=v=>P.t+(hi-v)/(hi-lo)*(H-P.t-P.b);
  let g='<g class="grid">';
  for(let v=lo;v<=hi+1e-9;v+=step)g+=`<line x1="${P.l}" x2="${W-P.r}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${P.l-8}" y="${Y(v)+4}" text-anchor="end">${kgFmt.format(v)}</text>`;
  g+='</g>';
  const longRange=t1-t0>300*864e5, n=t1===t0?1:Math.min(4,pts.length);
  for(let i=0;i<n;i++){
    const tv=n===1?t0:t0+(t1-t0)*i/(n-1);
    const lbl=new Date(tv).toLocaleDateString('de-DE',longRange?{month:'2-digit',year:'2-digit'}:{day:'2-digit',month:'2-digit'});
    g+=`<text class="ax" x="${X(tv)}" y="${H-8}" text-anchor="${n===1?'middle':i===0?'start':i===n-1?'end':'middle'}">${lbl}</text>`;
  }
  const xy=pts.map((p,i)=>[X(t[i]),Y(p.v)]);
  const line=xy.map(([x,y],i)=>(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)).join(' ');
  const fade=svg.id+'Fade';
  const area=pts.length>1?`<path class="area" d="${line} L${xy[xy.length-1][0]} ${H-P.b} L${xy[0][0]} ${H-P.b}Z" fill="url(#${fade})"/>`:'';
  const [lx,ly]=xy[xy.length-1];
  svg.innerHTML=`<defs><linearGradient id="${fade}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6b00" stop-opacity=".22"/><stop offset="1" stop-color="#ff6b00" stop-opacity="0"/></linearGradient></defs>
    ${g}${area}<path class="line" d="${line}"/>
    ${xy.map(([x,y])=>`<circle class="pt" cx="${x}" cy="${y}" r="4"/>`).join('')}
    <text class="lab" x="${lx}" y="${ly-12}" text-anchor="${pts.length>1?'end':'middle'}">${kg(pts[pts.length-1].v)}</text>
    <line class="cross" y1="${P.t}" y2="${H-P.b}" visibility="hidden"/>
    <circle class="pt hot" r="6" visibility="hidden"/>
    <rect x="0" y="0" width="${W}" height="${H}" fill="transparent"/>`;
  svg._xy=xy;
  svg.setAttribute('aria-label',`${c.label}: ${pts.length} Einträge, zuletzt ${kg(pts[pts.length-1].v)}`);
  // Animation: Linie zeichnet sich von links nach rechts, Fläche blendet ein, Punkte erscheinen nacheinander
  if(anim&&moving()){
    const path=svg.querySelector('.line'), len=path.getTotalLength();
    path.animate([{strokeDasharray:len,strokeDashoffset:len},{strokeDasharray:len,strokeDashoffset:0}],{duration:900,easing:SOFT});
    svg.querySelector('.area')?.animate([{opacity:0},{opacity:1}],{duration:700,delay:300,fill:'backwards'});
    svg.querySelectorAll('.pt:not(.hot)').forEach((el,i)=>el.animate([{opacity:0},{opacity:1}],
      {duration:300,delay:150+i*(700/pts.length),fill:'backwards'}));
    svg.querySelector('.lab').animate([{opacity:0},{opacity:1}],{duration:400,delay:800,fill:'backwards'});
  }
}
function renderChart(anim){
  drawChart({svg:$('chart'),box:$('chartBox'),tip:$('tip'),label:METRIC[chartMetric].name,
    pts:chartPts.map(p=>({...p,v:p[chartMetric]})),empty:'In diesem Zeitraum kein Training mit dieser Übung.',
    tipHtml:p=>`<span>${dayShort(p.date)}</span><b class="num">${chartMetric==='reps'?p.v+' Wdh.':kg(p.v)}</b><span class="num">${p.sets.map(setTxt).join(' · ')}</span>`},anim);
}

// Antippen / Drüberfahren: nächster Punkt wird hervorgehoben, Details im Kästchen
function showTip(e){
  const svg=e.currentTarget, xy=svg._xy, c=svg._c;if(!xy)return;
  const r=svg.getBoundingClientRect(), vb=svg.viewBox.baseVal, x=(e.clientX-r.left)*(vb.width/r.width);
  let i=0;xy.forEach(([px],j)=>{if(Math.abs(px-x)<Math.abs(xy[i][0]-x))i=j});
  const [px,py]=xy[i], cross=svg.querySelector('.cross'), hot=svg.querySelector('.hot');
  cross.setAttribute('x1',px);cross.setAttribute('x2',px);cross.setAttribute('visibility','visible');
  hot.setAttribute('cx',px);hot.setAttribute('cy',py);hot.setAttribute('visibility','visible');
  const tip=c.tip;
  tip.innerHTML=c.tipHtml(c.pts[i]);
  tip.hidden=false;
  const half=tip.offsetWidth/2, z=lupe(c.tip.parentElement), w=r.width/z, h=r.height/z;   // z: am großen Bildschirm ist die Seite vergrößert
  tip.style.left=Math.min(Math.max(px*w/vb.width,half),w-half)+'px';
  tip.style.top=Math.max(0,py*h/vb.height-tip.offsetHeight-14)+'px';
}
function hideTip(e){const svg=e.currentTarget;if(svg._c)svg._c.tip.hidden=true;svg.querySelectorAll('.cross,.hot').forEach(el=>el.setAttribute('visibility','hidden'))}
['chart','bwChart'].forEach(id=>{
  $(id).addEventListener('pointermove',showTip);
  $(id).addEventListener('pointerdown',showTip);
  $(id).addEventListener('pointerleave',hideTip);
});

/* ---------- Woche: Übersicht über eine Trainingswoche ---------- */
let woOff=0;   // 0 = diese Woche, -1 = letzte Woche …
const weekStart=off=>addDays(addDays(today(),-((parseDay(today()).getDay()+6)%7)),off*7);
// Kennzahlen einer Woche
function weekData(mon){
  const sun=addDays(mon,6);
  const ws=state.workouts.filter(w=>w.date>=mon&&w.date<=sun).sort((a,b)=>a.date.localeCompare(b.date)||(a.start||0)-(b.start||0));
  const ids=new Set(ws.map(w=>w.id));
  const sets=state.sets.filter(x=>ids.has(x.wid)&&work(x));
  return {mon,sun,ws,sets,vol:sets.reduce((a,x)=>a+x.kg*x.reps,0),min:ws.reduce((a,w)=>a+durMin(w),0)};
}
function renderWoche(){
  const cur=weekData(weekStart(woOff)), prev=weekData(weekStart(woOff-1));
  const kw=kwOf;
  $('woTitle').textContent=woOff===0?'Diese Woche':woOff===-1?'Letzte Woche':'KW '+kw(cur.mon);
  $('woRange').textContent=`KW ${kw(cur.mon)} · ${dayShort(cur.mon).slice(4)} – ${dayShort(cur.sun).slice(4)}`;
  $('woNext').disabled=woOff>=0;
  // Vergleich mit der Woche davor
  const cmp=(a,b,f)=>b?`${a>=b?'▲':'▼'} ${f(Math.abs(a-b))} zur Vorwoche`:a?'Vorwoche: –':'';
  const tile=(lbl,n,f,sub)=>`<div class="stat"><div class="lbl">${lbl}</div><div class="val num" data-n="${n}" data-f="${f}"></div><div class="sub">${sub}</div></div>`;
  $('woStats').innerHTML=
    tile('Trainings',cur.ws.length,'int',cmp(cur.ws.length,prev.ws.length,String))+
    tile('Trainingszeit',cur.min,'dur',cmp(cur.min,prev.min,durTxt))+
    tile('Arbeitssätze',cur.sets.length,'int',cmp(cur.sets.length,prev.sets.length,String))+
    tile('Volumen',cur.vol,'kg',cmp(cur.vol,prev.vol,v=>kgFmt.format(Math.round(v))+' kg'));
  const FMT={int:v=>String(Math.round(v)),dur:v=>durTxt(Math.round(v)),kg:v=>kgFmt.format(Math.round(v))+' kg'};
  document.querySelectorAll('#woStats [data-n]').forEach(el=>countTo(el,+el.dataset.n,FMT[el.dataset.f]));

  // Volumen pro Tag als Säulen
  const byDate=workoutsByDate(), days=[...Array(7)].map((_,i)=>addDays(cur.mon,i));
  const vols=days.map(d=>cur.sets.filter(x=>byDate.get(d)?.some(w=>w.id===x.wid)).reduce((a,x)=>a+x.kg*x.reps,0));
  const max=Math.max(1,...vols);
  $('woDays').innerHTML=days.map((d,i)=>{
    const st=dayStatus(d,byDate), w=byDate.get(d)?.[0];
    return `<button type="button" class="dbar ${st||'none'}${d===today()?' today':''}" data-cal="${d}" aria-label="${dayLong(d)}: ${vols[i]?kg(vols[i]):st==='skip'?'ausgelassen':'kein Training'}">
      <span class="dv num">${vols[i]?kgFmt.format(Math.round(vols[i]/100)/10)+' t':''}</span>
      <span class="dcol"><i style="height:${vols[i]?Math.max(6,vols[i]/max*100):0}%"></i></span>
      <span class="wd-name">${parseDay(d).toLocaleDateString('de-DE',{weekday:'short'}).slice(0,2)}</span>
      <span class="wd-tag">${w?esc(w.dayName):st?STATUS_TAG[st]:''}</span></button>`;
  }).join('');
  if(moving())$('woDays').querySelectorAll('.dcol i').forEach((el,i)=>el.animate([{transform:'scaleY(0)'},{transform:'scaleY(1)'}],{duration:700,delay:i*50,easing:SOFT,fill:'backwards'}));

  renderMuscleMap(cur);

  // Trainings der Woche
  $('woList').innerHTML=cur.ws.length?cur.ws.map(w=>{
    const sets=setsOfW(w.id).filter(work), m=durMin(w);
    return `<button class="list-row" type="button" data-cal="${w.date}"><b>${esc(w.dayName)}</b><span>${dayShort(w.date)}${m>=1?' · ⏱ '+durTxt(m):''} · ${plural(sets.length,'Satz','Sätze')} · ${kg(sets.reduce((a,x)=>a+x.kg*x.reps,0))}</span><i aria-hidden="true">›</i></button>`;
  }).join(''):'<p class="hint pad">In dieser Woche kein Training.</p>';
}
/* Muskel-Übersicht: wie viele Sätze hat jeder Muskel diese Woche bekommen?
   Stark trainiert = 1 Satz, leicht mittrainiert = ½ Satz */
let musSel=null;   // angetippter Muskel
const MUS_LVL=n=>n<=0?'w0':n<4?'w1':n<10?'w2':'w3';
function muscleScores(sets){
  const sc={}, by={};   // by[muskel][übung] = Punkte
  sets.forEach(x=>Object.entries(exById(x.ex)?.muscles||{}).forEach(([k,v])=>{
    const pt=v===2?1:.5;sc[k]=(sc[k]||0)+pt;
    (by[k]=by[k]||{})[x.ex]=(by[k][x.ex]||0)+pt;
  }));
  return {sc,by};
}
function renderMuscleMap(cur){
  const {sc,by}=muscleScores(cur.sets);
  const cls=k=>MUS_LVL(sc[k]||0)+(k===musSel?' sel':'');
  // Figur nur einmal zeichnen – danach nur die Farben ändern, damit sie weich überblenden
  if(!$('musMap').querySelector('svg'))$('musMap').innerHTML=figureSVG(cls,{label:'Muskeln dieser Woche'});
  else $('musMap').querySelectorAll('.mu').forEach(el=>el.setAttribute('class','mu '+cls(el.dataset.mu)));
  const fmt=n=>kgFmt.format(n);
  if(musSel){
    const ex=Object.entries(by[musSel]||{}).sort((a,b)=>b[1]-a[1]);
    $('musInfo').innerHTML=`<b>${MUSCLES[musSel]}</b>: ${fmt(sc[musSel]||0)} Sätze${ex.length?' · '+ex.map(([id,n])=>`${esc(exName(id))} ${fmt(n)}`).join(' · '):' – diese Woche nicht trainiert'}`;
  }else $('musInfo').textContent='Tipp einen Muskel an, um zu sehen, welche Übungen ihn trainiert haben.';
  // Liste: alle Muskeln mit Sätzen, darunter die nicht trainierten
  const rows=Object.keys(MUSCLES).filter(k=>sc[k]>0).sort((a,b)=>sc[b]-sc[a]), mx=Math.max(10,...rows.map(k=>sc[k]));
  const none=Object.keys(MUSCLES).filter(k=>!sc[k]);
  $('mgBars').innerHTML=(rows.length?rows.map(k=>`<button type="button" class="mg-row ${MUS_LVL(sc[k])}${k===musSel?' sel':''}" data-musel="${k}"><span>${MUSCLES[k]}</span>
    <div class="mg-track"><i style="--w:${sc[k]/mx*100}%"></i></div><b class="num">${fmt(sc[k])}</b></button>`).join('')
    :'<p class="hint">In dieser Woche noch keine Sätze.</p>')
    +(none.length&&rows.length?`<p class="hint">Nicht trainiert: ${none.map(k=>MUSCLES[k]).join(', ')}</p>`:'');
  if(moving())$('mgBars').querySelectorAll('.mg-track i').forEach((el,i)=>el.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:700,delay:i*50,easing:SOFT,fill:'backwards'}));
}
// Muskel antippen (auf der Figur oder in der Liste)
document.addEventListener('click',e=>{
  const t=e.target.closest('#musMap [data-mu], [data-musel]');if(!t)return;
  const k=t.dataset.mu||t.dataset.musel;
  musSel=musSel===k?null:k;
  renderMuscleMap(weekData(weekStart(woOff)));
  if(musSel)musFlash(document.querySelectorAll(`#musMap .mu[data-mu="${musSel}"]`));
  if(musSel&&moving())$('musInfo').animate([{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:300,easing:SOFT});
});
function woGo(dir){
  woOff+=dir;renderWoche();
  if(moving())['woStats','woDays','musMap','mgBars'].forEach(id=>$(id).animate([{opacity:0,transform:`translateX(${dir*24}px)`},{opacity:1,transform:'none'}],{duration:420,easing:SOFT}));
}
$('woPrev').addEventListener('click',()=>woGo(-1));
$('woNext').addEventListener('click',()=>{if(woOff<0)woGo(1)});

/* ---------- Körpergewicht ---------- */
function renderBody(anim){
  const list=[...state.body].sort((a,b)=>a.date.localeCompare(b.date));
  if(!$('bwDate').value)$('bwDate').value=today();
  const last=list[list.length-1], first=list[0];
  $('bwInfo').innerHTML=last?`Aktuell <b class="num">${kg(last.kg)}</b>${list.length>1?` · seit ${dayShort(first.date)}: <b class="num">${(last.kg-first.kg>0?'+':last.kg-first.kg<0?'−':'± ')+kg(Math.abs(last.kg-first.kg))}</b>`:''}`
    :'Trag dein Gewicht ein, z. B. einmal pro Woche morgens – dann siehst du hier den Verlauf.';
  $('bwBox').hidden=!list.length;
  if(list.length)drawChart({svg:$('bwChart'),box:$('bwBox'),tip:$('bwTip'),label:'Körpergewicht',
    pts:list.map(x=>({date:x.date,v:x.kg})),empty:'',tipHtml:p=>`<span>${dayShort(p.date)}</span><b class="num">${kg(p.v)}</b>`},anim);
  $('bwList').innerHTML=list.slice(-6).reverse().map(x=>`<span class="chip num">${dayShort(x.date)} · ${kg(x.kg)}<button type="button" data-bwdel="${x.date}" aria-label="Eintrag vom ${dayShort(x.date)} löschen">×</button></span>`).join('');
}
$('bwForm').addEventListener('submit',e=>{
  e.preventDefault();
  const v=num($('bwKg').value), d=$('bwDate').value||today();
  if(!(v>=20&&v<=400)){shake($('bwKg'));return}
  state.body=state.body.filter(x=>x.date!==d);   // pro Tag nur ein Eintrag
  state.body.push({date:d,kg:v});
  $('bwKg').value='';
  save();renderBody(true);
  pop($('bwList').firstElementChild);
});

/* ---------- Fortschritt: Überblick (oben auf der Seite) ---------- */
let progRange=90, prsOpen=false, upAll=false;   // Zeitraum in Tagen (0 = alles)
const rangeFrom=()=>progRange?addDays(today(),-progRange):'';
const RANGE_TXT={30:'vor 4 Wochen',90:'vor 3 Monaten',365:'vor einem Jahr',0:'zu Beginn'};
const tonnes=v=>v>=1000?kgFmt.format(Math.round(v/100)/10)+' t':kgFmt.format(Math.round(v))+' kg';
const pctTxt=v=>(v>=0.5?'+':v<=-0.5?'−':'± ')+kgFmt.format(Math.abs(Math.round(v)))+' %';
const trend=v=>v>=0.5?'t-up':v<=-0.5?'t-down':'t-flat';
// Kalenderwoche (ISO) eines Datums
const kwOf=d=>{const t=parseDay(d);t.setDate(t.getDate()+3-(t.getDay()+6)%7);const y=new Date(t.getFullYear(),0,4);return 1+Math.round(((t-y)/864e5-3+(y.getDay()+6)%7)/7)};

/* Pro Übung: geschätztes Maximum am Anfang und am Ende des Zeitraums.
   Ab 4 Trainings zählt jeweils das bessere der ersten bzw. letzten zwei – ein schlechter Tag verfälscht so weniger. */
function strengthList(all){
  const from=rangeFrom(), inR=all.filter(s=>s.date>=from), by=new Map();
  // Übungen ganz ohne Gewicht (Klimmzüge, Dips, Liegestütze …) vergleichen die meisten Wiederholungen statt kg
  const weighted=new Set(inR.filter(s=>s.kg>0).map(s=>s.ex));
  inR.forEach(s=>{
    const reps=!weighted.has(s.ex);if(!reps&&!(s.kg>0))return;
    if(!by.has(s.ex))by.set(s.ex,new Map());
    const d=by.get(s.ex);d.set(s.date,Math.max(d.get(s.date)||0,reps?s.reps:orm(s)));
  });
  const out=[];
  by.forEach((days,ex)=>{
    const pts=[...days].sort((a,b)=>a[0].localeCompare(b[0])).map(x=>x[1]);
    if(pts.length<2)return;
    const k=pts.length>=4?2:1, a=Math.max(...pts.slice(0,k)), b=Math.max(...pts.slice(-k));
    out.push({ex,a,b,pct:(b/a-1)*100,pts,reps:!weighted.has(ex)});
  });
  return out.sort((x,y)=>y.pct-x.pct);
}
/* Alle Bestwerte, neueste zuerst – pro Übung und Tag nur einer.
   Bestwert = schwerster Satz übertroffen; bei Übungen bisher ganz ohne Gewicht: mehr Wiederholungen als je zuvor */
function prList(all){
  const best=new Map(), bestR=new Map(), out=new Map();
  [...all].sort((a,b)=>a.date.localeCompare(b.date)||a.t-b.t).forEach(s=>{
    const b=best.get(s.ex), r=bestR.get(s.ex), k=s.ex+'|'+s.date, o=out.get(k);
    if(b!=null&&s.kg>b)out.set(k,{ex:s.ex,date:s.date,kg:s.kg,reps:s.reps,before:o&&!o.bw?o.before:b});
    else if(b===0&&s.kg===0&&r!=null&&s.reps>r)out.set(k,{ex:s.ex,date:s.date,kg:0,reps:s.reps,before:o?o.before:r,bw:true});
    if(b==null||s.kg>b)best.set(s.ex,s.kg);
    if(s.kg===0)bestR.set(s.ex,Math.max(r||0,s.reps));
  });
  return [...out.values()].sort((a,b)=>b.date.localeCompare(a.date));
}
const prTxt=p=>p.bw?`${p.reps} Wdh.`:setTxt(p);
// Wie viele Wochen hintereinander mit mindestens einem Training (laufende Woche zählt mit, sobald trainiert)
function weekStreak(dates){
  const has=off=>{const m=weekStart(off),e=addDays(m,6);return dates.some(d=>d>=m&&d<=e)};
  let off=has(0)?0:-1,n=0;
  while(has(off)){n++;off--}
  return n;
}
// kleine Verlaufslinie für die Liste „Stärker geworden“
function spark(pts){
  const W=64,H=26,lo=Math.min(...pts),hi=Math.max(...pts),r=hi-lo||1;
  const xy=pts.map((v,i)=>[i/(pts.length-1)*W,H-3-(v-lo)/r*(H-6)]);
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" aria-hidden="true"><polyline points="${xy.map(p=>p.map(n=>n.toFixed(1)).join(',')).join(' ')}" pathLength="1"/><circle cx="${xy.at(-1)[0]}" cy="${xy.at(-1)[1]}" r="2.5"/></svg>`;
}

function renderOverview(all,anim){
  const from=rangeFrom(), inR=all.filter(s=>s.date>=from);
  document.querySelectorAll('#aRange [data-range]').forEach(b=>{const on=+b.dataset.range===progRange;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});

  // A – Kraft-Zahl: Durchschnitt der Veränderung aller Übungen
  const list=strengthList(all);
  const avg=list.length?list.reduce((a,x)=>a+x.pct,0)/list.length:null;
  if(avg==null){
    $('pgHero').innerHTML=`<div class="pg-lbl">Deine Kraft</div><div class="pg-big t-flat">–</div>
      <p class="hint">Sobald du eine Übung im Zeitraum zum zweiten Mal trainierst, siehst du hier, wie viel stärker du geworden bist.</p>`;
  }else{
    const n=c=>list.filter(x=>trend(x.pct)==='t-'+c).length, t=trend(avg);
    $('pgHero').innerHTML=`<div class="pg-lbl">Deine Kraft</div>
      <div class="pg-big num ${t}" data-pct="${avg}"></div>
      <div class="pg-sub">${t==='t-up'?'stärker':t==='t-down'?'schwächer':'gleich stark'} als ${RANGE_TXT[progRange]}</div>
      <div class="pg-split"><span><b>${n('up')}</b> ▲ stärker</span><span><b>${n('flat')}</b> ● gleich</span><span><b>${n('down')}</b> ▼ schwächer</span></div>
      <p class="hint">Durchschnitt aus ${plural(list.length,'Übung','Übungen')} (geschätztes Maximum, ohne Gewicht: Wiederholungen)</p>`;
    countTo($('pgHero').querySelector('[data-pct]'),avg,pctTxt);
  }

  // C – Kennzahlen (F – Bestwerte: Kachel antippen → Liste)
  const prs=prList(all), prsR=prs.filter(p=>p.date>=from);
  const dates=[...new Set(all.map(s=>s.date))];
  const tile=(lbl,n,f,sub,attr='')=>`<${attr?'button type="button"':'div'} class="stat"${attr}><div class="lbl">${lbl}</div><div class="val num" data-n="${n}" data-f="${f}"></div><div class="sub">${sub}</div></${attr?'button':'div'}>`;
  $('pgTiles').innerHTML=
    tile('Trainings',new Set(inR.map(s=>s.wid)).size,'int','im Zeitraum')+
    tile('Bewegtes Gewicht',inR.reduce((a,s)=>a+s.kg*s.reps,0),'t','alle Arbeitssätze')+
    tile('Bestwerte',prsR.length,'int',prsR.length?`<i>${prsOpen?'ausblenden':'anzeigen'} ›</i>`:'im Zeitraum',` data-prs aria-expanded="${prsOpen}"`)+
    tile('Wochen in Folge',weekStreak(dates),'int','mit Training');
  const FMT={int:v=>String(Math.round(v)),t:tonnes};
  document.querySelectorAll('#pgTiles [data-n]').forEach(el=>countTo(el,+el.dataset.n,FMT[el.dataset.f]));
  $('pgPrs').hidden=!(prsOpen&&prsR.length);
  $('pgPrs').innerHTML=`<h3>Neueste Bestwerte</h3>`+prsR.slice(0,5).map(p=>`<button type="button" class="pr-row" data-pgex="${p.ex}">
      <span class="pr-ico" aria-hidden="true">🏆</span><span><b>${esc(exName(p.ex))}</b><small>${dayShort(p.date)} · vorher ${p.bw?p.before+' Wdh.':kg(p.before)}</small></span>
      <span class="num">${prTxt(p)}</span></button>`).join('');

  // B – Stärker geworden
  const show=upAll?list:list.slice(0,5);
  $('pgUp').innerHTML=list.length?show.map(x=>`<button type="button" class="pg-row" data-pgex="${x.ex}">
      <span><b>${esc(exName(x.ex))}</b><small class="num">${x.reps?`${x.a} → ${x.b} Wdh.`:`${kg(x.a)} → ${kg(x.b)}`}</small></span>
      ${spark(x.pts)}<span class="pct num ${trend(x.pct)}">${pctTxt(x.pct)}</span></button>`).join('')
      +(list.length>5?`<button type="button" class="pg-more" data-upall>${upAll?'Weniger zeigen':`Alle ${list.length} Übungen zeigen`}</button>`:'')
    :`<p class="hint">Noch kein Vergleich möglich – dafür braucht eine Übung mindestens 2 Trainings im Zeitraum.</p>`;

  // D – Volumen pro Woche, die letzten 12 Wochen
  const weeks=[...Array(12)].map((_,i)=>{const off=i-11,mon=weekStart(off),sun=addDays(mon,6);
    return {off,mon,vol:all.filter(s=>s.date>=mon&&s.date<=sun).reduce((a,s)=>a+s.kg*s.reps,0)}});
  const max=Math.max(1,...weeks.map(w=>w.vol)), done=weeks.slice(0,11).filter(w=>w.vol);
  const avgW=done.length?done.reduce((a,w)=>a+w.vol,0)/done.length:0;
  $('pgWkInfo').innerHTML=`Letzte 12 Wochen${avgW?` · Ø <b class="num">${tonnes(avgW)}</b> pro Trainingswoche`:''} · diese Woche <b class="num">${tonnes(weeks[11].vol)}</b>. Säule antippen → Woche ansehen.`;
  $('pgWeeks').innerHTML=weeks.map(w=>`<button type="button" class="dbar${w.off===0?' cur':''}" data-wo="${w.off}" aria-label="KW ${kwOf(w.mon)}: ${w.vol?kg(w.vol):'kein Training'}">
      <span class="dcol"><i style="height:${w.vol?Math.max(5,w.vol/max*100):0}%"></i></span><span class="wd-name">${kwOf(w.mon)}</span></button>`).join('');

  if(anim&&moving()){
    $('pgWeeks').querySelectorAll('.dcol i').forEach((el,i)=>el.animate([{transform:'scaleY(0)'},{transform:'scaleY(1)'}],{duration:700,delay:i*35,easing:SOFT,fill:'backwards'}));
    $('pgUp').querySelectorAll('.spark polyline').forEach((el,i)=>el.animate([{strokeDasharray:'1',strokeDashoffset:1},{strokeDasharray:'1',strokeDashoffset:0}],{duration:900,delay:200+i*60,easing:SOFT,fill:'backwards'}));
    rise($('pgUp').children,40,10);
  }
}
$('v-fortschritt').addEventListener('click',e=>{
  const b=e.target.closest('[data-range],[data-pgex],[data-prs],[data-upall],[data-wo]');if(!b)return;
  const ds=b.dataset;
  if(ds.range!=null){if(+ds.range===progRange)return;progRange=+ds.range;renderProg(true);rise([$('pgHero'),$('pgTiles'),$('pgUp').closest('.card')],50,10);return}
  if(ds.prs!=null){const i=b.querySelector('i');if(!i)return;   // ohne Bestwerte im Zeitraum gibt's nichts aufzuklappen
    prsOpen=!prsOpen;$('pgPrs').hidden=!prsOpen;i.textContent=(prsOpen?'ausblenden':'anzeigen')+' ›';b.setAttribute('aria-expanded',prsOpen);
    if(prsOpen)rise($('pgPrs').children,40,8);return}
  if(ds.upall!=null){upAll=!upAll;renderProg(false);return}
  if(ds.wo!=null){woOff=+ds.wo;location.hash='#woche';return}
  if(ds.pgex){progEx=ds.pgex;$('aMetric').value='orm';renderProg(false);
    $('exSec').scrollIntoView({behavior:moving()?'smooth':'auto',block:'start'});pop($('chartBox'));}
});

function renderProg(anim=true){
  if(current!=='fortschritt')return;   // Diagramm nur zeichnen, wenn es sichtbar ist (braucht die Breite)
  const all=datedSets();
  renderBody(anim);
  renderOverview(all,anim);
  renderExFilter(all);
  if(!progEx){
    $('stats').innerHTML='';$('chart').innerHTML='';$('chart')._xy=null;$('chartBox').hidden=true;
    $('chartTitle').textContent='Noch keine Daten';
    $('chartHint').textContent='Sobald du unter „Training“ Sätze einträgst, siehst du hier deinen Fortschritt.';
    return;
  }
  $('chartBox').hidden=false;
  // Übung immer ohne Gewicht? Dann zählen Wiederholungen – die Auswahl „Wert“ braucht es dann nicht
  const bodyOnly=!all.some(s=>s.ex===progEx&&s.kg>0);
  $('aMetric').closest('label').hidden=bodyOnly;
  chartMetric=bodyOnly?'reps':$('aMetric').value;
  chartPts=daily(all,progEx,progRange);
  $('chartTitle').textContent=`${exName(progEx)} · ${METRIC[chartMetric].name}`;
  $('chartHint').textContent=METRIC[chartMetric].hint+(chartPts.length===1?' Ab dem zweiten Training siehst du hier eine Linie.':'');
  renderStats(all,chartPts,chartMetric);
  renderChart(anim);
}
$('aEx').addEventListener('change',()=>{progEx=$('aEx').value;renderProg()});
$('aMetric').addEventListener('change',()=>renderProg());
let resizeT;window.addEventListener('resize',()=>{clearTimeout(resizeT);resizeT=setTimeout(()=>renderProg(false),150)});

/* ---------- Pläne bearbeiten ---------- */
let openPMus=null;   // „Tag-id|Übungs-id“ – bei dieser Übung ist der Muskel-Editor offen
function renderPlans(){
  $('plans').innerHTML=state.plans.map(p=>`<div class="card plan">
    <div class="plan-head"><label>Name des Plans<input value="${esc(p.name)}" data-pname="${p.id}" maxlength="40"></label>
      <button class="btn ghost danger" type="button" data-pdel="${p.id}">Plan löschen</button></div>
    ${p.days.map(d=>`<div class="pday">
      <div class="pday-head"><input value="${esc(d.name)}" data-dname="${p.id}|${d.id}" maxlength="30" aria-label="Name des Tages">
        <button class="icon-btn" type="button" data-ddel="${p.id}|${d.id}" aria-label="Tag ${esc(d.name)} löschen">×</button></div>
      <ul class="pex">${d.ex.map((id,i)=>`<li><button type="button" class="pex-name${openPMus===d.id+'|'+id?' on':''}" data-pmus="${d.id}|${id}" aria-expanded="${openPMus===d.id+'|'+id}">
          <span>${esc(exName(id))}</span><small data-mus-sum="${id}">${esc(musSummary(exById(id)?.muscles))||'Muskeln eintragen'}</small></button>
        ${i?`<button class="icon-btn" type="button" data-xup="${p.id}|${d.id}|${i}" aria-label="Nach oben">↑</button>`:'<span></span>'}
        <button class="icon-btn" type="button" data-xdel="${p.id}|${d.id}|${i}" aria-label="${esc(exName(id))} entfernen">×</button></li>
        ${openPMus===d.id+'|'+id?`<li class="pmus">${musEditor(id)}</li>`:''}`).join('')}</ul>
      <form class="xadd" data-day="${p.id}|${d.id}" autocomplete="off"><input name="ex" list="exNames" maxlength="60" placeholder="Übung hinzufügen" aria-label="Übung zu ${esc(d.name)} hinzufügen"><button class="btn ghost">＋</button></form>
    </div>`).join('')}
    <button class="btn ghost" type="button" data-dadd="${p.id}">＋ Tag hinzufügen</button>
  </div>`).join('')||`<div class="card empty">${EMPTY_ICO}<b>Keine Pläne</b><p>Leg unten einen neuen Plan an.</p></div>`;
}
const planDay=key=>{const [pid,did]=key.split('|');const p=state.plans.find(x=>x.id===pid);return {p,d:p?.days.find(x=>x.id===did)}};

$('newPlan').addEventListener('submit',e=>{
  e.preventDefault();
  const p=addPlan($('npTpl').value,$('npName').value.trim().slice(0,40));
  state.activePlan=p.id;$('npName').value='';
  renderAll();save();
  const card=[...document.querySelectorAll('#plans .plan')].pop();
  card?.scrollIntoView({behavior:moving()?'smooth':'auto',block:'start'});rise([card]);
  toast(`Plan „${esc(p.name)}“ angelegt`);
});
// Umbenennen (Plan oder Tag) – wird beim Verlassen des Feldes gespeichert
$('plans').addEventListener('change',e=>{
  const t=e.target, v=t.value.trim();
  if(t.dataset.pname){const p=state.plans.find(x=>x.id===t.dataset.pname);if(v)p.name=v;else t.value=p.name}
  else if(t.dataset.dname){const {d}=planDay(t.dataset.dname);if(v)d.name=v;else t.value=d.name}
  else return;
  renderHome();save();
});
// Übung zu einem Tag im Plan hinzufügen
$('plans').addEventListener('submit',e=>{
  const f=e.target.closest('.xadd');if(!f)return;
  e.preventDefault();
  const key=f.dataset.day, {d}=planDay(key), known=isKnownEx(f.ex.value), id=exId(f.ex.value);
  if(!id){shake(f.ex);return}
  const isNew=!d.ex.includes(id);
  if(isNew)d.ex.push(id);
  if(!known)openPMus=d.id+'|'+id;   // ganz neue Übung → Muskel-Editor gleich öffnen
  renderAll();save();
  const form=document.querySelector(`.xadd[data-day="${key}"]`);
  if(isNew)rise([...form.previousElementSibling.querySelectorAll(`[data-pmus="${d.id}|${id}"], .pmus`)].map(el=>el.closest('li')),0,8);
  if(known)form?.querySelector('input').focus(); // gleich die nächste eintippen
  else{figIntro(document.querySelector('.pmus'));toast('💪 Tipp auf der Figur an, welche Muskeln die Übung trainiert')}
});

// Element erst weich ausblenden, dann die eigentliche Änderung ausführen
function leave(el,done){
  if(!el||!moving())return done();
  el.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(.6)'}],{duration:220,easing:'ease-in',fill:'forwards'}).onfinish=done;
}

/* ---------- Eigene Abfrage im App-Stil (statt des grauen Browser-Fensters) ----------
   ask({title,text,ok,danger}) gibt ein Promise zurück:
   true = bestätigt, false = Abbrechen / daneben getippt / Esc. Beispiel: if(await ask({...})) … */
function ask({title,text='',ok='OK',danger=false,icon}){
  const d=$('ask');
  $('askTitle').textContent=title;$('askText').textContent=text;$('askText').hidden=!text;
  $('askYes').textContent=ok;$('askIco').textContent=icon||(danger?'🗑':'?');
  d.classList.toggle('danger',danger);d.classList.remove('out');
  d.showModal();$('askNo').focus();
  return new Promise(res=>{
    const done=v=>{
      d.onclick=d.oncancel=null;
      const close=()=>{d.close();d.classList.remove('out');res(v)};
      if(moving()){d.classList.add('out');setTimeout(close,190)}else close();
    };
    d.oncancel=e=>{e.preventDefault();done(false)};             // Esc-Taste
    d.onclick=e=>{
      if(e.target===$('askYes'))done(true);
      else if(e.target===$('askNo')||e.target===d)done(false);  // d selbst = Klick auf den dunklen Rand
    };
  });
}

/* ---------- Ein Klick-Empfänger für alle Knöpfe in den Listen ---------- */
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-start],[data-del],[data-cal],[data-date],[data-edit],[data-wdel],[data-prog],[data-pdel],[data-ddel],[data-dadd],[data-xdel],[data-xup],[data-mark],[data-backfill],[data-set],[data-copy],[data-opts],[data-unswap],[data-bwdel],[data-pmus]');
  if(!b)return;
  const ds=b.dataset;
  if(ds.start){
    if(state.session?.dayId!==ds.start||state.session?.date!==today()){
      if(state.session?.start){
        ask({title:'Es läuft noch ein Training',text:'Trotzdem ein neues beginnen? Das laufende wird ohne Endzeit gespeichert.',ok:'Neu beginnen',icon:'⏱'})
          .then(ok=>{if(ok){stopRest();editSet=openOpts=null;state.session={planId:activePlan().id,dayId:ds.start,date:today()};save();location.hash='#einheit'}});
        return}
      stopRest();editSet=openOpts=null;state.session={planId:activePlan().id,dayId:ds.start,date:today()}}
    save();
    // Kachel leuchtet kurz auf und hebt sich, dann geht's ins Training
    if(moving()){b.classList.add('launch');setTimeout(()=>location.hash='#einheit',280)}else location.hash='#einheit';
    return;
  }
  if(ds.pmus){openPMus=openPMus===ds.pmus?null:ds.pmus;renderPlans();
    const ed=document.querySelector('.pmus');if(ed&&moving())ed.animate([{opacity:0,transform:'translateY(-6px)'},{opacity:1,transform:'none'}],{duration:350,easing:SOFT});
    figIntro(ed);return}
  if(ds.set){editSet=editSet===ds.set?null:ds.set;renderSession();   // Satz antippen = ändern (nochmal antippen = abbrechen)
    if(editSet)document.querySelector(`.set-form[data-edit-set="${editSet}"] [name=kg]`)?.focus();return}
  if(ds.copy){
    // die Arbeitssätze vom letzten Mal als heutige Sätze eintragen – danach einzeln antippen und anpassen
    const all=datedSets().filter(x=>x.ex===ds.copy&&x.date<state.session.date);
    const d=all.map(x=>x.date).sort().pop();if(!d)return;
    const list=all.filter(x=>x.date===d).sort((a,b)=>a.t-b.t), t0=Date.now();
    list.forEach((x,i)=>addSet(x.ex,x.kg,x.reps,false,t0+i));
    renderAll();save();
    document.querySelectorAll(`.set-form[data-ex="${ds.copy}"]`).forEach(f=>pop(f.closest('.ex-card').querySelector('.sets')));
    toast(`↺ ${plural(list.length,'Satz','Sätze')} übernommen – antippen zum Anpassen`);return;
  }
  if(ds.opts){openOpts=openOpts===ds.opts?null:ds.opts;musForce=null;renderSession();
    const box=document.querySelector('.ex-opts');if(box&&moving())box.animate([{opacity:0,transform:'translateY(-6px)'},{opacity:1,transform:'none'}],{duration:350,easing:SOFT});
    figIntro(box);return}
  if(ds.unswap){delete state.session.swap?.[ds.unswap];renderAll();save();return}
  if(ds.bwdel){leave(b.closest('.chip'),()=>{snapshot();state.body=state.body.filter(x=>x.date!==ds.bwdel);renderAll();save()});return}
  if(ds.del){if(editSet===ds.del)editSet=null;leave(b.closest('.set'),()=>{snapshot();state.sets=state.sets.filter(s=>s.id!==ds.del);dropEmptyWorkouts();renderAll();save()});return}
  if(ds.cal||ds.date){
    const old=calMonth;calSel=ds.cal||ds.date;const d=parseDay(calSel);calMonth=new Date(d.getFullYear(),d.getMonth(),1);
    if(ds.cal)location.hash='#kalender';
    else{renderCal(Math.sign(calMonth-old));rise($('calDetail').children,40,10)}
    return;
  }
  if(ds.edit){const w=state.workouts.find(x=>x.id===ds.edit);stopRest();editSet=openOpts=null;state.session={planId:w.planId,dayId:w.dayId,date:w.date};save();location.hash='#einheit';return}
  if(ds.wdel){const w=state.workouts.find(x=>x.id===ds.wdel);
    ask({title:'Training löschen?',text:`„${w.dayName}“ vom ${dayShort(w.date)} mit allen Sätzen.`,ok:'Löschen',danger:true})
      .then(ok=>ok&&leave(b.closest('.card'),()=>{snapshot();state.sets=state.sets.filter(s=>s.wid!==w.id);dropEmptyWorkouts();renderAll();save()}));return}
  if(ds.mark){
    // Ruhetag / ausgelassen festlegen. „Ruhetag“ an einem vergangenen Tag = wie automatisch → Markierung weg
    const before=dayStatus(calSel,workoutsByDate());
    if(ds.mark==='rest'&&calSel<today()&&calSel>=state.since)delete state.marks[calSel];
    else if(state.marks[calSel]===ds.mark)delete state.marks[calSel];
    else state.marks[calSel]=ds.mark;
    renderAll();save();
    if(before!==dayStatus(calSel,workoutsByDate()))pop(document.querySelector(`.cd[data-date="${calSel}"] .tag`));
    return;
  }
  if(ds.backfill){stopRest();editSet=openOpts=null;state.session={planId:activePlan().id,dayId:ds.backfill,date:calSel};save();location.hash='#einheit';return}
  if(ds.prog){progEx=ds.prog;return}   // der Link führt danach von selbst zu #fortschritt
  if(ds.pdel){const p=state.plans.find(x=>x.id===ds.pdel);
    ask({title:`Plan „${p.name}“ löschen?`,text:'Deine bisherigen Trainings und Daten bleiben erhalten.',ok:'Löschen',danger:true})
      .then(ok=>ok&&leave(b.closest('.plan'),()=>{snapshot();state.plans=state.plans.filter(x=>x!==p);if(state.activePlan===p.id)state.activePlan=state.plans[0]?.id??null;renderAll();save()}));return}
  if(ds.dadd){const p=state.plans.find(x=>x.id===ds.dadd);p.days.push({id:uid(),name:'Tag '+(p.days.length+1),ex:[]});renderAll();save();
    rise([document.querySelector(`[data-dadd="${p.id}"]`)?.previousElementSibling]);return}
  if(ds.ddel){const {p,d}=planDay(ds.ddel), go=()=>leave(b.closest('.pday'),()=>{snapshot();p.days=p.days.filter(x=>x!==d);renderAll();save()});
    if(!d.ex.length){go();return}
    ask({title:`Tag „${d.name}“ löschen?`,text:'Der Tag verschwindet aus dem Plan. Deine Trainingsdaten bleiben erhalten.',ok:'Löschen',danger:true}).then(ok=>ok&&go());return}
  if(ds.xdel){const [pid,did,i]=ds.xdel.split('|'), {d}=planDay(pid+'|'+did);
    leave(b.closest('li'),()=>{snapshot();d.ex.splice(+i,1);renderAll();save()});return}
  if(ds.xup){const [pid,did,i]=ds.xup.split('|'), {d}=planDay(pid+'|'+did);[d.ex[i-1],d.ex[i]]=[d.ex[i],d.ex[i-1]];renderAll();save();
    const li=document.querySelector(`[data-dname="${pid}|${did}"]`)?.closest('.pday').querySelectorAll('.pex li')[i-1];
    if(li&&moving())li.animate([{transform:'translateY(100%)'},{transform:'none'}],{duration:350,easing:SOFT});
    return}
});

/* ---------- Alles neu zeichnen ---------- */
function renderAll(){
  $('exNames').innerHTML=state.exercises.map(e=>`<option value="${esc(e.name)}">`).join('');
  renderHome();renderSession();renderCal();renderPlans();renderBackup();renderProg(false);
  if(current==='woche')renderWoche();
}

/* ---------- Bereiche: #training, #einheit, #kalender, #fortschritt, #plaene ---------- */
const VIEWS=['training','einheit','plaene','kalender','woche','fortschritt'];
const TAB={training:'training',einheit:'training',plaene:'training',kalender:'kalender',woche:'woche',fortschritt:'fortschritt'};
const TABS=['training','kalender','woche','fortschritt'];
let current=null;
function route(){
  let v=location.hash.slice(1);
  if(!VIEWS.includes(v))v='training';
  if(v==='einheit'&&!(state.session&&findDay(state.session.planId,state.session.dayId)?.d))v='training';
  VIEWS.forEach(n=>$('v-'+n).hidden=n!==v);
  TABS.forEach(n=>{if(TAB[v]===n)$('tab-'+n).setAttribute('aria-current','page');else $('tab-'+n).removeAttribute('aria-current')});
  // orange Fläche gleitet unter den gewählten Bereich
  document.querySelector('.seg').style.setProperty('--idx',TABS.indexOf(TAB[v]));
  const prev=current;
  current=v;
  if(v==='training')renderHome();
  if(v==='einheit')renderSession();
  if(v==='kalender')renderCal();
  if(v==='woche')renderWoche();
  if(v==='fortschritt')renderProg(true);
  if(prev===v)return;
  window.scrollTo(0,0);
  if(v==='woche')figIntro($('musMap'));
  // Neuer Bereich: kommt aus der Richtung, in der er liegt; die Karten gleiten nacheinander herein
  const sec=$('v-'+v);
  if(prev&&moving()){
    const dx=VIEWS.indexOf(v)>VIEWS.indexOf(prev)?24:-24;
    sec.animate([{opacity:0,transform:`translateX(${dx}px)`},{opacity:1,transform:'none'}],{duration:480,easing:SOFT});
  }
  rise(sec.querySelectorAll(':scope>.card, :scope>.sec, :scope>.plan-bar, :scope>.filters, .day-tile, .stat, #sList>.card, #calDetail>.card, #plans>.card, .sess-prog'));
}
window.addEventListener('hashchange',route);

/* ---------- Speichern & Laden (Backup als Datei) ---------- */
const LAST_KEY='training-letztes-backup';
function renderBackup(){
  let last=null;try{last=localStorage.getItem(LAST_KEY)}catch(err){}
  $('bkLast').textContent=last?new Date(last).toLocaleDateString('de-DE'):'noch nie';
}

// Erinnerung, wenn lange keine Sicherungsdatei angelegt wurde (Einstellungen → Sicherung)
function renderRemind(){
  const el=$('bkRemind'), days=state.settings.bkDays;
  let last=null;try{last=localStorage.getItem(LAST_KEY)}catch(err){}
  const since=last?Math.floor((Date.now()-new Date(last))/864e5):null;
  const due=days&&state.workouts.length>=(last?1:3)&&(since==null||since>=days)&&!(state.settings.bkSnooze>today());
  el.hidden=!due;if(!due)return;
  el.innerHTML=`<span class="bk-ico" aria-hidden="true">💾</span>
    <div><b>${since==null?'Noch keine Sicherung':`Letzte Sicherung vor ${since} Tagen`}</b>
    <span>Deine Trainings liegen nur auf diesem Gerät. Eine Sicherungsdatei schützt sie, falls etwas passiert.</span></div>
    <div class="bk-acts"><button type="button" class="btn" data-backup-now>Jetzt sichern</button><button type="button" class="txt-btn" data-bk-later>Später</button></div>`;
}

/* Sicherungsdatei ablegen.
   iPhone/Handy: öffnet das Teilen-Menü → „In Dateien sichern“ → z. B. iCloud Drive.
   Computer: normaler Download in den Downloads-Ordner.
   Ergebnis: 'geteilt', 'heruntergeladen' oder 'abgebrochen' */
async function saveFile(name,text){
  const file=new File([text],name,{type:'application/json'});
  const touch=matchMedia('(pointer: coarse)').matches;
  if(touch&&navigator.canShare&&navigator.canShare({files:[file]})){
    try{await navigator.share({files:[file],title:name});return 'geteilt'}
    catch(err){if(err.name==='AbortError')return 'abgebrochen'}   // anderer Fehler → unten normal herunterladen
  }
  const url=URL.createObjectURL(file);
  const a=document.createElement('a');a.href=url;a.download=name;
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);  // Speicher wieder freigeben
  return 'heruntergeladen';
}
const SAVED_MSG={
  geteilt:n=>`„${n}“ gesichert. Tipp: In „Dateien“ unter iCloud Drive ablegen – dann bleibt die Sicherung auch bei einem neuen iPhone erhalten.`,
  heruntergeladen:n=>`Gespeichert als „${n}“ – du findest die Datei in deinen Downloads.`
};

/* Dauerhaften Speicher anfordern: bittet das iPhone/den Browser, die Daten dieser App
   nicht automatisch aufzuräumen (z. B. wenn der Speicher voll wird). Merkt man nicht. */
if(navigator.storage&&navigator.storage.persist)navigator.storage.persisted().then(ok=>ok||navigator.storage.persist()).catch(()=>{});

$('exportBtn').addEventListener('click',async()=>{
  const {session,...data}=state;
  const backup={app:'trainingstracker',version:2,exportiert:new Date().toISOString(),...data};
  const name=`training-${today()}.json`;
  const how=await saveFile(name,JSON.stringify(backup,null,2));
  if(how==='abgebrochen'){$('exportInfo').textContent='Sichern abgebrochen.';return}
  try{localStorage.setItem(LAST_KEY,new Date().toISOString())}catch(err){}
  renderBackup();renderRemind();
  $('exportInfo').textContent=SAVED_MSG[how](name);
});
$('importBtn').addEventListener('click',()=>$('importFile').click());

// Datei prüfen und aufräumen, damit eine kaputte Datei nichts durcheinanderbringt
function cleanImport(b){
  const str=(v,n)=>String(v??'').trim().slice(0,n);
  const isDay=v=>/^\d{4}-\d{2}-\d{2}$/.test(v);
  const exercises=b.exercises.filter(e=>e&&e.id&&str(e.name,60)).map(e=>{
    const x={id:String(e.id),name:str(e.name,60),muscles:{}};
    if(e.muscles&&typeof e.muscles==='object')Object.entries(e.muscles).forEach(([k,v])=>{if(MUSCLES[k]&&(v===1||v===2))x.muscles[k]=v});
    else x.muscles=GROUP_TO_MUSCLES[e.group]?{...GROUP_TO_MUSCLES[e.group]}:guessMuscles(x.name);
    if(str(e.note,200))x.note=str(e.note,200);
    const t=e.target,n=+t?.sets,lo=+t?.lo,hi=+t?.hi;
    if(n>=1&&n<=20&&lo>=1&&hi>=lo&&hi<=100)x.target={sets:n,lo,hi};
    return x;
  });
  const ex=new Set(exercises.map(e=>e.id));
  const plans=(b.plans||[]).filter(p=>p&&p.id).map(p=>({id:String(p.id),name:str(p.name,40)||'Plan',
    days:(p.days||[]).filter(d=>d&&d.id).map(d=>({id:String(d.id),name:str(d.name,30)||'Tag',ex:(d.ex||[]).map(String).filter(id=>ex.has(id))}))}));
  const workouts=b.workouts.filter(w=>w&&w.id&&isDay(w.date)).map(w=>({id:String(w.id),date:w.date,
    planId:String(w.planId??''),dayId:String(w.dayId??''),planName:str(w.planName,40),dayName:str(w.dayName,30)||'Training',
    ...(+w.start>0&&+w.end>=+w.start?{start:+w.start,end:+w.end}:+w.start>0?{start:+w.start}:{})}));
  const wids=new Set(workouts.map(w=>w.id));
  const sets=b.sets.map(s=>({id:String(s?.id||uid()),wid:String(s?.wid),ex:String(s?.ex),kg:num(s?.kg),reps:parseInt(s?.reps,10),t:+s?.t||0,...(s?.warm?{warm:true}:{})}))
    .filter(s=>wids.has(s.wid)&&ex.has(s.ex)&&!isNaN(s.kg)&&s.reps>=1);
  const body=[...new Map((b.body||[]).filter(x=>x&&isDay(x.date)&&num(x.kg)>0).map(x=>[x.date,{date:x.date,kg:num(x.kg)}])).values()];
  const r=parseInt(b.settings?.rest,10);
  const bs=b.settings||{}, def=blank().settings, bool=(k)=>typeof bs[k]==='boolean'?bs[k]:def[k];
  const settings={rest:r>=0&&r<=600?r:90,warm:!!bs.warm,showMus:!!bs.showMus,wake:bool('wake'),vib:bool('vib'),sound:bool('sound'),
    step:[1,1.25,2.5,5].includes(+bs.step)?+bs.step:2.5,bkDays:[0,7,14,30].includes(+bs.bkDays)?+bs.bkDays:14,bkSnooze:isDay(bs.bkSnooze)?bs.bkSnooze:''};
  const marks={};
  Object.entries(b.marks||{}).forEach(([d,m])=>{if(isDay(d)&&(m==='rest'||m==='skip'))marks[d]=m});
  const since=isDay(b.since)?b.since:(workouts.map(w=>w.date).sort()[0]||today());
  return {exercises,plans,activePlan:plans.some(p=>p.id===b.activePlan)?b.activePlan:plans[0]?.id??null,workouts,sets,marks,since,body,settings,session:null};
}
$('importFile').addEventListener('change',async()=>{
  const file=$('importFile').files[0];$('importFile').value='';
  if(!file)return;
  const info=$('exportInfo');
  let b;try{b=JSON.parse(await file.text())}catch(err){b=null}
  if(!b||b.app!=='trainingstracker'||b.version!==2||!Array.isArray(b.exercises)||!Array.isArray(b.workouts)||!Array.isArray(b.sets)){
    info.textContent=`„${file.name}“ ist keine passende Datei von diesem Tool – nichts geändert.`;return}
  const next=cleanImport(b);
  const when=b.exportiert?` vom ${new Date(b.exportiert).toLocaleDateString('de-DE')}`:'';
  if(!await ask({title:'Gespeicherte Daten laden?',text:`Sicherung${when}: ${plural(next.plans.length,'Plan','Pläne')}, ${plural(next.workouts.length,'Training','Trainings')}.\nDeine aktuellen Daten werden dabei ersetzt.`,ok:'Laden',icon:'⤓'})){info.textContent='Laden abgebrochen – nichts geändert.';return}
  snapshot();state=next;dropEmptyWorkouts();renderAll();route();save();
  info.textContent=`Daten aus „${file.name}“ geladen. Oben auf „Rückgängig“ tippen, um den vorherigen Stand zurückzuholen.`;
});

/* ---------- Einstellungen (Zahnrad oben rechts) ---------- */
function renderSettings(){
  const d=$('setDlg');
  d.querySelectorAll('[data-setting]').forEach(el=>{
    const v=state.settings[el.dataset.setting];
    if(el.type==='checkbox')el.checked=!!v;else el.value=String(v);
  });
  d.querySelectorAll('[data-theme-set]').forEach(b=>{const on=b.dataset.themeSet===getTheme();b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  if(!('wakeLock' in navigator))$('wakeHint').textContent='wird von diesem Gerät/Browser leider nicht unterstützt';
}
$('setBtn').addEventListener('click',()=>{renderSettings();openDlg($('setDlg'))});
$('setDlg').addEventListener('change',e=>{
  const el=e.target.closest('[data-setting]');if(!el)return;
  const k=el.dataset.setting;
  state.settings[k]=el.type==='checkbox'?el.checked:+el.value;
  save();
  if(k==='warm'||k==='showMus'||k==='rest'){musForce=null;renderSession()}
  if(k==='bkDays')renderRemind();
  if(k==='wake')updateWake();
  if(k==='vib'&&el.checked)buzz();
});
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-theme-set]');
  if(t){setTheme(t.dataset.themeSet);renderSettings();if(current==='fortschritt')renderProg(false);return}
  if(e.target.closest('[data-backup-now]')){$('exportBtn').click();return}
  if(e.target.closest('[data-bk-later]')){state.settings.bkSnooze=addDays(today(),3);save();
    const el=$('bkRemind');if(moving())el.animate([{opacity:1},{opacity:0,transform:'scale(.97)'}],{duration:220}).onfinish=renderRemind;else renderRemind()}
});

/* ---------- Speichern im Browser (localStorage) ---------- */
const KEY='training-v2';
const setS=t=>$('saveState').textContent=t;
function save(){
  try{localStorage.setItem(KEY,JSON.stringify(state));setS('')}
  catch(err){setS('Speichern nicht möglich')}
}
function load(){
  try{
    const saved=JSON.parse(localStorage.getItem(KEY)||'null');
    if(saved&&Array.isArray(saved.plans)){
      state={...blank(),...saved};
      // ältere Daten ohne „since“: ab dem ersten Training automatisch Ruhetage zeigen
      if(!saved.since)state.since=state.workouts.map(w=>w.date).sort()[0]||today();
      if(!saved.marks)state.marks={};
      // ältere Daten: Muskelgruppe raten, Einstellungen ergänzen
      // ältere Daten: Muskeln aus dem Namen (oder der früheren Muskelgruppe) ableiten
      state.exercises.forEach(e=>{
        if(!e.muscles){const g=guessMuscles(e.name);e.muscles=Object.keys(g).length?g:{...(GROUP_TO_MUSCLES[e.group]||{})}}
        else Object.keys(e.muscles).forEach(k=>{if(!MUSCLES[k])delete e.muscles[k]});   // nicht mehr vorhandene Muskeln weg
        delete e.group;
      });
      state.settings={...blank().settings,...saved.settings};
      setS('');return true;
    }
    setS('');
  }catch(err){setS('Speichern nicht möglich')}
  return false;
}

/* ---------- Start ---------- */
// Beim allerersten Öffnen: beide Vorlagen als fertige Pläne anlegen
if(!load()){addPlan('ppl');addPlan('ul');state.activePlan=state.plans[0].id}
save();   // auch umgestellte ältere Daten gleich sichern
route();
renderAll();
tickRest();   // lief beim Schließen noch eine Pause? → weiterlaufen lassen

/* iPhone-App: Hintergrund-Helfer von One@Alex anmelden (../sw.js) – damit alles auch offline startet */
if('serviceWorker' in navigator)navigator.serviceWorker.register('../sw.js').catch(()=>{});
}
