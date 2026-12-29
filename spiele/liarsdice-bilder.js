/* Liar's Dice: alle Zeichnungen (Würfel, Becher, Piraten). Jede Funktion gibt HTML-Text zurück und kennt weder Regeln noch Spielstand.
   Würfel, Becher und Tisch sind fertige kleine Bilder (karten/liarsdice/*.png, Zeichnungen dazu in vorlage/), das Aussehen steht in liarsdice-bilder.css.
   Größe immer über CSS: --dw = Kante eines Würfels, --bw = Breite eines Bechers */
const LiarsBild=(()=>{
  const NAME=['Du','Brack','Marisol','Pepe'], FARBE=['','#86aec4','#e8604c','#f2b858'], KURZ=['','ldB','ldM','ldP'];
  const ZAHL=['Verdeckt','Eins','Zwei','Drei','Vier','Fünf','Sechs'], MEHR=['Verdeckte','Einser','Zweier','Dreier','Vierer','Fünfer','Sechser'];
  const WORT=['null','ein','zwei','drei','vier','fünf','sechs','sieben','acht','neun','zehn','elf','zwölf','dreizehn','vierzehn','fünfzehn','sechzehn','siebzehn','achtzehn','neunzehn','zwanzig'];

  /* ---------- Piraten: Porträts im selben Stil und mit demselben Kreis wie in avatare.js. Sie kommen dort dazu, deshalb kennt robo() sie auch ---------- */
  const p=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`, l=(d,f,w=1.6)=>`<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const e=(x,y,a,b,f)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`, grund=f=>`<circle cx="40" cy="40" r="31" fill="${f}"/>`;
  const augen=(f='#2a2019',y=39,d=6)=>[-d,d].map(x=>e(40+x,y,2,2.5,f)+e(40.7+x,y-.9,.7,.7,'#fff')).join('');
  const kopf=(haut,dunkel,kleid)=>p('M6 78c2-15 13-20 34-20s32 5 34 20Z',kleid)+p('M33 50h14v10q-7 6-14 0Z',dunkel)+e(24.5,40,3.2,4.4,dunkel)+e(55.5,40,3.2,4.4,dunkel)+p('M25 34c0-11 6-17 15-17s15 6 15 17c0 13-6 22-15 22s-15-9-15-22Z',haut);
  const PIRAT={
    // Brack: alter Kapitän mit Dreispitz, wettergegerbt, grauer Vollbart mit geflochtener Spitze
    ldB:grund('#24505c')+kopf('#d6a079','#ae7651','#1d2c3d')+p('M22 62l9-4 9 14 9-14 9 4-6 16H28Z','#16212f')+l('M31 58.500L38 71M49 58.500L42 71','#c79a48',1.500)+e(27,71,1.500,1.500,'#e2b75f')+e(53,71,1.500,1.500,'#e2b75f')
      +p('M25 35.500c-3.500 1-3.500 7-3 12 .8 9 4 16 11 20.500 2 4 4 7 7 8 3-1 5-4 7-8 7-4.500 10.200-11.500 11-20.500.5-5 .5-11-3-12-.5 4.500-2.500 8-6 9-3-1.500-14-1.500-17 0-3.500-1-6.500-4.500-7-9Z','#9da3a3')
      +p('M40 47.500c-4-2.800-10-1.500-13 4 4 1.800 9.500 1 13-1.400 3.500 2.400 9 3.200 13 1.400-3-5.500-9-6.800-13-4Z','#c9cdc9')+l('M37.300 53.200q2.700 1.300 5.400 0','#8a4a38',1.500)
      +l('M28 50q.5 8 5 13M52 50q-.5 8-5 13M34 56q1 6 3.500 10M46 56q-1 6-3.500 10M40 57v8','#7c8486',1.200)+p('M37 66h6v3h-6Z','#d9a94e')
      +augen('#24323a',39.500)+l('M28.500 36.300q4-3.200 8-.8M43.500 35.500q4-2.400 8 .8','#d8dbd6',2.700)+l('M27.300 42.300l-2-.8M52.700 42.300l2-.8','#a86c48',1)+l('M40 41q-2.300 3.400.7 4.200','#a0643f',1.600)+l('M47.500 43.300l3.200 2.200','#b9805a',1.200)
      +p('M25 27c0-11 5-15.500 15-15.500S55 16 55 27Z','#2c2624')+p('M13 19.500C22 25 31 23 40 18.500 49 23 58 25 67 19.500 65 30 54 34 40 33.500 26 34 15 30 13 19.500Z','#1b1716')+l('M13.500 20C22 25 31 23 40 18.500 49 23 58 25 66.500 20','#d9a94e',2)+e(40,26.800,3.300,3.300,'#d9a94e')+e(40,26.800,1.700,1.700,'#8a5f1f'),
    // Marisol: Schmugglerin mit rotem Kopftuch, dunklen Locken und einem Lächeln, dem man nicht trauen sollte
    ldM:grund('#1f4a45')+p('M21 34c-5 3-7 8-4 12-4 4-3 9 0 11-2 5 1 9 5 10h36c4-1 7-5 5-10 3-2 4-7 0-11 3-4 1-9-4-12Z','#2b1917')+kopf('#c98d62','#a56943','#1f7d74')+p('M29 58.500c3 5.500 6 8 11 8s8-2.500 11-8l5 1.500C53 68 48 73 40 73s-13-5-16-13Z','#f3e9d4')+p('M31 57.500q9 8 18 0l.8 2.300q-9.800 8.200-19.600 0Z','#a56943')
      +l('M30.500 59q9.500 8.500 19 0','#e2b75f',1.500)+e(40,64.200,1.900,1.900,'#4fc3b6')
      +p('M24 32c-3 4-3.500 10-1.500 15 2.500-2 3.800-5.500 3-9 1.500-1.500 2.500-3.500 3.500-6ZM56 32c3 4 3.500 10 1.500 15-2.500-2-3.800-5.500-3-9-1.500-1.500-2.500-3.500-3.500-6Z','#38221e')
      +p('M54 27c5-1 9 1 12 5-4 1-6 0-8-1 2 4 3 9 1 14-4-3-6-9-6-16Z','#9c2a24')+p('M23.500 33.500C22 19 29 13 40 13s18 6 16.500 20.500C50 27 30 27 23.500 33.500Z','#cf3d32')+l('M24 31.500C31 25 49 25 56 31.500','#8f241f',1.500)+e(55,28.500,2.900,3.200,'#e0574a')
      +[[31,21],[40,18],[49,21],[35.500,24.500],[44.500,24.500]].map(([x,y])=>e(x,y,1.100,1.100,'#f6dcae')).join('')
      +augen('#2a1711')+l('M31.200 37.400l-2.200-1.300M48.800 37.400l2.200-1.300','#1c0f0c',1.400)+l('M30 34.800q3.500-1.800 7 .2M43 33.300q3.500-2.600 7 .3','#2b1917',1.900)+e(29.500,45,2.800,1.800,'#d0785a')+e(50.500,45,2.800,1.800,'#d0785a')+l('M40 40.500q-1.800 3.400.6 4','#99593a',1.400)
      +p('M34.800 48.800q5.700 1.600 11-1.600-.9 5-5.400 5-3.900 0-5.600-3.400Z','#a32f31')+e(48.700,49.500,.7,.7,'#4a2418')
      +`<g fill="none" stroke="#f0c261" stroke-width="1.700"><circle cx="23.500" cy="49.500" r="3.800"/><circle cx="56.500" cy="49.500" r="3.800"/></g>`,
    // Pepe: rundlicher Schiffskoch, immer gut gelaunt
    ldP:grund('#7a4f2a')+p('M3 80c1-17 14-22 37-22s36 5 37 22Z','#efe7d6')+l('M12 66q28-7 56 0M8 73q32-8 64 0','#4f86a3',2.600)+e(22,41,3,4.200,'#cf9068')+e(58,41,3,4.200,'#cf9068')+p('M22.500 38c0-12 7-19 17.500-19s17.500 7 17.500 19c1.500 13-6 21.500-17.500 21.500S21 51 22.500 38Z','#efbb93')
      +p('M26 57q14 9 28 0l3 4q-8 6-14 6l4 8-7-3-7 3 4-8q-6 0-14-6Z','#c8402f')+l('M34 55.500q6 2.600 12 0','#d2916a',1.400)+e(28.500,46.500,4.200,3.100,'#e5876a')+e(51.500,46.500,4.200,3.100,'#e5876a')
      +augen('#2a2019',39,6.800)+l('M29.500 34.200q3.500-2.600 7-.4M43.500 33.800q3.500-2.200 7 .4','#4a2d1c',2)+e(40,44,3,2.300,'#dd9870')
      +p('M34 49.500q6 1.500 12 0-1 5-6 5t-6-5Z','#8c3230')+p('M36 50.100q4 .7 8 0-.3 1.700-4 1.700t-4-1.700Z','#fff')+p('M40 46.700c-2.500-1.800-7-1.300-9.500 1-1.500 1.200-3.500.8-4-.9-1.300 3.200 1.500 5 4.500 4.300 4-.2 7-1.500 9-3.200 2 1.700 5 3 9 3.200 3 .7 5.800-1.100 4.500-4.300-.5 1.700-2.500 2.100-4 .9-2.500-2.300-7-2.800-9.500-1Z','#4a2d1c')
      +p('M23.500 27c-7-1-8-11 1-12 1-6 10-8 14-4.500C43 6 53 8 54.500 14.500c9 0 9.500 11 2 12.500Z','#faf6ec')+l('M31 24q-2-4-.5-8M40 23.500V15M49 24q2-4 .5-8','#d8cfbb',1.500)+p('M23 26q17-5 34 0v5.500q-17-5-34 0Z','#2f9088')+l('M23.500 30.800q16.500-4.800 33 0','#1c645e',1.200)
  };
  Object.assign(AVATAR,PIRAT);
  document.body.insertAdjacentHTML('beforeend',`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${
    Object.entries(PIRAT).map(([k,h])=>`<symbol id="av-${k}" viewBox="0 0 80 80"><g clip-path="url(#av-rund)">${h}</g></symbol>`).join('')}</defs></svg>`);

  /* ---------- Würfel, Becher, Gebot ---------- */
  // z = 1 bis 6, 0 = verdeckt (Fragezeichen). btn = antippbar, daten = zusätzliche Angaben im Tag, z. B. 'data-i="3"'
  const wuerfel=(z,{cls='',btn=false,daten=''}={})=>{const t=btn?'button':'span';
    return `<${t}${btn?' type="button"':' role="img"'} class="ld-w ld-z${z} ${cls}" data-z="${z}" ${daten} aria-label="${ZAHL[z]}"></${t}>`};
  const becher=({cls=''}={})=>`<span class="ld-becher ${cls}" aria-hidden="true"></span>`;
  // Plakette wie robo(): dran = Rand leuchtet, hat = Narrenkappe für den Verlierer
  const pirat=(wer,dran=false,hat=false)=>robo(dran,hat,FARBE[wer],KURZ[wer]);
  const zahl=(z,mehrzahl)=>(mehrzahl?MEHR:ZAHL)[z];
  const text=(a,z)=>`${WORT[a]||a} ${MEHR[z]}`;   // „ein Fünfer“, „vier Fünfer“
  const gebot=(a,z)=>`<b class="ld-gebot" role="img" aria-label="${text(a,z)}">${a}<i>×</i>${wuerfel(z)}</b>`;

  return {NAME,FARBE,wuerfel,becher,pirat,zahl,gebot,text,
    held:`<span class="ld-held">${wuerfel(5)}</span><span class="ld-held">${becher()}</span><span class="ld-held">${wuerfel(1)}</span>`,
    // Zeichen für die Kachel: Becher, davor ein Würfel mit drei Augen
    icon:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5.300 2.200h8.400a1 1 0 0 1 1 .8l1.200 6.300H12a3.200 3.200 0 0 0-3.200 3.200v5.300H2.700a1 1 0 0 1-1-1.200L4.300 3a1 1 0 0 1 1-.8Z" opacity=".5"/><path fill-rule="evenodd" d="M12.500 11h7.300a2 2 0 0 1 2 2v7.300a2 2 0 0 1-2 2h-7.300a2 2 0 0 1-2-2V13a2 2 0 0 1 2-2Zm6.300 1.700a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 0 0 0-2.600Zm-2.650 2.650a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 0 0 0-2.600ZM13.500 18a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 0 0 0-2.600Z"/></svg>'};
})();
