{
/* Trainingstracker – Trainingspläne mit Tagen (z. B. Push / Pull / Legs), pro Tag die Übungen tracken,
   vergangene Trainings im Kalender ansehen, Fortschritt pro Übung als Diagramm.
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
const dayLong=s=>parseDay(s).toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'});
const dayShort=s=>parseDay(s).toLocaleDateString('de-DE',{weekday:'short',day:'2-digit',month:'2-digit'});
const ago=s=>{const d=Math.round((parseDay(today())-parseDay(s))/864e5);return d===0?'heute':d===1?'gestern':d<0?'geplant':`vor ${d} Tagen`};

// Geschätztes Maximum für 1 Wiederholung (Epley-Formel): Gewicht × (1 + Wiederholungen ÷ 30)
const orm=s=>s.reps<=1?s.kg:s.kg*(1+s.reps/30);
const setTxt=s=>`${kgFmt.format(s.kg)} kg × ${s.reps}`;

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
   session:   gerade geöffnetes Training {planId, dayId, date} oder null */
let state=blank();
function blank(){return {exercises:[],plans:[],activePlan:null,workouts:[],sets:[],session:null}}

// Übung über den Namen finden – gibt es sie noch nicht, wird sie angelegt
function exId(name){
  name=String(name).trim().slice(0,60);
  if(!name)return null;
  let e=state.exercises.find(x=>x.name.toLowerCase()===name.toLowerCase());
  // neue Übung: erster Buchstabe groß („dips“ → „Dips“)
  if(!e){e={id:uid(),name:name[0].toUpperCase()+name.slice(1)};state.exercises.push(e)}
  return e.id;
}
const exName=id=>state.exercises.find(e=>e.id===id)?.name??'Unbekannte Übung';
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
  return state.sets.filter(s=>date.has(s.wid)).map(s=>({...s,date:date.get(s.wid)}));
}
// Trainings ohne Sätze werden nicht aufgehoben
function dropEmptyWorkouts(){
  const used=new Set(state.sets.map(s=>s.wid));
  state.workouts=state.workouts.filter(w=>used.has(w.id));
}

// Rückgängig: vor jeder Lösch-Aktion wird der Stand gemerkt
let undoState=null;
function snapshot(){undoState=JSON.stringify(state);$('undo').hidden=false}
$('undo').addEventListener('click',()=>{
  if(!undoState)return;
  state=JSON.parse(undoState);undoState=null;$('undo').hidden=true;
  renderAll();save();
});

/* ---------- Training: Plan und Tag wählen ---------- */
function renderHome(){
  const p=activePlan();
  $('planSel').innerHTML=state.plans.map(x=>`<option value="${x.id}"${x===p?' selected':''}>${esc(x.name)}</option>`).join('');
  if(!p){$('dayTiles').innerHTML=`<div class="card empty"><b>Noch kein Plan</b><p>Leg unter „Pläne bearbeiten“ einen Plan an – z. B. aus einer Vorlage.</p></div>`}
  else $('dayTiles').innerHTML=p.days.map(d=>{
    const last=state.workouts.filter(w=>w.dayId===d.id).map(w=>w.date).sort().pop();
    const done=last===today();
    return `<button class="day-tile${done?' done':''}" type="button" data-start="${d.id}">
      <b>${esc(d.name)}</b>
      <span>${plural(d.ex.length,'Übung','Übungen')}</span>
      <span class="when">${done?'✓ heute trainiert':last?'zuletzt '+ago(last):'noch nie trainiert'}</span>
    </button>`;
  }).join('');
  // die letzten 5 Trainings, neuestes oben – antippen öffnet den Kalender an diesem Tag
  const recent=[...state.workouts].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);
  $('recent').innerHTML=recent.length?recent.map(w=>{
    const sets=setsOfW(w.id);
    return `<button class="list-row" type="button" data-cal="${w.date}"><b>${esc(w.dayName)}</b><span>${dayShort(w.date)} · ${plural(new Set(sets.map(s=>s.ex)).size,'Übung','Übungen')} · ${plural(sets.length,'Satz','Sätze')}</span><i aria-hidden="true">›</i></button>`;
  }).join(''):'<p class="hint pad">Hier erscheinen deine Trainings, sobald du den ersten Satz einträgst.</p>';
}
$('planSel').addEventListener('change',()=>{state.activePlan=$('planSel').value;renderHome();save()});

/* ---------- Einheit: die Übungen des Tages tracken ---------- */
const curWorkout=()=>{const s=state.session;return s&&state.workouts.find(w=>w.date===s.date&&w.dayId===s.dayId&&w.planId===s.planId)};

function renderSession(){
  const s=state.session, f=s&&findDay(s.planId,s.dayId);
  if(!f||!f.d){return}
  $('sTitle').textContent=f.d.name;
  $('sPlan').textContent=f.p.name+' · '+(s.date===today()?'heute':dayLong(s.date));
  $('sDate').value=s.date;
  const w=curWorkout(), done=w?setsOfW(w.id):[];
  // Übungen des Tages + evtl. Übungen, die in diesem Training schon Sätze haben
  const ids=[...new Set([...f.d.ex,...done.map(x=>x.ex)])];
  const all=datedSets();
  $('sList').innerHTML=ids.length?ids.map(id=>exCard(id,done.filter(x=>x.ex===id),all.filter(x=>x.ex===id&&x.date<s.date))).join('')
    :`<div class="card empty"><b>Noch keine Übungen</b><p>Füg unten die erste Übung zu „${esc(f.d.name)}“ hinzu.</p></div>`;
}

// Eine Karte pro Übung: letztes Mal, heutige Sätze, Eingabe für den nächsten Satz
function exCard(id,sets,before){
  const lastDate=before.map(x=>x.date).sort().pop();
  const last=lastDate?before.filter(x=>x.date===lastDate).sort((a,b)=>a.t-b.t):[];
  // Vorschlag für den nächsten Satz: wie der letzte Satz heute – sonst wie der erste vom letzten Mal
  const hint=sets[sets.length-1]||last[0];
  return `<div class="card ex-card">
    <div class="ex-top"><h3>${esc(exName(id))}</h3><a class="link" href="#fortschritt" data-prog="${id}">Verlauf ›</a></div>
    <p class="last">${last.length?`Letztes Mal (${ago(lastDate)}): <span class="num">${last.map(setTxt).join(' · ')}</span>`:'Zum ersten Mal – viel Erfolg!'}</p>
    ${sets.length?`<ol class="sets">${sets.map((x,i)=>`<li class="set num"><i>${i+1}</i>${setTxt(x)}<button type="button" data-del="${x.id}" aria-label="Satz ${i+1} löschen">×</button></li>`).join('')}</ol>`:''}
    <form class="set-form" data-ex="${id}" autocomplete="off">
      <input name="kg" inputmode="decimal" placeholder="kg" aria-label="Gewicht in kg" value="${hint?String(hint.kg).replace('.',','):''}"><span>×</span>
      <input name="reps" inputmode="numeric" placeholder="Wdh." aria-label="Wiederholungen" value="${hint?hint.reps:''}">
      <button class="btn">＋ Satz</button>
    </form>
  </div>`;
}

// Satz speichern (ein Empfänger für alle Übungs-Karten)
document.addEventListener('submit',e=>{
  const form=e.target.closest('.set-form');if(!form)return;
  e.preventDefault();
  const s=state.session, f=s&&findDay(s.planId,s.dayId);if(!f||!f.d)return;
  const w8=num(form.kg.value), reps=parseInt(form.reps.value,10);
  if(isNaN(w8)){form.kg.focus();return}
  if(!(reps>=1&&reps<=200)){form.reps.focus();return}
  let w=curWorkout();
  if(!w){w={id:uid(),date:s.date,planId:f.p.id,dayId:f.d.id,planName:f.p.name,dayName:f.d.name};state.workouts.push(w)}
  state.sets.push({id:uid(),wid:w.id,ex:form.dataset.ex,kg:w8,reps,t:Date.now()});
  renderAll();save();
});

$('sDate').addEventListener('change',()=>{if(state.session&&$('sDate').value){state.session.date=$('sDate').value;renderAll();save()}});

// Übung dauerhaft zum Tag hinzufügen – gleicher Name = gleiche Übung, auch aus anderen Plänen
$('sAdd').addEventListener('submit',e=>{
  e.preventDefault();
  const s=state.session, f=s&&findDay(s.planId,s.dayId), id=exId($('sAddName').value);
  if(!f||!f.d||!id){$('sAddName').focus();return}
  if(!f.d.ex.includes(id))f.d.ex.push(id);
  $('sAddName').value='';
  renderAll();save();
});

$('sDone').addEventListener('click',()=>{
  const d=state.session?.date;
  state.session=null;save();
  if(d&&state.workouts.some(w=>w.date===d)){calSel=d;calMonth=new Date(parseDay(d).getFullYear(),parseDay(d).getMonth(),1);location.hash='#kalender'}
  else location.hash='#training';
});

/* ---------- Kalender ---------- */
let calMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1), calSel=today();
function renderCal(){
  const y=calMonth.getFullYear(), m=calMonth.getMonth();
  $('calTitle').textContent=calMonth.toLocaleDateString('de-DE',{month:'long',year:'numeric'});
  const byDate=new Map();
  state.workouts.forEach(w=>{if(!byDate.has(w.date))byDate.set(w.date,[]);byDate.get(w.date).push(w)});
  let h=['Mo','Di','Mi','Do','Fr','Sa','So'].map(d=>`<span class="wd">${d}</span>`).join('');
  const offset=(new Date(y,m,1).getDay()+6)%7, days=new Date(y,m+1,0).getDate();
  h+='<span></span>'.repeat(offset);
  let count=0;
  for(let d=1;d<=days;d++){
    const ds=iso(new Date(y,m,d)), ws=byDate.get(ds)||[];
    if(ws.length)count+=ws.length;
    h+=`<button type="button" class="cd${ws.length?' has':''}${ds===today()?' today':''}${ds===calSel?' sel':''}" data-date="${ds}" aria-label="${dayLong(ds)}${ws.length?': '+ws.map(w=>w.dayName).join(', '):''}">
      <span class="n">${d}</span>${ws.length?`<span class="tag">${esc(ws[0].dayName)}</span>${ws.length>1?`<span class="more">+${ws.length-1}</span>`:''}`:''}</button>`;
  }
  $('cal').innerHTML=h;
  $('calCount').textContent=count?`${plural(count,'Training','Trainings')} im ${calMonth.toLocaleDateString('de-DE',{month:'long'})}`:'In diesem Monat noch kein Training.';
  renderCalDetail(byDate.get(calSel)||[]);
}
function renderCalDetail(ws){
  if(!ws.length){$('calDetail').innerHTML=`<div class="card"><h2>${dayLong(calSel)}</h2><p class="hint">Kein Training an diesem Tag.</p></div>`;return}
  $('calDetail').innerHTML=ws.map(w=>{
    const sets=setsOfW(w.id), vol=sets.reduce((a,s)=>a+s.kg*s.reps,0);
    const canEdit=findDay(w.planId,w.dayId)?.d;
    const groups=[...new Set(sets.map(s=>s.ex))].map(id=>{
      const list=sets.filter(s=>s.ex===id);
      return `<div class="ex-group"><div class="ex-head">${esc(exName(id))}<span class="num">${plural(list.length,'Satz','Sätze')}</span></div>
        <div class="chips">${list.map(s=>`<span class="chip num">${setTxt(s)}</span>`).join('')}</div></div>`;
    }).join('');
    return `<div class="card">
      <div class="wo-head"><div><h2>${esc(w.dayName)}</h2><span class="hint">${dayLong(w.date)} · ${esc(w.planName)}</span></div>
        <span class="vol num">${kg(vol)}<small>Volumen</small></span></div>
      ${groups}
      <div class="acts">${canEdit?`<button class="btn ghost" type="button" data-edit="${w.id}">Bearbeiten</button>`:''}<button class="btn ghost danger" type="button" data-wdel="${w.id}">Löschen</button></div>
    </div>`;
  }).join('');
}
$('calPrev').addEventListener('click',()=>{calMonth=new Date(calMonth.getFullYear(),calMonth.getMonth()-1,1);renderCal()});
$('calNext').addEventListener('click',()=>{calMonth=new Date(calMonth.getFullYear(),calMonth.getMonth()+1,1);renderCal()});

/* ---------- Fortschritt: Kennzahlen und Diagramm ---------- */
const METRIC={
  max:{name:'Schwerster Satz',hint:'Pro Training der schwerste Satz dieser Übung.'},
  orm:{name:'Geschätztes Maximum',hint:'Was du rechnerisch für 1 Wiederholung schaffen würdest: Gewicht × (1 + Wiederholungen ÷ 30), bester Satz des Tages. So lassen sich Sätze mit unterschiedlich vielen Wiederholungen vergleichen.'},
  vol:{name:'Volumen',hint:'Pro Training alle Sätze dieser Übung zusammengezählt (Gewicht × Wiederholungen).'}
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
    max:Math.max(...sets.map(s=>s.kg)),orm:Math.max(...sets.map(orm)),vol:sets.reduce((a,s)=>a+s.kg*s.reps,0)}));
}

function renderStats(all,pts,metric){
  const best=all.filter(s=>s.ex===progEx).reduce((b,s)=>!b||s.kg>b.kg?s:b,null);
  const first=pts[0], last=pts[pts.length-1], diff=pts.length>1?last[metric]-first[metric]:null;
  const tile=(lbl,val,sub)=>`<div class="stat"><div class="lbl">${lbl}</div><div class="val num">${val}</div><div class="sub">${sub}</div></div>`;
  $('stats').innerHTML=
    tile('Bestwert',kg(best.kg),`${setTxt(best)} · ${dayShort(best.date)}`)+
    tile('Geschätztes Maximum',last?kg(last.orm):'–','beim letzten Training')+
    tile('Trainings',pts.length,'im Zeitraum')+
    tile('Veränderung',diff==null?'–':(diff>0?'▲ +':diff<0?'▼ ':'± ')+kg(diff),diff==null?'ab 2 Trainings':'erstes → letztes');
}

// „Schöne“ Schrittweite für die Achse: 1, 2, 2,5 oder 5 mal 10er-Potenz
function niceStep(raw){const p=Math.pow(10,Math.floor(Math.log10(raw))),f=raw/p;return (f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*p}

let chartPts=[], chartMetric='max';
function renderChart(){
  const svg=$('chart'), box=$('chartBox');
  $('tip').hidden=true;
  const W=box.clientWidth||600, H=260, P={l:52,r:18,t:22,b:30};
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  const pts=chartPts, m=chartMetric;
  if(!pts.length){svg.innerHTML=`<text class="ax" x="${W/2}" y="${H/2}" text-anchor="middle">In diesem Zeitraum kein Training mit dieser Übung.</text>`;svg._xy=null;return}
  // Zeitachse (x) nach echtem Datum, Werteachse (y) mit etwas Luft oben und unten
  const t=pts.map(p=>parseDay(p.date).getTime()), t0=t[0], t1=t[t.length-1];
  const vals=pts.map(p=>p[m]);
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
  const xy=pts.map((p,i)=>[X(t[i]),Y(p[m])]);
  const line=xy.map(([x,y],i)=>(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)).join(' ');
  const area=pts.length>1?`<path d="${line} L${xy[xy.length-1][0]} ${H-P.b} L${xy[0][0]} ${H-P.b}Z" fill="url(#fade)"/>`:'';
  const [lx,ly]=xy[xy.length-1];
  svg.innerHTML=`<defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6b00" stop-opacity=".22"/><stop offset="1" stop-color="#ff6b00" stop-opacity="0"/></linearGradient></defs>
    ${g}${area}<path class="line" d="${line}"/>
    ${xy.map(([x,y])=>`<circle class="pt" cx="${x}" cy="${y}" r="4"/>`).join('')}
    <text class="lab" x="${lx}" y="${ly-12}" text-anchor="${pts.length>1?'end':'middle'}">${kg(pts[pts.length-1][m])}</text>
    <line class="cross" id="cross" y1="${P.t}" y2="${H-P.b}" visibility="hidden"/>
    <circle class="pt" id="hot" r="6" visibility="hidden"/>
    <rect x="0" y="0" width="${W}" height="${H}" fill="transparent"/>`;
  svg._xy=xy;
  svg.setAttribute('aria-label',`${METRIC[m].name}: ${pts.length} Trainings, zuletzt ${kg(pts[pts.length-1][m])}`);
}

// Antippen / Drüberfahren: nächstes Training wird hervorgehoben, Details im Kästchen
function showTip(e){
  const svg=$('chart'), xy=svg._xy;if(!xy)return;
  const r=svg.getBoundingClientRect(), vb=svg.viewBox.baseVal, x=(e.clientX-r.left)*(vb.width/r.width);
  let i=0;xy.forEach(([px],j)=>{if(Math.abs(px-x)<Math.abs(xy[i][0]-x))i=j});
  const [px,py]=xy[i], p=chartPts[i];
  $('cross').setAttribute('x1',px);$('cross').setAttribute('x2',px);$('cross').setAttribute('visibility','visible');
  $('hot').setAttribute('cx',px);$('hot').setAttribute('cy',py);$('hot').setAttribute('visibility','visible');
  const tip=$('tip');
  tip.innerHTML=`<span>${dayShort(p.date)}</span><b class="num">${kg(p[chartMetric])}</b><span class="num">${p.sets.map(setTxt).join(' · ')}</span>`;
  tip.hidden=false;
  const half=tip.offsetWidth/2;
  tip.style.left=Math.min(Math.max(px*r.width/vb.width,half),r.width-half)+'px';
  tip.style.top=Math.max(0,py*r.height/vb.height-tip.offsetHeight-14)+'px';
}
function hideTip(){$('tip').hidden=true;['cross','hot'].forEach(id=>$(id)?.setAttribute('visibility','hidden'))}
$('chart').addEventListener('pointermove',showTip);
$('chart').addEventListener('pointerdown',showTip);
$('chart').addEventListener('pointerleave',hideTip);

function renderProg(){
  if(current!=='fortschritt')return;   // Diagramm nur zeichnen, wenn es sichtbar ist (braucht die Breite)
  const all=datedSets();
  renderExFilter(all);
  if(!progEx){
    $('stats').innerHTML='';$('chart').innerHTML='';$('chart')._xy=null;
    $('chartTitle').textContent='Noch keine Daten';
    $('chartHint').textContent='Sobald du unter „Training“ Sätze einträgst, siehst du hier deinen Fortschritt.';
    return;
  }
  chartMetric=$('aMetric').value;
  chartPts=daily(all,progEx,+$('aRange').value);
  $('chartTitle').textContent=`${exName(progEx)} · ${METRIC[chartMetric].name}`;
  $('chartHint').textContent=METRIC[chartMetric].hint+(chartPts.length===1?' Ab dem zweiten Training siehst du hier eine Linie.':'');
  renderStats(all,chartPts,chartMetric);
  renderChart();
}
$('aEx').addEventListener('change',()=>{progEx=$('aEx').value;renderProg()});
['aMetric','aRange'].forEach(id=>$(id).addEventListener('change',renderProg));
let resizeT;window.addEventListener('resize',()=>{clearTimeout(resizeT);resizeT=setTimeout(renderProg,150)});

/* ---------- Pläne bearbeiten ---------- */
function renderPlans(){
  $('plans').innerHTML=state.plans.map(p=>`<div class="card plan">
    <div class="plan-head"><label>Name des Plans<input value="${esc(p.name)}" data-pname="${p.id}" maxlength="40"></label>
      <button class="btn ghost danger" type="button" data-pdel="${p.id}">Plan löschen</button></div>
    ${p.days.map(d=>`<div class="pday">
      <div class="pday-head"><input value="${esc(d.name)}" data-dname="${p.id}|${d.id}" maxlength="30" aria-label="Name des Tages">
        <button class="icon-btn" type="button" data-ddel="${p.id}|${d.id}" aria-label="Tag ${esc(d.name)} löschen">×</button></div>
      <ul class="pex">${d.ex.map((id,i)=>`<li><span>${esc(exName(id))}</span>
        ${i?`<button class="icon-btn" type="button" data-xup="${p.id}|${d.id}|${i}" aria-label="Nach oben">↑</button>`:'<span></span>'}
        <button class="icon-btn" type="button" data-xdel="${p.id}|${d.id}|${i}" aria-label="${esc(exName(id))} entfernen">×</button></li>`).join('')}</ul>
      <form class="xadd" data-day="${p.id}|${d.id}" autocomplete="off"><input name="ex" list="exNames" maxlength="60" placeholder="Übung hinzufügen" aria-label="Übung zu ${esc(d.name)} hinzufügen"><button class="btn ghost">＋</button></form>
    </div>`).join('')}
    <button class="btn ghost" type="button" data-dadd="${p.id}">＋ Tag hinzufügen</button>
  </div>`).join('')||'<div class="card empty"><b>Keine Pläne</b><p>Leg oben einen neuen Plan an.</p></div>';
}
const planDay=key=>{const [pid,did]=key.split('|');const p=state.plans.find(x=>x.id===pid);return {p,d:p?.days.find(x=>x.id===did)}};

$('newPlan').addEventListener('submit',e=>{
  e.preventDefault();
  const p=addPlan($('npTpl').value,$('npName').value.trim().slice(0,40));
  state.activePlan=p.id;$('npName').value='';
  renderAll();save();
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
  const {d}=planDay(f.dataset.day), id=exId(f.ex.value);
  if(!id){f.ex.focus();return}
  if(!d.ex.includes(id))d.ex.push(id);
  renderAll();save();
  document.querySelector(`.xadd[data-day="${f.dataset.day}"] input`)?.focus(); // gleich die nächste eintippen
});

/* ---------- Ein Klick-Empfänger für alle Knöpfe in den Listen ---------- */
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-start],[data-del],[data-cal],[data-date],[data-edit],[data-wdel],[data-prog],[data-pdel],[data-ddel],[data-dadd],[data-xdel],[data-xup]');
  if(!b)return;
  const ds=b.dataset;
  if(ds.start){state.session={planId:activePlan().id,dayId:ds.start,date:today()};save();location.hash='#einheit';return}
  if(ds.del){snapshot();state.sets=state.sets.filter(s=>s.id!==ds.del);dropEmptyWorkouts();renderAll();save();return}
  if(ds.cal||ds.date){calSel=ds.cal||ds.date;const d=parseDay(calSel);calMonth=new Date(d.getFullYear(),d.getMonth(),1);
    if(ds.cal)location.hash='#kalender';else renderCal();return}
  if(ds.edit){const w=state.workouts.find(x=>x.id===ds.edit);state.session={planId:w.planId,dayId:w.dayId,date:w.date};save();location.hash='#einheit';return}
  if(ds.wdel){const w=state.workouts.find(x=>x.id===ds.wdel);
    if(!confirm(`Training „${w.dayName}“ vom ${dayShort(w.date)} mit allen Sätzen löschen?`))return;
    snapshot();state.sets=state.sets.filter(s=>s.wid!==w.id);dropEmptyWorkouts();renderAll();save();return}
  if(ds.prog){progEx=ds.prog;return}   // der Link führt danach von selbst zu #fortschritt
  if(ds.pdel){const p=state.plans.find(x=>x.id===ds.pdel);
    if(!confirm(`Plan „${p.name}“ löschen?\n\nDeine bisherigen Trainings und Daten bleiben erhalten.`))return;
    snapshot();state.plans=state.plans.filter(x=>x!==p);if(state.activePlan===p.id)state.activePlan=state.plans[0]?.id??null;renderAll();save();return}
  if(ds.dadd){const p=state.plans.find(x=>x.id===ds.dadd);p.days.push({id:uid(),name:'Tag '+(p.days.length+1),ex:[]});renderAll();save();return}
  if(ds.ddel){const {p,d}=planDay(ds.ddel);if(d.ex.length&&!confirm(`Tag „${d.name}“ aus dem Plan löschen?\n\nDeine Trainingsdaten bleiben erhalten.`))return;
    snapshot();p.days=p.days.filter(x=>x!==d);renderAll();save();return}
  if(ds.xdel){const [pid,did,i]=ds.xdel.split('|'), {d}=planDay(pid+'|'+did);snapshot();d.ex.splice(+i,1);renderAll();save();return}
  if(ds.xup){const [pid,did,i]=ds.xup.split('|'), {d}=planDay(pid+'|'+did);[d.ex[i-1],d.ex[i]]=[d.ex[i],d.ex[i-1]];renderAll();save();return}
});

/* ---------- Alles neu zeichnen ---------- */
function renderAll(){
  $('exNames').innerHTML=state.exercises.map(e=>`<option value="${esc(e.name)}">`).join('');
  renderHome();renderSession();renderCal();renderPlans();renderBackup();renderProg();
}

/* ---------- Bereiche: #training, #einheit, #kalender, #fortschritt, #plaene ---------- */
const VIEWS=['training','einheit','kalender','fortschritt','plaene'];
const TAB={training:'training',einheit:'training',plaene:'training',kalender:'kalender',fortschritt:'fortschritt'};
let current=null;
function route(){
  let v=location.hash.slice(1);
  if(!VIEWS.includes(v))v='training';
  if(v==='einheit'&&!(state.session&&findDay(state.session.planId,state.session.dayId)?.d))v='training';
  VIEWS.forEach(n=>$('v-'+n).hidden=n!==v);
  ['training','kalender','fortschritt'].forEach(n=>{if(TAB[v]===n)$('tab-'+n).setAttribute('aria-current','page');else $('tab-'+n).removeAttribute('aria-current')});
  const changed=current!==v;
  current=v;
  if(v==='einheit')renderSession();
  if(v==='kalender')renderCal();
  if(v==='fortschritt')renderProg();
  if(changed)window.scrollTo(0,0);
}
window.addEventListener('hashchange',route);

/* ---------- Speichern & Laden (Backup als Datei) ---------- */
const LAST_KEY='training-letztes-backup';
function renderBackup(){
  let last=null;try{last=localStorage.getItem(LAST_KEY)}catch(err){}
  $('bkLast').textContent=last?new Date(last).toLocaleDateString('de-DE'):'noch nie';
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
  renderBackup();
  $('exportInfo').textContent=SAVED_MSG[how](name);
});
$('importBtn').addEventListener('click',()=>$('importFile').click());

// Datei prüfen und aufräumen, damit eine kaputte Datei nichts durcheinanderbringt
function cleanImport(b){
  const str=(v,n)=>String(v??'').trim().slice(0,n);
  const exercises=b.exercises.filter(e=>e&&e.id&&str(e.name,60)).map(e=>({id:String(e.id),name:str(e.name,60)}));
  const ex=new Set(exercises.map(e=>e.id));
  const plans=(b.plans||[]).filter(p=>p&&p.id).map(p=>({id:String(p.id),name:str(p.name,40)||'Plan',
    days:(p.days||[]).filter(d=>d&&d.id).map(d=>({id:String(d.id),name:str(d.name,30)||'Tag',ex:(d.ex||[]).map(String).filter(id=>ex.has(id))}))}));
  const workouts=b.workouts.filter(w=>w&&w.id&&/^\d{4}-\d{2}-\d{2}$/.test(w.date)).map(w=>({id:String(w.id),date:w.date,
    planId:String(w.planId??''),dayId:String(w.dayId??''),planName:str(w.planName,40),dayName:str(w.dayName,30)||'Training'}));
  const wids=new Set(workouts.map(w=>w.id));
  const sets=b.sets.map(s=>({id:String(s?.id||uid()),wid:String(s?.wid),ex:String(s?.ex),kg:num(s?.kg),reps:parseInt(s?.reps,10),t:+s?.t||0}))
    .filter(s=>wids.has(s.wid)&&ex.has(s.ex)&&!isNaN(s.kg)&&s.reps>=1);
  return {exercises,plans,activePlan:plans.some(p=>p.id===b.activePlan)?b.activePlan:plans[0]?.id??null,workouts,sets,session:null};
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
  if(!confirm(`Gespeicherte Daten${when} laden: ${plural(next.plans.length,'Plan','Pläne')}, ${plural(next.workouts.length,'Training','Trainings')}?\n\nDeine aktuellen Daten werden dabei ersetzt.`)){info.textContent='Laden abgebrochen – nichts geändert.';return}
  snapshot();state=next;dropEmptyWorkouts();renderAll();route();save();
  info.textContent=`Daten aus „${file.name}“ geladen. Oben auf „Rückgängig“ tippen, um den vorherigen Stand zurückzuholen.`;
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
    if(saved&&Array.isArray(saved.plans)){state={...blank(),...saved};setS('');return true}
    setS('');
  }catch(err){setS('Speichern nicht möglich')}
  return false;
}

/* ---------- Start ---------- */
// Beim allerersten Öffnen: beide Vorlagen als fertige Pläne anlegen
if(!load()){addPlan('ppl');addPlan('ul');state.activePlan=state.plans[0].id;save()}
route();
renderAll();

/* iPhone-App: Hintergrund-Helfer von One@Alex anmelden (../sw.js) – damit alles auch offline startet */
if('serviceWorker' in navigator)navigator.serviceWorker.register('../sw.js').catch(()=>{});
}
