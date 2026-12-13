/* Muskeln: Figur (vorne + hinten) und welche Übung welche Muskeln trainiert.
   Stufe 2 = wird stark trainiert, Stufe 1 = wird leicht mittrainiert.
   Die Figur ist eine eigene, schlichte Zeichnung (SVG). Jeder Muskel ist eine Fläche mit data-mu="schlüssel";
   gezeichnet wird nur die linke Körperhälfte – die rechte ist ein Spiegelbild. */

const MUSCLES={
  chest_up:'Obere Brust', chest:'Brust', shoulders:'Schultern',
  lats:'Latissimus (Ziehen)', upback:'Oberer Rücken (Rudern)', lowback:'Unterer Rücken',
  biceps:'Bizeps', triceps:'Trizeps', abs:'Bauch',
  glutes:'Po', quads:'Oberschenkel vorne', hams:'Oberschenkel hinten', calves:'Waden'
};

// Flächen der linken Körperhälfte (Mitte bei x = 100). null = kein Muskel (Kopf, Hände, Knie …)
const FIG={
  front:[
    [null,'M100,10 C88,10 83,20 84,32 C85,44 91,52 100,53 Z'],                                   // Kopf
    [null,'M92,50 L100,54 L100,62 L91,62 Z'],                                                     // Hals
    ['upback','M90,56 L91,63 L74,69 C80,63 85,60 90,56 Z'],
    ['shoulders','M70,68 C58,69 49,78 47,94 L51,101 C52,90 56,79 66,73 Z'],
    ['shoulders','M73,70 L78,72 C72,80 66,91 60,103 L54,103 C54,90 60,77 73,70 Z'],
    ['chest_up','M98,68 L82,70 C75,72 70,79 68,87 L98,88 Z'],
    ['chest','M98,90 L67,89 C66,92 66,94 66,96 C68,108 82,116 98,114 Z'],
    ['biceps','M53,107 C48,118 47,133 49,148 L59,150 C63,136 63,120 59,107 Z'],
    [null,'M49,153 C44,168 42,186 43,204 L51,206 C56,189 60,172 60,155 Z'],                       // Unterarm
    [null,'M42,209 C38,216 39,230 45,234 C51,234 53,222 52,210 Z'],                               // Hand
    ['abs','M82,118 C72,117 68,123 68,134 C69,152 72,168 77,182 L84,180 C82,160 81,138 82,118 Z'],
    ['abs','M98,119 L86,119 C84,138 84,160 87,181 L98,184 Z'],                                    // Sixpack (3 Reihen)
    [null,'M98,186 L86,183 L77,185 L70,206 L99,208 Z'],                                           // Becken
    // Beine gerade nach unten: Mitte jedes Beins bei x = 84
    ['quads','M95,210 C84,207 72,214 70,234 C69,262 71,292 76,318 L91,318 C94,298 94,282 93,272 C91,250 91,230 95,210 Z'],
    ['quads','M95,210 L99,210 L99,262 C97,268 95,271 93,272 C91,250 91,230 95,210 Z'],
    [null,'M76,321 C74,328 77,336 84,336 C91,336 94,328 92,321 Z'],                               // Knie
    ['calves','M77,340 C72,357 72,380 76,404 L91,404 C95,380 96,357 91,340 Z'],
    [null,'M75,408 C68,412 68,420 78,420 L91,420 C92,414 91,410 90,408 Z']                        // Fuß
  ],
  back:[
    [null,'M100,10 C88,10 83,20 84,32 C85,44 91,52 100,53 Z'],
    ['upback','M99,55 L92,55 C88,62 78,67 67,71 L81,82 C89,96 95,110 99,122 Z'],
    ['shoulders','M64,70 C55,72 49,79 47,90 L50,96 C52,86 56,79 64,75 Z'],
    ['shoulders','M68,72 L77,79 C68,85 62,93 56,102 L51,101 C51,88 57,77 68,72 Z'],
    ['lats','M78,86 C71,89 66,97 66,110 C68,134 74,154 86,170 L95,156 C95,139 90,121 84,104 Z'],
    ['triceps','M52,105 C47,117 46,132 49,148 L59,150 C62,134 62,119 58,105 Z'],
    [null,'M49,153 C44,168 42,186 43,204 L51,206 C56,189 60,172 60,155 Z'],
    [null,'M42,209 C38,216 39,230 45,234 C51,234 53,222 52,210 Z'],
    ['lowback','M98,126 L97,126 C96,138 95,148 96,158 L90,172 C88,178 88,184 89,190 L98,191 Z'],
    [null,'M86,174 C79,176 73,182 71,190 L73,196 L87,193 Z'],                                     // Hüfte
    ['glutes','M98,195 C85,193 71,199 70,215 C70,232 82,242 98,239 Z'],
    ['hams','M97,244 C85,242 72,249 71,264 C70,288 72,302 76,318 L91,318 C95,298 97,272 97,244 Z'],
    ['hams','M99,244 L99,280 C98,268 98,256 99,244 Z'],
    [null,'M76,321 C74,328 77,336 84,336 C91,336 94,328 92,321 Z'],
    ['calves','M78,340 C70,353 70,376 76,400 L91,400 C97,376 98,353 90,340 Z'],
    [null,'M75,405 C68,410 68,420 78,420 L91,420 C92,413 91,408 90,405 Z']
  ]
};
// feine Linien (Sixpack: 2 Linien = 3 Reihen) – nur Deko
const FIG_LINES={front:'M86,141 H98 M85,162 H98',back:''};

/* Weiche Kanten – schnell gemacht:
   Früher lag auf jeder der ~70 Flächen ein eigener Weichzeichner-Filter, den das Handy bei jeder Farbänderung
   und Animation neu berechnen musste. Jetzt wird EINMAL eine Maske gebaut: alle Flächen weiß, leicht geschrumpft
   (→ feine Lücke zum Nachbarn), weichgezeichnet und wieder scharf geschnitten (→ runde Ecken).
   Diese Maske liegt als Bild über der Figur – der Browser rechnet sie nur einmal aus und merkt sie sich.
   Die Figur selbst sind dann nur noch einfache, einfarbige Flächen. */
const FIG_VIEW='30 4 340 444';
const figHalf=(side,dx,paint)=>{
  const half=FIG[side].map(([k,d])=>paint(k,d)).join('');
  return `<g transform="translate(${dx},0)">${half}<g transform="translate(200,0) scale(-1,1)">${half}</g>`;
};
(function figMask(){
  const filter=`<filter id="s" x="-15%" y="-15%" width="130%" height="130%">
    <feMorphology in="SourceAlpha" operator="erode" radius=".7" result="e"/>
    <feGaussianBlur in="e" stdDeviation="1.7" result="b"/>
    <feComponentTransfer in="b"><feFuncA type="linear" slope="14" intercept="-6"/></feComponentTransfer></filter>`;
  const white=(k,d)=>`<path d="${d}" fill="#fff" filter="url(#s)"/>`;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${FIG_VIEW}" width="680" height="888"><defs>${filter}</defs>`
    +figHalf('front',0,white)+'</g>'+figHalf('back',170,white)+'</g>'
    +`<rect x="30" y="426" width="340" height="22" fill="#fff"/></svg>`;   // Platz für „Vorne“/„Hinten“
  const url=`url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  const st=document.createElement('style');
  st.textContent=`.fig{-webkit-mask:${url} 0 0/100% 100% no-repeat;mask:${url} 0 0/100% 100% no-repeat}`;
  document.head.append(st);
})();

// Figur als SVG. cls(key) liefert die Klasse für jeden Muskel (z. B. „l2“ = stark)
function figureSVG(cls,opts={}){
  const paint=(k,d)=>k?`<path class="mu ${cls(k)}" data-mu="${k}" d="${d}"><title>${MUSCLES[k]}</title></path>`:`<path class="nb" d="${d}"/>`;
  const view=(side,dx)=>figHalf(side,dx,paint)
    +(FIG_LINES[side]?`<path class="ln" d="${FIG_LINES[side]}"/><path class="ln" transform="translate(200,0) scale(-1,1)" d="${FIG_LINES[side]}"/>`:'')
    +`<text class="fig-lbl" x="100" y="440" text-anchor="middle">${side==='front'?'Vorne':'Hinten'}</text></g>`;
  return `<svg class="fig${opts.small?' small':''}" viewBox="${FIG_VIEW}" role="img" aria-label="${opts.label||'Muskel-Figur'}">${view('front',0)}${view('back',170)}</svg>`;
}

// Figur weich einblenden – als Ganzes (das kann das Handy direkt über den Grafikchip abspielen)
function figIntro(box){
  if(!box||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  box.querySelectorAll('.fig').forEach(el=>el.animate([{opacity:0,transform:'translateY(12px) scale(.97)'},{opacity:1,transform:'none'}],
    {duration:550,easing:'cubic-bezier(.22,1,.36,1)'}));
}

// Kurzes Aufleuchten eines Muskels nach dem Antippen (nur Helligkeit, keine Bewegung – die Maske bleibt passend)
function musFlash(els){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  els.forEach(el=>el.animate([{opacity:.35},{opacity:1}],{duration:380,easing:'ease-out'}));
}

/* Welche Übung trainiert welche Muskeln? Bekannte Namen werden hier erkannt (Reihenfolge wichtig:
   die erste passende Regel gilt). Alles lässt sich pro Übung im Training über „⋯“ ändern. */
const MUSCLE_RULES=[
  [/wade|calf/i,{calves:2}],
  [/beinbeug|leg ?curl|beincurl/i,{hams:2}],
  [/beinstreck|leg ?ext/i,{quads:2}],
  [/rumän|romanian|stiff/i,{hams:2,glutes:2,lowback:1}],
  [/kreuzheb|deadlift/i,{lowback:2,glutes:2,hams:2,upback:1,quads:1}],
  [/kniebeug|squat|hackenschmidt|hack/i,{quads:2,glutes:2,lowback:1}],
  [/beinpresse|leg ?press/i,{quads:2,glutes:1}],
  [/ausfall|lunge|split/i,{quads:2,glutes:2}],
  [/hip ?thrust|glute|po[- ]?brücke/i,{glutes:2,hams:1}],
  [/adduk/i,{quads:2}],
  [/abduk/i,{glutes:2}],
  [/hyperext|rückenstreck/i,{lowback:2,glutes:1,hams:1}],
  [/schrägbank|incline|obere brust|low to high/i,{chest_up:2,chest:1,shoulders:1,triceps:1}],
  [/dips/i,{triceps:2,chest:1,shoulders:1}],
  [/bankdrück|bench|brustpresse|liegestütz|push.?up/i,{chest:2,chest_up:1,triceps:1,shoulders:1}],
  [/fliegend|butterfly(?! rev)|cable ?cross|\bfly/i,{chest:2,chest_up:1}],
  [/face ?pull|reverse|hintere schulter|butterfly rev/i,{shoulders:2,upback:1}],
  [/seitheb|lateral|frontheb/i,{shoulders:2}],
  [/schulterdrück|military|overhead|arnold|shoulder press/i,{shoulders:2,triceps:1}],
  [/shrug|schulterheb/i,{upback:2}],
  [/trizeps|french|skull|push ?down/i,{triceps:2}],
  [/bizeps|curl|hammer/i,{biceps:2}],
  // Rudern (Ruderbewegung) → oberer Rücken; Latziehen / Klimmzug (Ziehbewegung von oben) → Latissimus
  [/low ?row|kabelrudern|rudern sitzend|seated row/i,{upback:2,lats:1,biceps:1}],
  [/latzieh|latzug|klimmzug|pull.?up|lat ?pull|chin.?up|pullover/i,{lats:2,biceps:1,upback:1}],
  [/rudern|row/i,{upback:2,lats:1,biceps:1,lowback:1}],
  [/crunch|bauch|sit.?up|plank|beinheb|leg ?raise|russian|oblique|twist/i,{abs:2}]
];
const guessMuscles=name=>({...(MUSCLE_RULES.find(([re])=>re.test(name))?.[1]||{})});
// Übergang von der früheren „Muskelgruppe“ (ein Wert pro Übung)
const GROUP_TO_MUSCLES={Brust:{chest:2},'Rücken':{lats:2,upback:2},Schultern:{shoulders:2},Bizeps:{biceps:2},Trizeps:{triceps:2},
  Beine:{quads:2,hams:1},Po:{glutes:2},Waden:{calves:2},Bauch:{abs:2}};
