/* Die Arduino-Sprache für Alex’ Brotbrett: liest einfachen Arduino-Code (C++) und führt ihn Zeile für Zeile aus.
   Nur Logik, keine Anzeige, deshalb einzeln testbar.
     Sprache.lesen(code)          → Programm, oder wirft Sprache.Fehler (mit .zeile und einem Text für Anfänger)
     new Sprache.Lauf(prog,welt)  → führt es aus. Zeit läuft nur im Simulator (lauf.t in Mikrosekunden).
     lauf.zeile()                 → genau bis vor die nächste Zeile · lauf.bis(t) → bis zur Zeit t
     Sprache.erklaere(lauf)       → was die aktuelle Zeile tut, in einfachen Worten
   welt = die Verbindung zum Board: {modus(pin,art), schreib(pin,0|1), pwm(pin,0..255), lies(pin), analog(pin), puls(pin), ton(pin,hz), text(s),
        servo(pin|null,winkel|null),
        funk(name,passwort), verbunden(), frage() → {pfad}|null, antwort(frage,nr,art,text)}
   Bewusst klein: keine Zeiger, keine eigenen Klassen. Bibliotheken: Servo.h am Uno (attach, write, read, detach), WiFi.h und WebServer.h am ESP32.
   Was sich zwischen den Boards unterscheidet, steht in BOARD (boards.js) */
const Sprache=(()=>{
  class Fehler extends Error{constructor(text,zeile,fix){super(text);this.zeile=zeile;this.fix=fix}}
  const TYPEN=new Set('int long short byte char bool boolean float double unsigned signed const static volatile void String word uint8_t int8_t uint16_t int16_t uint32_t int32_t size_t Servo WebServer'.split(' '));
  const WORTE=new Set('if else for while do switch case default break continue return true false'.split(' '));
  const OBJEKTE={Servo:'<Servo.h>',WebServer:'<WebServer.h>'};   // Dinge mit eigenen Befehlen und die Bibliothek, aus der sie kommen
  // Befehle: [wenigste, meiste] Angaben in der Klammer
  const BEFEHLE={pinMode:[2,2],digitalWrite:[2,2],digitalRead:[1,1],analogRead:[1,1],analogWrite:[2,2],delay:[1,1],delayMicroseconds:[1,1],millis:[0,0],micros:[0,0],tone:[2,3],noTone:[1,1],pulseIn:[2,3],
    map:[5,5],constrain:[3,3],min:[2,2],max:[2,2],abs:[1,1],random:[1,2],randomSeed:[1,1],round:[1,1],sqrt:[1,1],pow:[2,2],sq:[1,1],floor:[1,1],ceil:[1,1],sin:[1,1],cos:[1,1],log:[1,1],exp:[1,1],
    'Serial.begin':[1,2],'Serial.print':[1,2],'Serial.println':[0,2],
    'Servo.attach':[1,3],'Servo.write':[1,1],'Servo.read':[0,0],'Servo.detach':[0,0],   // „Servo.“ steht für den Namen, den man ihm gegeben hat
    'WiFi.begin':[2,2],'WiFi.status':[0,0],'WiFi.localIP':[0,0],'WebServer.on':[2,2],'WebServer.begin':[0,0],'WebServer.handleClient':[0,0],'WebServer.send':[3,3]};

  /* ---------- 1. Text in Wörter zerlegen ---------- */
  function zerlegen(code){
    const w=[],def={};let i=0,z=1;
    const dazu=(a,t,s,x)=>w.push({a,t,z,s,e:i,...x});
    while(i<code.length){
      const c=code[i],s=i;
      if(c==='\n'){z++;i++;continue}
      if(/\s/.test(c)){i++;continue}
      if(code.startsWith('//',i)){while(i<code.length&&code[i]!=='\n')i++;continue}
      if(code.startsWith('/*',i)){const e=code.indexOf('*/',i+2);if(e<0)throw new Fehler('Der Kommentar /* hat kein Ende */',z);z+=code.slice(i,e).split('\n').length-1;i=e+2;continue}
      if(c==='#'){
        let e=code.indexOf('\n',i);if(e<0)e=code.length;
        const zl=code.slice(i,e).replace(/\/\/.*/,'').trim(),m=zl.match(/^#define\s+([A-Za-z_]\w*)\s+(.+)$/);
        if(m)def[m[1]]={t:m[2],z};
        else if(/^#include\s*[<"]Arduino\.h[>"]$/.test(zl))w.arduino=true;
        else if(BOARD.id==='esp'&&/^#include\s*[<"]WiFi\.h[>"]$/.test(zl))w.WiFi=true;
        else if(BOARD.id==='esp'&&/^#include\s*[<"]WebServer\.h[>"]$/.test(zl))w.WebServer=true;
        else if(BOARD.id==='esp'&&/^#\s*include/i.test(zl)){const m=zl.match(/wifi|webserver|arduino/i),r=m&&{wifi:'WiFi',webserver:'WebServer',arduino:'Arduino'}[m[0].toLowerCase()];throw new Fehler(r?`Diese Zeile muss genau so aussehen: #include <${r}.h>`:'Beim ESP32 kennt das Brotbrett diese Bibliotheken: Arduino.h, WiFi.h und WebServer.h.',z,r?{s:i,e,t:`#include <${r}.h>`}:null)}
        else if(/^#include\s*[<"]Servo\.h[>"]$/.test(zl))w.Servo=true;
        else if(/^#\s*include/i.test(zl))throw new Fehler(/servo/i.test(zl)?'Diese Zeile muss genau so aussehen: #include <Servo.h>':'Von den Bibliotheken kennt das Brotbrett nur die für Servos: #include <Servo.h>',z,/servo/i.test(zl)?{s:i,e,t:'#include <Servo.h>'}:null);
        else throw new Fehler(`Mit „${zl.slice(0,20)}“ kann ich nichts anfangen.`,z);
        i=e;continue}
      if(/[0-9]/.test(c)||(c==='.'&&/[0-9]/.test(code[i+1]||''))){
        const m=code.slice(i).match(/^(0[xX][0-9a-fA-F]+|0[bB][01]+|\d*\.?\d+(?:[eE][+-]?\d+)?|\d+\.?)([uUlLfF]*)/);i+=m[0].length;
        if(/[A-Za-z_]/.test(code[i]||''))throw new Fehler(`„${m[0]}${code.slice(i).match(/^\w+/)[0]}“ ist keine Zahl. Namen dürfen nicht mit einer Ziffer anfangen.`,z);
        dazu('zahl',m[0],s,{v:Number(m[1]),f:!/^0[xXbB]/.test(m[1])&&/[.eE]/.test(m[1])});continue}
      if(/[A-Za-z_]/.test(c)){
        while(/\w/.test(code[i]||''))i++;
        const n=code.slice(s,i);
        if(def[n]&&!def[n].aktiv){const d=def[n],alt=z;d.aktiv=true;const innen=zerlegen(d.t).slice(0,-1);d.aktiv=false;for(const t of innen)w.push({...t,z:alt,s,e:i});continue}
        dazu('name',n,s);continue}
      if(c==='"'){let t='';i++;while(code[i]!=='"'){if(i>=code.length||code[i]==='\n')throw new Fehler('Der Text hat kein Anführungszeichen " am Ende.',z);if(code[i]==='\\'){i++;t+={n:'\n',t:'\t'}[code[i]]??code[i]}else t+=code[i];i++}i++;dazu('text',t,s);continue}
      if('„“”‚‘’'.includes(c))throw new Fehler('Das ist ein schräges Anführungszeichen. Im Code brauchst du das gerade: "',z);
      if(c==="'"){const m=code.slice(i).match(/^'(\\?.)'/);if(!m)throw new Fehler("Zwischen ' ' darf nur ein einziges Zeichen stehen.",z);i+=m[0].length;dazu('zahl',m[0],s,{v:{'\\n':10,'\\t':9}[m[1]]??m[1].charCodeAt(m[1].length-1),f:false,ch:true});continue}
      const m=code.slice(i).match(/^(<<=|>>=|\+\+|--|&&|\|\||==|!=|<=|>=|\+=|-=|\*=|\/=|%=|&=|\|=|\^=|<<|>>|[-+*\/%=<>!&|^~?:;,.(){}\[\]])/);
      if(!m)throw new Fehler(`Das Zeichen „${c}“ gehört hier nicht hin.`,z);
      i+=m[0].length;dazu('z',m[0],s);
    }
    w.push({a:'ende',t:'',z,s:i,e:i});return w;
  }

  /* ---------- 2. Wörter zu einem Programm zusammensetzen ---------- */
  const naehe=(a,b)=>{a=a.toLowerCase();b=b.toLowerCase();if(a===b)return 0;const d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let v=d[0];d[0]=i;for(let j=1;j<=b.length;j++){const x=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,v+(a[i-1]!==b[j-1]));v=x}}return d[b.length]};
  const RANG=[['||'],['&&'],['|'],['^'],['&'],['==','!='],['<','>','<=','>='],['<<','>>'],['+','-'],['*','/','%']];
  function lesen(code){
    const w=zerlegen(code),hinweise=[],rufe=[],namen=[new Set()],funk={},angesagt={},objekte=new Map();let p=0,inFor=false;
    const ist=t=>w[p].t===t&&w[p].a!=='text',weiter=()=>w[p++],vor=()=>w[Math.max(0,p-1)];
    const zeig=t=>t.a==='ende'?'das Ende vom Programm':`„${t.t}“`;
    function muss(t,wo){
      if(ist(t))return weiter();
      if(t===';')throw new Fehler(inFor?'In der Klammer von for trennst du mit einem Strichpunkt ;':'Am Ende dieser Zeile fehlt ein Strichpunkt ;',vor().z,inFor?null:{s:vor().e,e:vor().e,t:';'});
      if(t==='}')throw new Fehler('Es fehlt eine geschweifte Klammer } am Ende.',vor().z);
      if(t===')')throw new Fehler('Hier fehlt eine Klammer zu: )',vor().z);
      throw new Fehler(`Hier fehlt „${t}“${wo?' '+wo:''}. Stattdessen steht da ${zeig(w[p])}.`,w[p].a==='ende'?vor().z:w[p].z);
    }
    const kennt=n=>namen.some(s=>s.has(n));
    const vorschlag=(n,liste)=>{let b=null,d=3;for(const x of liste){const k=naehe(n,x);if(k<d&&k<Math.max(2,x.length/1.9)){d=k;b=x}}return b};
    const alleNamen=()=>[...Object.keys(BOARD.konst),...namen.flatMap(s=>[...s])];
    function typ(){                                    // „const unsigned long“ → {t:'ulong',konst:true}
      const a=[];while(w[p].a==='name'&&TYPEN.has(w[p].t))a.push(weiter().t);
      const h=x=>a.includes(x),u=h('unsigned');
      for(const o in OBJEKTE)if(h(o)){
        if(o==='WebServer'&&BOARD.id!=='esp')throw new Fehler('Ein WebServer braucht WLAN, das hat der Uno nicht.',vor().z);
        if(!w[o])throw new Fehler(`${o==='Servo'?'Für Servos':'Für den WebServer'} fehlt ganz oben die Zeile #include ${OBJEKTE[o]}`,vor().z,o==='Servo'&&BOARD.id==='esp'?null:oben(OBJEKTE[o]));return {t:o}}
      const t=h('void')?'void':h('String')?'String':h('float')||h('double')?'float':h('bool')||h('boolean')?'bool':h('byte')||h('uint8_t')?'byte':h('char')||h('int8_t')?(u?'byte':'char'):
        h('uint32_t')||(h('long')&&u)?'ulong':h('long')||h('int32_t')?'long':u||h('word')||h('uint16_t')||h('size_t')?'uint':'int';
      return {t,konst:h('const'),fest:h('static')};
    }
    /* Reparatur: eine Bibliothek ganz oben ergänzen, aber unter <Arduino.h> */
    const oben=b=>{const m=code.match(/^#include\s*[<"]Arduino\.h[>"].*\n/),s=m?m[0].length:0;return {s,e:s,t:`#include ${b}\n`}};
    const istTyp=(o=0)=>w[p+o].a==='name'&&TYPEN.has(w[p+o].t);
    function name(){const t=w[p];if(t.a!=='name'||WORTE.has(t.t)||TYPEN.has(t.t))throw new Fehler(`Hier sollte ein Name stehen, da steht aber ${zeig(t)}.`,t.z);return weiter().t}

    /* Rechnungen und Werte */
    function atom(){
      const t=w[p];
      if(t.a==='zahl'){weiter();return {k:'zahl',v:t.v,f:t.f,z:t.z}}
      if(t.a==='text'){weiter();return {k:'text',v:t.t,z:t.z}}
      if(ist('(')){
        weiter();
        if(istTyp()){const y=typ();muss(')');return {k:'um',t:y.t,x:einzel(),z:t.z}}
        const x=ausdruck();muss(')');return x}
      if(istTyp()){const y=typ();if(!ist('('))throw new Fehler('Eine Variable legst du in einer eigenen Zeile an.',t.z);weiter();const x=ausdruck();muss(')');return {k:'um',t:y.t,x,z:t.z}}
      if(t.a==='name'){
        if(t.t==='true'||t.t==='false'){weiter();return {k:'zahl',v:+(t.t==='true'),z:t.z}}
        if(WORTE.has(t.t))throw new Fehler(`„${t.t}“ passt hier nicht hin.`,t.z);
        let n=weiter().t,obj=null;
        if(ist('.')){weiter();const m=name();
          if(objekte.has(n))obj=n;else if(n!=='Serial'&&['attach','write','read','detach'].includes(m))throw new Fehler(`Einen Servo mit dem Namen „${n}“ gibt es noch nicht. Oben fehlt: Servo ${n};`,t.z);
          else if(['on','send','handleClient'].includes(m))throw new Fehler(`Einen Server mit dem Namen „${n}“ gibt es noch nicht. Oben fehlt: WebServer ${n}(80);`,t.z);
          else if(n==='WiFi'&&!w.WiFi)throw new Fehler(BOARD.id==='esp'?'Für das WLAN fehlt ganz oben die Zeile #include <WiFi.h>':'Der Uno hat kein WLAN. Das kann der ESP32.',t.z,BOARD.id==='esp'?oben('<WiFi.h>'):null);
          n+='.'+m;if(!ist('('))throw new Fehler(`Hinter ${n} fehlt die Klammer ( ).`,t.z);if(obj)n=objekte.get(obj)+'.'+m}
        if(ist('(')){
          weiter();const a=[];
          if(!ist(')'))do{a.push(zuweisung())}while(ist(',')&&weiter());
          muss(')');const r={k:'ruf',n,a,z:t.z};r.obj=obj;r.sag=obj?obj+n.slice(n.indexOf('.')):n;r.s=t.s;r.e=t.s+r.sag.length;rufe.push(r);return r}
        if(funk[n]||angesagt[n]!=null)return {k:'funk',n,z:t.z};   // Name eines eigenen Befehls ohne Klammer, für server.on
        if(!(n in BOARD.konst)&&!kennt(n)){
          if(BOARD.streng&&w.some((q,i)=>q.t===n&&w[i+1].t==='('&&w[i-1]?.t==='void'))throw new Fehler(`${n} steht erst weiter unten. In einer .cpp-Datei muss ein eigener Befehl über der Zeile stehen, die ihn benutzt.`,t.z);
          if(n in BEFEHLE)throw new Fehler(`Hinter ${n} fehlt die Klammer ( ).`,t.z);
          const v=vorschlag(n,alleNamen());throw new Fehler(`„${n}“ kenne ich nicht.`+(v?` Meintest du ${v}?`:' Hast du die Variable schon angelegt?'),t.z,v&&{s:t.s,e:t.e,t:v})}
        if(ist('[')){weiter();const i=ausdruck();muss(']');return {k:'fach',n,i,z:t.z}}
        return {k:'var',n,z:t.z}}
      if(ist(';')||ist(')')||t.a==='ende')throw new Fehler('Hier fehlt noch ein Wert.',vor().z);
      throw new Fehler(`${zeig(t)} passt hier nicht hin.`,t.z);
    }
    const aenderbar=(x,z)=>{if(!x||(x.k!=='var'&&x.k!=='fach')||(x.k==='var'&&x.n in BOARD.konst&&!kennt(x.n)))throw new Fehler('Links vom = muss eine Variable stehen.',z);return x};
    function einzel(){
      const t=w[p];
      if(t.a==='z'&&['!','-','+','~'].includes(t.t)){weiter();return {k:'ein',o:t.t,x:einzel(),z:t.z}}
      if(ist('++')||ist('--')){weiter();return {k:'vorher',o:t.t,x:aenderbar(einzel(),t.z),z:t.z}}
      let x=atom();
      while(ist('++')||ist('--')){const o=weiter().t;x={k:'nachher',o,x:aenderbar(x,t.z),z:t.z}}
      return x;
    }
    function rechnung(r=0){
      if(r===RANG.length)return einzel();
      let l=rechnung(r+1);
      while(w[p].a==='z'&&RANG[r].includes(w[p].t)){const o=weiter();l={k:'zwei',o:o.t,l,r:rechnung(r+1),z:o.z}}
      return l;
    }
    function zuweisung(){
      const l=rechnung();
      if(ist('?')){weiter();const a=zuweisung();muss(':');return {k:'frage',b:l,a,c:zuweisung(),z:l.z}}
      if(w[p].a==='z'&&/^([-+*\/%&|^]|<<|>>)?=$/.test(w[p].t)){const o=weiter();aenderbar(l,o.z);return {k:'setz',o:o.t.slice(0,-1),x:l,w:zuweisung(),z:o.z}}
      return l;
    }
    const ausdruck=()=>zuweisung();

    /* Anweisungen */
    function anlegen(y,z){                              // hinter dem Typ: a = 1, b[3] = {1,2,3}
      const v=[];
      do{
        const n=name();let lang=null,start=null;
        if(namen.at(-1).has(n))throw new Fehler(`„${n}“ gibt es hier schon.`,z);
        if(ist('[')){weiter();lang=ist(']')?-1:ausdruck();muss(']')}
        if(ist('=')){weiter();
          if(ist('{')){weiter();start=[];if(!ist('}'))do{if(ist('}'))break;start.push(ausdruck())}while(ist(',')&&weiter());muss('}')}
          else start=ausdruck()}
        if(y.t==='Servo'){if(start||lang!==null)throw new Fehler(`Ein Servo wird nur so angelegt: Servo ${n};`,z);objekte.set(n,'Servo')}
        if(y.t==='WebServer'){if(!ist('(')||start||lang!==null)throw new Fehler(`Ein Server wird so angelegt: WebServer ${n}(80);`,z);weiter();start=ausdruck();muss(')');objekte.set(n,'WebServer')}
        if(y.t==='void')throw new Fehler('Eine Variable kann nicht „void“ sein. Meintest du int?',z);
        if(lang!==null&&!Array.isArray(start)&&start)throw new Fehler('Die Werte einer Liste stehen in geschweiften Klammern: { 1, 2, 3 }',z);
        namen.at(-1).add(n);v.push({n,lang,start});
      }while(ist(',')&&weiter());
      return {k:'neu',...y,v,z};
    }
    const bedingung=(wort)=>{muss('(',`hinter ${wort}`);const b=ausdruck();if(b.k==='setz'&&!b.o)hinweise.push({z:b.z,t:'Ein einzelnes = setzt einen Wert. Zum Vergleichen brauchst du ==.'});muss(')');return b};
    function koerper(){                                 // Block oder einzelne Anweisung, mit eigenem Namensraum
      if(ist(';')){hinweise.push({z:w[p].z,t:'Der Strichpunkt hinter der Klammer beendet die Zeile sofort. Das ist meistens ein Versehen.'})}
      namen.push(new Set());const s=anweisung();namen.pop();return s}
    function block(){
      const a=muss('{');namen.push(new Set());const l=[];
      while(!ist('}')){if(w[p].a==='ende')muss('}');l.push(anweisung())}
      const e=weiter();namen.pop();return {k:'block',l,z:a.z,ez:e.z};
    }
    function anweisung(){
      const t=w[p];
      if(ist('{'))return block();
      if(ist(';')){weiter();return {k:'nichts',z:t.z}}
      if(ist('}'))throw new Fehler('Hier ist eine geschweifte Klammer } zu viel.',t.z);
      if(t.t==='void'&&w[p+2]?.t==='(')throw new Fehler(`Vor void ${w[p+1].t} fehlt eine geschweifte Klammer }, die den Teil davor schließt.`,vor().z);
      if(istTyp()&&w[p+1].t!=='('){const s=anlegen(typ(),t.z);muss(';');return s}
      switch(t.a==='name'?t.t:''){
        case 'if':{weiter();const b=bedingung('if'),a=koerper();let c=null;if(ist('else')){weiter();c=koerper()}return {k:'wenn',b,a,c,z:t.z}}
        case 'else':throw new Fehler('Vor diesem else fehlt das passende if.',t.z);
        case 'while':{weiter();const b=bedingung('while');return {k:'solange',b,a:ist(';')?(weiter(),{k:'nichts',z:t.z}):koerper(),z:t.z}}
        case 'do':{weiter();const a=koerper();if(!ist('while'))muss('while');weiter();const b=bedingung('while');muss(';');return {k:'tue',a,b,z:t.z}}
        case 'for':{
          weiter();muss('(','hinter for');inFor=true;namen.push(new Set());
          let s=null,b=null,d=[];
          if(!ist(';'))s=istTyp()?anlegen(typ(),t.z):{k:'mach',x:ausdruck(),z:t.z};muss(';');
          if(!ist(';'))b=ausdruck();muss(';');
          if(!ist(')'))do{d.push(ausdruck())}while(ist(',')&&weiter());muss(')');inFor=false;
          const a=koerper();namen.pop();return {k:'fuer',s,b,d,a,z:t.z}}
        case 'switch':{
          weiter();const b=bedingung('switch');muss('{');namen.push(new Set());const f=[];
          while(!ist('}')){
            if(ist('case')){weiter();const x=ausdruck();muss(':');f.push({x,l:[]})}
            else if(ist('default')){weiter();muss(':');f.push({x:null,l:[]})}
            else{if(!f.length)throw new Fehler('In switch kommt zuerst ein case.',w[p].z);if(w[p].a==='ende')muss('}');f.at(-1).l.push(anweisung())}}
          weiter();namen.pop();return {k:'wahl',b,f,z:t.z}}
        case 'break':weiter();muss(';');return {k:'raus',z:t.z};
        case 'continue':weiter();muss(';');return {k:'naechste',z:t.z};
        case 'return':{weiter();const x=ist(';')?null:ausdruck();muss(';');return {k:'zurueck',x,z:t.z}}
      }
      const x=ausdruck();
      if(w[p].a==='name'&&x.k==='var')throw new Fehler(`„${x.n}“ kenne ich hier nicht.`,t.z);
      muss(';');
      if(x.k==='zwei'&&x.o==='==')hinweise.push({z:t.z,t:'== vergleicht nur. Zum Setzen brauchst du ein einzelnes =.'});
      return {k:'mach',x,z:t.z};
    }

    /* Ganz außen: Variablen und Funktionen */
    const global=[];
    while(w[p].a!=='ende'){
      const t=w[p];
      if(ist(';')){weiter();continue}
      if(ist('}'))throw new Fehler('Hier ist eine geschweifte Klammer } zu viel.',t.z);
      if(!istTyp()){
        if(t.a==='name'&&w[p+1].t==='('&&(t.t==='setup'||t.t==='loop'))throw new Fehler(`Vor ${t.t} fehlt das Wort void.`,t.z);
        if(t.a==='name'){const v=vorschlag(t.t,TYPEN);if(v&&w[p+1].a==='name')throw new Fehler(`„${t.t}“ kenne ich nicht. Meintest du ${v}?`,t.z,{s:t.s,e:t.e,t:v})}
        throw new Fehler('Befehle müssen in setup oder loop stehen, zwischen den geschweiften Klammern.',t.z)}
      const y=typ();
      if(w[p].a==='name'&&w[p+1].t==='('&&y.t!=='WebServer'){
        const n=name();weiter();const par=[];
        if(!ist(')'))do{if(ist('void')){weiter();break}if(!istTyp())throw new Fehler('Vor jedem Wert in der Klammer muss die Art stehen, zum Beispiel int.',w[p].z);const q=typ();par.push({t:q.t,n:name()})}while(ist(',')&&weiter());
        muss(')');
        if(ist(';')){angesagt[n]??=t.s;weiter();continue}                 // nur angekündigt
        if(funk[n])throw new Fehler(`${n} gibt es schon ein zweites Mal.`,t.z);
        namen.push(new Set(par.map(q=>q.n)));const f=funk[n]={n,t:y.t,par,z:t.z,ab:angesagt[n]??t.s};
        if(!ist('{'))muss('{',`hinter ${n}()`);
        f.b=block();namen.pop();
      }else{global.push(anlegen(y,t.z));muss(';')}
    }
    for(const r of rufe){
      const f=funk[r.n],b=Object.hasOwn(BEFEHLE,r.n)?BEFEHLE[r.n]:null;
      if(!f&&!b){const kennt=Object.keys(BEFEHLE).filter(x=>r.obj?x.startsWith(objekte.get(r.obj)+'.'):!/^(Servo|WebServer)\./.test(x)&&(w.WiFi||!x.startsWith('WiFi')));let v=vorschlag(r.n,r.obj?kennt:[...kennt,...Object.keys(funk)]);if(v&&r.obj)v=r.obj+v.slice(v.indexOf('.'));throw new Fehler(`Den Befehl ${r.sag} gibt es nicht.`+(v?` Meintest du ${v}?`+(v.toLowerCase()===r.sag.toLowerCase()?' Groß und klein ist wichtig.':''):''),r.z,v&&{s:r.s,e:r.e,t:v})}
      if(BOARD.streng&&f&&f.ab>r.s&&r.n!=='setup'&&r.n!=='loop')throw new Fehler(`${r.n} steht erst weiter unten. In einer .cpp-Datei muss ein eigener Befehl über der Zeile stehen, die ihn benutzt.`,r.z);
      const [von,bis]=f?[f.par.length,f.par.length]:b;
      if(r.a.length<von||r.a.length>bis)throw new Fehler(`${r.sag} braucht ${von===bis?von||'keine':von+' bis '+bis} ${von===1&&bis===1?'Angabe':'Angaben'} in der Klammer, da ${r.a.length===1?'steht':'stehen'} aber ${r.a.length||'keine'}.`,r.z);
    }
    for(const n of ['setup','loop'])if(!funk[n]){const v=Object.keys(funk).find(x=>naehe(x,n)<2);throw new Fehler(v?`Aus „${v}“ muss ${n} werden.`:`Es fehlt der Teil void ${n}() { }.`,v?funk[v].z:1)}
    // In VS Code gehört <Arduino.h> dazu. Programme, die das Brotbrett selbst zusammenbaut, fangen mit „void setup(){“ an und brauchen es nicht
    if(BOARD.streng&&!w.arduino&&!code.startsWith('void setup(){'))throw new Fehler('Ganz oben fehlt #include <Arduino.h>. Ohne diese Zeile kennt VS Code keinen der Befehle.',1,{s:0,e:0,t:'#include <Arduino.h>\n\n'});
    return {global,funk,hinweise,code};
  }

  /* ---------- 3. Ausführen ---------- */
  const fassen=(v,t)=>{
    if(t==='String')return typeof v==='string'?v:zahlText(v,!Number.isInteger(v));
    if(typeof v==='string')v=parseFloat(v)||0;
    if(t==='float')return Math.fround(v);
    v=Math.trunc(v);if(!Number.isFinite(v))v=0;
    if(BOARD.bit===32&&(t==='int'||t==='uint'))return t==='int'?v|0:v>>>0;      // am ESP32 ist int doppelt so groß
    return t==='int'?(v<<16)>>16:t==='uint'?v&65535:t==='byte'?v&255:t==='char'?(v<<24)>>24:t==='bool'?+!!v:t==='ulong'?v>>>0:v|0;
  };
  const zahlText=(v,f,st=2)=>typeof v==='string'?v:f?v.toFixed(st):String(v);
  const RAUS={raus:1},WEITER={weiter:1};
  class Lauf{
    constructor(prog,welt){
      this.prog=prog;this.welt=welt;this.t=0;this.warte=0;this.jetzt=null;this.seriell=false;this.saat=1;this.tiefe=0;this.f=false;
      this.g=Object.create(null);this.env=this.g;
      for(const k in BOARD.konst)this.g[k]={t:k==='PI'?'float':'int',v:BOARD.konst[k],konst:true,eigen:true};
      this.gen=this.haupt();
    }
    *haupt(){
      for(const s of this.prog.global)yield* this.mach(s);
      yield* this.rufFunk(this.prog.funk.setup,[]);
      this.runden=0;
      for(;;){yield* this.rufFunk(this.prog.funk.loop,[]);this.runden++;this.t+=10;if(this.runden%50===0||this.leer)yield null;this.leer=true}
    }
    *rufFunk(f,werte){
      if(++this.tiefe>60)throw new Fehler(`${f.n} ruft sich selbst immer wieder auf.`,f.z);
      const alt=this.env;this.env=Object.create(this.g);
      f.par.forEach((q,i)=>this.env[q.n]={t:q.t,v:fassen(werte[i],q.t)});
      const r=yield* this.block(f.b);
      this.env=alt;this.tiefe--;
      const v=r&&r.wert!==undefined?r.wert:0;this.f=f.t==='float';
      return f.t==='void'?0:fassen(v,f.t);
    }
    *block(b){
      const alt=this.env;this.env=Object.create(alt);
      for(const s of b.l){const r=yield* this.mach(s);if(r){this.env=alt;return r}}
      this.env=alt;
    }
    /* Vor jeder Anweisung wird angehalten (yield): So kann man Zeile für Zeile gehen */
    *mach(s){
      if(s.k==='block')return yield* this.block(s);
      if(s.k==='nichts')return;
      if(s.k==='fuer'){
        const alt=this.env;this.env=Object.create(alt);let r;
        if(s.s)yield* this.mach(s.s);
        for(let erste=true;;erste=false){
          if(!erste||!s.s){this.halt(s);yield s}
          if(s.b&&!(yield* this.w(s.b)))break;
          r=yield* this.mach(s.a);
          if(r===RAUS){r=null;break}if(r&&r!==WEITER)break;r=null;
          for(const d of s.d)yield* this.w(d);
        }
        this.env=alt;return r||undefined}
      if(s.k==='tue'){let r;do{r=yield* this.mach(s.a);if(r===RAUS)return;if(r&&r!==WEITER)return r;this.halt(s);yield s}while(yield* this.w(s.b));return}
      this.halt(s);yield s;
      switch(s.k){
        case 'mach':yield* this.w(s.x);return;
        case 'neu':
          for(const d of s.v){
            if(s.fest){s.merk??={};if(s.merk[d.n]){this.env[d.n]=s.merk[d.n];continue}}
            let zelle;
            if(d.lang!==null){
              const st=[];for(const x of d.start||[])st.push(fassen(yield* this.w(x),s.t));
              const n=d.lang===-1?st.length:yield* this.w(d.lang);
              if(n>1000||n<1)throw new Fehler('Eine Liste darf hier 1 bis 1000 Werte haben.',s.z);
              zelle={t:s.t,l:Array.from({length:n},(_,i)=>st[i]??(s.t==='String'?'':0)),konst:s.konst};
            }else zelle={t:s.t,v:d.start&&s.t!=='WebServer'?fassen(yield* this.w(d.start),s.t):s.t==='String'?'':s.t==='Servo'?null:0,konst:s.konst};
            if(s.t==='WebServer'){zelle.v=null;zelle.wege={}}
            this.env[d.n]=zelle;if(s.fest)s.merk[d.n]=zelle;
          }return;
        case 'wenn':{const b=yield* this.w(s.b);return b?yield* this.mach(s.a):s.c?yield* this.mach(s.c):undefined}
        case 'solange':
          while(yield* this.w(s.b)){const r=yield* this.mach(s.a);if(r===RAUS)return;if(r&&r!==WEITER)return r;this.halt(s);yield s}return;
        case 'wahl':{
          const v=yield* this.w(s.b);let an=-1;
          for(let i=0;i<s.f.length&&an<0;i++)if(s.f[i].x&&(yield* this.w(s.f[i].x))===v)an=i;
          if(an<0)an=s.f.findIndex(f=>!f.x);if(an<0)return;
          for(;an<s.f.length;an++)for(const x of s.f[an].l){const r=yield* this.mach(x);if(r===RAUS)return;if(r)return r}
          return}
        case 'raus':return RAUS;
        case 'naechste':return WEITER;
        case 'zurueck':return {wert:s.x?yield* this.w(s.x):0};
      }
    }
    halt(s){this.jetzt=s;this.t+=20;this.leer=false}
    zelle(x){const c=this.env[x.n];if(!c)throw new Fehler(`„${x.n}“ gibt es hier nicht.`,x.z);return c}
    setz(x,c,i,v){if(c.t==='Servo')throw new Fehler(`Einen Servo drehst du so: ${x.n}.write(90);`,x.z);if(c.wege)throw new Fehler(`${x.n} ist ein Server und keine Zahl.`,x.z);if(c.konst)throw new Fehler(`${x.n} ist fest (const) und lässt sich nicht ändern.`,x.z);v=fassen(v,c.t);if(i===null)c.v=v;else c.l[i]=v;this.f=c.t==='float';return v}
    *platz(x){                                          // Variable oder Fach einer Liste → [zelle, nummer]
      const c=this.zelle(x);
      if(x.k==='var'){if(c.l)throw new Fehler(`${x.n} ist eine Liste. Welches Fach meinst du? Zum Beispiel ${x.n}[0].`,x.z);return [c,null]}
      if(!c.l)throw new Fehler(`${x.n} ist keine Liste.`,x.z);
      const i=yield* this.w(x.i);
      if(i<0||i>=c.l.length)throw new Fehler(`${x.n} hat ${c.l.length} Fächer (0 bis ${c.l.length-1}). Fach ${i} gibt es nicht.`,x.z);
      return [c,i];
    }
    /* Wert einer Rechnung. this.f sagt danach, ob es eine Kommazahl ist (7/2 ist 3, aber 7/2.0 ist 3.5) */
    *w(x){
      switch(x.k){
        case 'zahl':this.f=!!x.f;return x.v;
        case 'text':this.f=false;return x.v;
        case 'funk':this.f=false;return {funk:x.n};
        case 'var':{const c=this.zelle(x);if(c.l){this.f=false;return c.l[0]}this.f=c.t==='float';return c.v}
        case 'fach':{const [c,i]=yield* this.platz(x);this.f=c.t==='float';return c.l[i]}
        case 'um':{const v=fassen(yield* this.w(x.x),x.t);this.f=x.t==='float';return v}
        case 'ein':{const v=yield* this.w(x.x);if(x.o==='!'){this.f=false;return +!v}return x.o==='-'?-v:x.o==='~'?~v:v}
        case 'vorher':case 'nachher':{const [c,i]=yield* this.platz(x.x),alt=i===null?c.v:c.l[i],neu=this.setz(x.x,c,i,alt+(x.o==='++'?1:-1));return x.k==='vorher'?neu:alt}
        case 'setz':{
          const v=yield* this.w(x.w),vf=this.f,[c,i]=yield* this.platz(x.x);
          return this.setz(x.x,c,i,x.o?this.rechne(x.o,i===null?c.v:c.l[i],c.t==='float',v,vf,x.z):v)}
        case 'frage':return (yield* this.w(x.b))?yield* this.w(x.a):yield* this.w(x.c);
        case 'zwei':{
          const l=yield* this.w(x.l),lf=this.f;
          if(x.o==='&&'){const r=l?+!!(yield* this.w(x.r)):0;this.f=false;return r}
          if(x.o==='||'){const r=l?1:+!!(yield* this.w(x.r));this.f=false;return r}
          const r=yield* this.w(x.r);return this.rechne(x.o,l,lf,r,this.f,x.z)}
        case 'ruf':{
          const a=[];for(const y of x.a){a.push(yield* this.w(y));a.f=this.f}
          const eigen=this.prog.funk[x.n];
          if(eigen)return yield* this.rufFunk(eigen,a);
          if(x.n==='WebServer.handleClient'){                // Ist eine Anfrage vom Handy da? Dann läuft der Befehl, der zu dieser Adresse gehört
            const c=this.zelle({n:x.obj,z:x.z}),q=c.an?this.welt.frage?.():null;this.f=false;if(!q)return 0;const f=c.wege[q.pfad];this.gast=q;
            if(f)yield* this.rufFunk(this.prog.funk[f],[]);else this.welt.antwort(q,404,'text/plain','Not found: '+q.pfad);this.gast=null;return 0}
          const v=this.befehl(x,a);
          while(this.warte>0)yield {k:'warte'};
          return v}
      }
    }
    rechne(o,l,lf,r,rf,z){
      const f=lf||rf;this.f=f;
      if(typeof l==='string'||typeof r==='string'){this.f=false;if(o==='+')return zahlText(l,lf)+zahlText(r,rf);if(o==='==')return +(l===r);if(o==='!=')return +(l!==r);throw new Fehler('Mit Text kann man so nicht rechnen.',z)}
      switch(o){
        case '+':return l+r;case '-':return l-r;case '*':return l*r;
        case '/':if(!r)throw new Fehler('Durch 0 kann man nicht teilen.',z);return f?l/r:Math.trunc(l/r);
        case '%':if(!r)throw new Fehler('Durch 0 kann man nicht teilen.',z);return l%r;
        case '&':return l&r;case '|':return l|r;case '^':return l^r;case '<<':return l<<r;case '>>':return l>>r;
      }
      this.f=false;
      return +(o==='=='?l===r:o==='!='?l!==r:o==='<'?l<r:o==='>'?l>r:o==='<='?l<=r:l>=r);
    }
    pin(n,z,analog){n=Math.trunc(n);if(BOARD.id==='esp'){if(!BOARD.pins.has(n))throw new Fehler(n>5&&n<12?`Pin ${n} gehört beim ESP32 dem Speicher und ist nicht herausgeführt.`:`Pin ${n} gibt es auf dem Board nicht.`,z);return n}if(analog&&n>=0&&n<6)n+=14;if(!(n>=0&&n<20))throw new Fehler(`Pin ${n} gibt es auf dem Board nicht.`,z);return n}
    befehl(x,a){
      const W=this.welt,z=x.z;let r=0,f=false;
      switch(x.n){
        case 'pinMode':W.modus(this.pin(a[0],z),a[1]);break;
        case 'digitalWrite':W.schreib(this.pin(a[0],z),+!!a[1]);break;
        case 'digitalRead':r=W.lies(this.pin(a[0],z));break;
        case 'analogRead':this.t+=100;r=W.analog(this.pin(a[0],z,true));break;
        case 'analogWrite':W.pwm(this.pin(a[0],z),Math.trunc(a[1])&255);break;
        case 'delay':this.warte=Math.max(0,a[0])*1000;break;
        case 'delayMicroseconds':this.warte=Math.max(0,a[0]);break;
        case 'millis':r=Math.floor(this.t/1000);break;
        case 'micros':r=Math.floor(this.t);break;
        case 'tone':W.ton(this.pin(a[0],z),a[1],a[2]);break;
        case 'noTone':W.ton(this.pin(a[0],z),0);break;
        case 'pulseIn':r=W.puls(this.pin(a[0],z),a[1]);this.warte=r||(a[2]??1e6);break;
        case 'map':{const [v,a1,b1,a2,b2]=a.map(Math.trunc);if(a1===b1)throw new Fehler('map braucht zwei verschiedene Werte für den Anfangsbereich.',z);r=Math.trunc((v-a1)*(b2-a2)/(b1-a1))+a2;break}
        case 'constrain':r=Math.min(a[2],Math.max(a[1],a[0]));f=a.f;break;
        case 'min':case 'max':r=Math[x.n](...a);f=!Number.isInteger(r);break;
        case 'abs':r=Math.abs(a[0]);f=a.f;break;
        case 'random':{const [u,o]=a.length>1?a:[0,a[0]];this.saat=(this.saat*48271)%2147483647;r=o>u?Math.trunc(u)+this.saat%Math.trunc(o-u):u;break}
        case 'randomSeed':this.saat=(Math.abs(Math.trunc(a[0]))%2147483646)+1;break;
        case 'round':case 'floor':case 'ceil':r=Math[x.n](a[0]);break;
        case 'sqrt':case 'sin':case 'cos':case 'log':case 'exp':r=Math[x.n](a[0]);f=true;break;
        case 'pow':r=a[0]**a[1];f=true;break;
        case 'sq':r=a[0]*a[0];f=a.f;break;
        case 'Serial.begin':this.seriell=true;break;
        case 'WiFi.begin':W.funk(String(a[0]),String(a[1]));break;
        case 'WiFi.status':r=W.verbunden()?3:6;break;
        case 'WiFi.localIP':r=W.verbunden()?WLAN.ip:'0.0.0.0';break;
        case 'WebServer.on':{const c=this.zelle({n:x.obj,z}),g=a[1]&&a[1].funk;if(!g)throw new Fehler('Als Zweites kommt der Name von einem eigenen Befehl, ohne Klammer und ohne Anführungszeichen.',z);if(typeof a[0]!=='string'||a[0][0]!=='/')throw new Fehler('Die Adresse ist ein Text und beginnt mit einem Schrägstrich, zum Beispiel "/".',z);c.wege[a[0]]=g;break}
        case 'WebServer.begin':this.zelle({n:x.obj,z}).an=true;break;
        case 'WebServer.send':if(this.gast)W.antwort(this.gast,a[0],String(a[1]),zahlText(a[2],!Number.isInteger(a[2])));break;
        case 'Servo.attach':{const c=this.zelle({n:x.obj,z});c.pin=this.pin(a[0],z);W.servo(c.pin,c.v??=90);break}
        case 'Servo.write':{const c=this.zelle({n:x.obj,z});c.v=Math.max(0,Math.min(180,Math.trunc(a[0])));W.servo(c.pin,c.v);break}
        case 'Servo.read':r=this.zelle({n:x.obj,z}).v??90;break;
        case 'Servo.detach':{const c=this.zelle({n:x.obj,z});if(c.pin!=null)W.servo(c.pin,null);c.pin=null;break}
        case 'Serial.print':case 'Serial.println':{
          if(!this.seriell)break;
          const kom=a.length&&a.f&&typeof a[0]==='number',v=a.length?a[0]:'';
          const t=a.length>1&&typeof v==='number'?(kom||x.a[0].f?v.toFixed(a[1]):Number.isInteger(v)&&[2,8,16].includes(a[1])?(v>>>0).toString(a[1]).toUpperCase():v.toFixed(Number.isInteger(v)?0:a[1])):zahlText(v,kom);
          W.text(t+(x.n==='Serial.println'?'\n':''));break}
      }
      this.f=f;return r;
    }
    /* Einen Schritt weiter. Rückgabe: true = steht jetzt vor einer Zeile */
    weiter(){
      if(this.warte>0){this.t+=this.warte;this.warte=0}
      const r=this.gen.next();if(r.done){this.fertig=true;return true}
      return !!r.value&&r.value.k!=='warte';
    }
    zeile(){for(let i=0;i<400;i++)if(this.weiter())return true;return false}   // Begrenzung: ein leeres loop() hat keine Zeile
    bis(t,hoechstens=20000){
      let n=0;
      while(this.t<t&&n++<hoechstens){
        if(this.warte>0){const r=Math.min(this.warte,t-this.t);this.t+=r;this.warte-=r;if(this.warte>0)return n;this.warte=0}
        this.gen.next();
      }
      return n;
    }
    /* Alle Variablen, die gerade sichtbar sind (für die Anzeige) */
    werte(){
      const r=[],da=new Set();
      for(let e=this.env;e;e=Object.getPrototypeOf(e))for(const n of Object.keys(e)){const c=e[n];if(c.eigen||c.t in OBJEKTE||da.has(n))continue;da.add(n);r.push({n,w:c.l?'{ '+c.l.join(', ')+' }':c.t==='bool'?(c.v?'true':'false'):zahlText(c.v,c.t==='float'),fest:!!c.konst})}
      return r;
    }
    /* Vorschau ohne Nebenwirkung: Wert einer einfachen Rechnung, sonst null */
    blick(x){
      if(!x)return null;
      if(x.k==='zahl'||x.k==='text')return x.v;
      if(x.k==='var'){const c=this.env[x.n];return c&&!c.l?c.v:null}
      if(x.k==='fach'){const c=this.env[x.n],i=this.blick(x.i);return c&&c.l&&i!==null?c.l[i]??null:null}
      if(x.k==='ein'){const v=this.blick(x.x);return v===null?null:x.o==='-'?-v:x.o==='!'?+!v:v}
      if(x.k==='zwei'){const l=this.blick(x.l),r=this.blick(x.r);if(l===null||r===null)return null;try{const f=this.f,v=x.o==='&&'?+(l&&r?1:0):x.o==='||'?+(l||r?1:0):this.rechne(x.o,l,!Number.isInteger(l),r,!Number.isInteger(r),x.z);this.f=f;return v}catch(e){return null}}
      return null;
    }
  }

  /* ---------- 4. Zeilen in einfachen Worten ---------- */
  const zeit=ms=>ms>=1000?String(ms/1000).replace('.',',')+(ms===1000?' Sekunde':' Sekunden'):ms+' Millisekunden';
  const pinName=n=>n===null?'der Pin':'Pin '+BOARD.name(n);
  function quelle(prog,x){return prog.code.split('\n')[x.z-1]?.trim()||''}
  function erklaere(lauf){
    const s=lauf.jetzt;if(!s)return '';
    const b=x=>lauf.blick(x);
    if(s.k==='neu'&&s.t==='WebServer')return `Ein Server mit dem Namen ${s.v[0].n} wird angelegt.`;
    if(s.k==='neu'&&s.t==='Servo')return `Der Servo bekommt den Namen ${s.v[0].n}.`;
    if(s.k==='neu')return s.v[0].lang!==null?`Die Liste ${s.v[0].n} wird angelegt.`:`Die Variable ${s.v[0].n} wird angelegt. Sie merkt sich einen Wert.`;
    if(s.k==='wenn'){const v=b(s.b);return 'Stimmt die Bedingung in der Klammer?'+(v===null?(s.c?' Sonst geht es bei else weiter.':' Nur dann läuft der Teil darunter.'):v?' Ja, also läuft der Teil darunter.':s.c?' Nein, also geht es bei else weiter.':' Nein, der Teil darunter wird übersprungen.')}
    if(s.k==='fuer'){const v=b(s.b);return v===0?'Die Bedingung stimmt nicht mehr, die Schleife ist fertig.':'Die Schleife macht noch eine Runde.'}
    if(s.k==='solange'||s.k==='tue')return 'Solange die Bedingung stimmt, wird der Teil wiederholt.';
    if(s.k==='zurueck')return 'Das Ergebnis geht zurück an die Stelle, die gefragt hat.';
    if(s.k==='raus')return 'Hier geht es raus aus der Schleife.';
    if(s.k==='wahl')return 'Je nach Wert geht es bei einem anderen case weiter.';
    if(s.k==='mach'){
      let x=s.x;
      if(x.k==='setz'){
        const n=x.x.n+(x.x.k==='fach'?'[…]':''),v=b(x.w);
        if(x.w.k==='ruf'){const p=b(x.w.a[0]);
          if(x.w.n==='digitalRead')return `${pinName(p)} wird gefragt: an oder aus? Die Antwort kommt in ${n}.`;
          if(x.w.n==='analogRead')return `Die Spannung an ${pinName(p!==null&&p<6&&BOARD.id==='uno'?p+14:p)} wird gemessen (0 bis ${BOARD.adc}) und in ${n} gemerkt.`;
          if(x.w.n==='map')return `Der Wert wird in einen anderen Bereich umgerechnet und in ${n} gemerkt.`;
          if(x.w.n==='pulseIn')return 'Gemessen wird, wie lange das Echo unterwegs war.'}
        return v===null||x.o?`${n} bekommt einen neuen Wert.`:`${n} bekommt den Wert ${typeof v==='string'?`„${v}“`:String(v).replace('.',',')}.`}
      if(x.k==='nachher'||x.k==='vorher')return `${x.x.n} wird um 1 ${x.o==='++'?'größer':'kleiner'}.`;
      if(x.k==='ruf'){
        const p=b(x.a[0]),v=b(x.a[1]);
        switch(x.n){
          case 'pinMode':return v===1?`${pinName(p)} wird ein Ausgang: Er kann Strom liefern.`:v===2?`${pinName(p)} wird ein Eingang. Ohne Tastendruck steht er auf HIGH.`:`${pinName(p)} wird ein Eingang: Er hört zu.`;
          case 'digitalWrite':return v===null?`${pinName(p)} wird geschaltet.`:v?`${pinName(p)} geht an und liefert ${String(BOARD.volt).replace('.',',')} Volt.`:`${pinName(p)} geht aus.`;
          case 'analogWrite':return v===null?`${pinName(p)} wird gedimmt.`:`${pinName(p)} läuft mit ${Math.round(v/2.55)} % Leistung.`;
          case 'delay':return p===null?'Das Board wartet.':`Das Board wartet ${zeit(p)}.`;
          case 'delayMicroseconds':return 'Eine winzige Pause.';
          case 'tone':return v===null?`${pinName(p)} spielt einen Ton.`:`${pinName(p)} spielt einen Ton mit ${v} Hertz.`;
          case 'noTone':return 'Der Ton hört auf.';
          case 'Servo.attach':return `${x.obj} hängt ab jetzt an ${pinName(p).replace('der Pin','seinem Pin')}.`;
          case 'Servo.write':return p===null?`${x.obj} dreht sich auf einen neuen Winkel.`:`${x.obj} dreht sich auf ${p} Grad.`;
          case 'WiFi.begin':return `Das Board meldet sich im WLAN ${p===null?'':`„${p}“ `}an. Das dauert ein paar Sekunden.`;
          case 'WebServer.on':return `Ruft jemand die Adresse „${p}“ auf, läuft der Befehl ${x.a[1].n}.`;
          case 'WebServer.begin':return 'Der Server ist jetzt offen und wartet auf Besuch.';
          case 'WebServer.handleClient':return 'Hat gerade jemand eine Seite aufgerufen? Wenn ja, wird geantwortet.';
          case 'WebServer.send':return 'Die Antwort geht zurück an das Handy.';
          case 'Serial.begin':return 'Das Board öffnet die Verbindung zum Computer.';
          case 'Serial.print':case 'Serial.println':return x.a[0]?.k==='text'?'Das Board schreibt diesen Text in den Monitor.':'Das Board schreibt den Wert in den Monitor.';
        }
        return `Weiter bei ${x.sag||x.n}().`}
    }
    return '';
  }
  return {lesen,Lauf,erklaere,Fehler,BEFEHLE,TYPEN,WORTE,quelle};
})();
