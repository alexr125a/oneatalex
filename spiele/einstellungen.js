/* Einstellungen der Spielesammlung (Zahnrad oben rechts auf der Startseite). Was nur ein Spiel betrifft, steht dort unter „⋯“. */
function einstFenster(){
  const farbe=()=>[['dark','Dunkel'],['light','Hell'],['auto','Auto']].map(([k,t])=>`<button type="button" data-farbe="${k}" class="${getTheme()===k?'on':''}" aria-pressed="${getTheme()===k}">${t}</button>`).join('');
  openDlg(`<div class="sheet-head"><h2>Einstellungen</h2><button type="button" class="btn ghost" data-close>Fertig</button></div>
    <h3>Darstellung</h3><p class="hint">Gilt für ganz One@Alex. Auto richtet sich nach deinem Gerät.</p><div class="ei-farbe" id="eiFarbe" role="group" aria-label="Darstellung">${farbe()}</div>
    <button type="button" class="set-row ei-row" id="eiSichern"><span><b>Fortschritt sichern</b><small>${Sicherung.stand()?`Automatisch: ${Sicherung.kurzText()}`:sicherDatum()?`Zuletzt am ${sicherDatum()}`:'Lektionen, Statistik und Elo'}</small></span><i aria-hidden="true">→</i></button>
    <a class="set-row ei-row" href="../neues/#spiele" data-neues><span><b>Was ist neu?</b><small>Die letzten Änderungen</small></span><i aria-hidden="true">→</i></a>`);
  Neues.melden();
  $('eiFarbe').onclick=e=>{const k=e.target.closest('[data-farbe]');if(k){setTheme(k.dataset.farbe);$('eiFarbe').innerHTML=farbe()}};
  $('eiSichern').onclick=sicherFenster;
}
$('zahnrad').onclick=einstFenster;
