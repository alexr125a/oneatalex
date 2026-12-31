"""Kartendesign „Traditionell“: erzeugt alle 52 Karten, den Joker und die Rückseite.

So geht es:   python3 karten.py <ausgabeordner> [Karte Karte …]
  - 2 bis 10 entstehen fertig als kleine SVG-Dateien.
  - Bube bis Ass, Joker (J) und Rückseite (back) sind sehr fein gezeichnet. Sie landen in der Datei
    „png.html“: im Browser öffnen, auf „Alle speichern“ tippen, dann kommen die Bilder als PNG
    (320 x 454, höchstens 256 Farben, durchsichtiger Grund) heraus.
Kartennamen wie in der App: H Herz, S Pik, D Karo, C Kreuz, 11 Bube, 12 Dame, 13 König, 14 Ass.

Die Dateien:  stift.py    Zeichen-Werkzeug (Tusche, Falten, Haare, Borten, Farben)
              gesicht.py  Gesichter von vorn, halb und ganz von der Seite
              teile.py    Hände, Kronen, Gegenstände, Pelz, Federn
              figuren.py  die zwölf Figuren und der Joker (immer nur die obere Hälfte)
              zeichen.py  eigene Ziffern, Buchstaben und Farbzeichen
Alles sind eigene Zeichnungen. Papier und runde Ecken macht das CSS der App."""
import sys,os,json,math
from teile import *
import figuren, zeichen as z
KOPF='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 142">'
R='M7 3H93A4 4 0 0 1 97 7V135A4 4 0 0 1 93 139H7A4 4 0 0 1 3 135V7A4 4 0 0 1 7 3Z'
BU={11:'B',12:'D',13:'K',14:'A'}
def ecke(fa,w):
    t=BU.get(w,str(w)); return z.text(t,15,7.4,18.4,z.FARBE[fa],17.4,.98 if len(t)==1 else .82,gap=9)+z.pip(fa,15,34.9,13.6)
def beide(s): return '<g id="e">'+s+'</g><use href="#e" transform="rotate(180 50 71)"/>'
def figur(fa,w,fn):
    reset(); s=fn(); d=''.join(DEFS)
    o=KOPF+'<defs>'+d+'<clipPath id="ra"><path d="%s"/></clipPath><clipPath id="ob"><path d="M0 0H1000V710.500H0Z"/></clipPath></defs>'%R
    o+='<g clip-path="url(#ra)"><g id="h"><g transform="scale(.1)" clip-path="url(#ob)">'+s+'</g></g><use href="#h" transform="rotate(180 50 71)"/></g>'
    o+='<path d="%s" fill="none" stroke="#1a1012" stroke-width=".45"/>'%R
    if fa: o+=beide(ecke(fa,w))
    else: o+=beide('<g stroke-width="5" stroke-linejoin="round">'+''.join(z.text(b,14.2,7+i*12.3,11,c,15).replace('<g ','<g stroke="%s" '%c) for i,b in enumerate('JOKER') for c in[('#d9141c','#121014')[i%2]])+'</g>')
    return o+'</svg>'
L,M_,RR=35.5,50,64.5
LAGE={2:[(M_,26),(M_,116)],3:[(M_,26),(M_,71),(M_,116)],4:[(L,26),(RR,26),(L,116),(RR,116)],5:[(L,26),(RR,26),(M_,71),(L,116),(RR,116)],
6:[(L,26),(RR,26),(L,71),(RR,71),(L,116),(RR,116)],7:[(L,26),(RR,26),(M_,48.5),(L,71),(RR,71),(L,116),(RR,116)],
8:[(L,26),(RR,26),(M_,48.5),(L,71),(RR,71),(M_,93.5),(L,116),(RR,116)],9:[(L,26),(RR,26),(L,56),(RR,56),(M_,71),(L,86),(RR,86),(L,116),(RR,116)],
10:[(L,26),(RR,26),(M_,41),(L,56),(RR,56),(L,86),(RR,86),(M_,101),(L,116),(RR,116)]}
def zahl(fa,w):
    s=KOPF+''.join(z.pip(fa,x,y,17,y>71.1) for x,y in LAGE[w])+beide(ecke(fa,w))+'</svg>'
    d='d="%s"'%z.PIP[fa]; a='<path id="p" %s/>'%d   # Farbzeichen nur einmal ablegen
    return s.replace(KOPF,KOPF+'<defs>'+a+'</defs>',1).replace(a,'@@').replace('<path transform','<use href="#p" transform').replace(' '+d,'').replace('@@',a)
# ---- Asse
def schnecke(x,y,r,dreh=1,start=0,col=GOLD[1],w=9,n=1.6):
    """Schnörkel, rollt sich nach innen ein"""
    q=[(x+r*(1-t/22*.82)*math.cos(start+dreh*t/22*n*2*math.pi),y+r*(1-t/22*.82)*math.sin(start+dreh*t/22*n*2*math.pi)) for t in [v/2 for v in range(45)]]
    return ink(q,w,col,a=.35,b=.6,peak=.5)+kreis(q[-1][0],q[-1][1],w*.75,col,w=0)
def ranken(paare,col=GOLD[0]):
    return ''.join(schnecke(500+s*dx,y,r,s*d,(math.pi if s>0 else 0)+s*st,col) for dx,y,r,d,st in paare for s in(-1,1))
def ass(fa):
    reset(); P_=z.PIP[fa]; c=z.FARBE[fa]; k=25.2 if fa!='D' else 26.5; t='translate(500 %d) scale(%s) translate(-12 -12)'%(716 if fa=='H' else 706,k)
    rot=fa in'HD'; hell='#ffd9cf' if rot else '#ffffff'; dkl='#a50d14' if rot else '#2c2934'
    p=lambda st,sw,fi='none',x='':'<path transform="%s" d="%s" fill="%s" stroke="%s" stroke-width="%s" stroke-linejoin="round"%s/>'%(t,P_,fi,st,sw,x)
    o=p(INK,1.25)+p(GOLD[1],.86)+p(INK,.34,c)
    DEFS.append('<clipPath id="pp"><path transform="%s" d="%s"/></clipPath>'%(t,P_))
    i=p(GOLD[0],1.75)+p(c,1.35)+p(dkl,.9)+p(c,.7)
    if fa=='H':
        i+=g(krone(92,WEISS,BLAU,None,1.0),500,640)+ranken([(120,760,52,1,.4),(178,600,44,-1,2.4),(60,846,34,-1,.2)],hell)+g(lilie(0,0,2.6,0,GOLD[1],GOLD[2]),500,772)
    if fa=='S':
        i+=g(lilie(0,0,5.2,0,GOLD[1],GOLD[2]),500,700)+ranken([(130,742,54,1,.4),(196,790,34,-1,.2),(74,590,38,-1,2.6)],hell)+stein(500,820,17,ROT,0,'r')+perle(500,556,13)
    if fa=='D':
        for j,r in enumerate((190,150)): i+='<path d="M500 %d L%d 706 L500 %d L%d 706Z" fill="%s" stroke="%s" stroke-width="7"/>'%(706-r*1.22,500+r*.86,706+r*1.22,500-r*.86,(dkl,c)[j],GOLD[0])
        i+=''.join(g(form('0,-14! -17,-56 0,-104 17,-56','#fff4ea' if a%2 else GOLD[1],fl('0,-110! 0,0! 30,-50!',GOLD[2] if a%2==0 else '#e7c8bb'),4),500,706,a*45,1 if a%2==0 else .8) for a in(1,3,5,7,0,2,4,6))+stein(500,706,24,ROT,0,'r')
        i+=perle(500,452,11)+perle(500,960,11)
    if fa=='C':
        for x,y in((500,559),(362,752),(638,752)): i+=''.join(g(form('0,-8! -17,-30 0,-60 17,-30',GOLD[1] if a%2 else '#ffffff',fl('0,-70! 0,0! 30,-30!',GOLD[2] if a%2 else '#c9cede'),3.6),x,y,a*45) for a in range(8))+kreis(x,y,15,ROT[1],INK,3.6)+kreis(x-4,y-5,4.5,'#fff',w=0)
        i+=g(lilie(0,0,2.5),500,714)+ink('500,800 500,880 500,950',9,GOLD[0])
    o+='<g clip-path="url(#pp)">'+i+'</g>'
    return KOPF+'<defs>'+''.join(DEFS)+'</defs><g transform="scale(.1)">'+o+'</g>'+beide(ecke(fa,14))+'</svg>'
# ---- Rückseite: Rautengitter in Dunkelblau, punktsymmetrisch
def rueck():
    reset(); N='#13265c'; M='#24428c'; H='#a9c0ec'; W='#f7f4ea'; G=GOLD
    o='<rect width="1000" height="1420" fill="#fffefb"/><rect x="42" y="42" width="916" height="1336" rx="44" fill="%s"/>'%N
    DEFS.append('<clipPath id="fe"><rect x="112" y="112" width="776" height="1196" rx="22"/></clipPath>')
    b,h=48.5,49.8; r=''
    for i in range(-9,10):
        for j in range(-13,14):
            if (i+j)%2: continue
            x,y=500+i*b,710+j*h
            r+='<path d="M%s %sL%s %sL%s %sL%s %sZ" fill="%s" stroke="%s" stroke-width="5"/>'%(f(x),f(y-h),f(x+b),f(y),f(x),f(y+h),f(x-b),f(y),(M,N)[i%2],H)
            r+=''.join('<ellipse cx="%s" cy="%s" rx="6.500" ry="11" fill="%s" transform="rotate(%d %s %s)"/>'%(f(x),f(y-13),W if i%2 else H,a,f(x),f(y)) for a in(0,90,180,270))+kreis(x,y,5,G[1],w=0)
    o+='<g clip-path="url(#fe)">'+r+'</g>'
    o+='<rect x="112" y="112" width="776" height="1196" rx="22" fill="none" stroke="%s" stroke-width="16"/><rect x="112" y="112" width="776" height="1196" rx="22" fill="none" stroke="%s" stroke-width="7"/><rect x="60" y="60" width="880" height="1300" rx="32" fill="none" stroke="%s" stroke-width="7"/>'%(N,G[1],W)
    # Perlenband im Rahmen
    def reihe(x1,y1,x2,y2,n): return ''.join((kreis(x1+(x2-x1)*k/n,y1+(y2-y1)*k/n,8,W,w=0) if k%2 else '<path d="M0 -13L13 0L0 13L-13 0Z" transform="translate(%s %s)" fill="%s"/>'%(f(x1+(x2-x1)*k/n),f(y1+(y2-y1)*k/n),G[1])) for k in range(n+1))
    o+=reihe(86,86,914,86,24)+reihe(86,1334,914,1334,24)+reihe(86,120,86,1300,34)+reihe(914,120,914,1300,34)
    # Eckfächer
    ek=form('112,112! 330,112! 300,240 240,300 112,330!',N,'',0)
    for k in range(5): a=math.radians(9+k*18); ek+=g(form('0,-40! -22,-110 0,-186 22,-110',W if k%2==0 else G[1],fl('0,-190! 0,-30! 40,-100!',H if k%2==0 else G[2]),4,N),112,112,math.degrees(a)+90)
    ek+=ln('330,112 312,232 232,312 112,330',N,20)+ln('330,112 312,232 232,312 112,330',G[1],9)+''.join(kreis(112+238*math.cos(math.radians(a)),112+238*math.sin(math.radians(a)),8,W,N,3) for a in(8,26.5,45,63.5,82))
    ek=clip('112,112! 420,112! 420,420! 112,420!',ek)
    for t in('','translate(1000 0) scale(-1 1)','translate(0 1420) scale(1 -1)','rotate(180 500 710)'): o+='<g transform="%s">%s</g>'%(t,ek)
    # Mittelstück
    m='M500 370C580 440 640 470 700 500C730 580 760 640 790 710C760 780 730 840 700 920C640 950 580 980 500 1050C420 980 360 950 300 920C270 840 240 780 210 710C240 640 270 580 300 500C360 470 420 440 500 370Z'
    o+='<path d="%s" fill="%s" stroke="%s" stroke-width="26"/><path d="%s" fill="%s" stroke="%s" stroke-width="10"/>'%(m,N,N,m,N,G[1])
    haelfte=''
    for x,y,r_,d,s in((590,560,62,1,3.4),(410,560,62,-1,-.26),(690,640,40,-1,2.6),(310,640,40,1,.55),(560,455,32,-1,2.2),(440,455,32,1,.94)): haelfte+=schnecke(x,y,r_,d,s,W,13)
    haelfte+=g(lilie(0,0,3.6,0,W,H).replace(INK,N),500,468)
    o+=haelfte+'<g transform="rotate(180 500 710)">'+haelfte+'</g>'
    o+=kreis(500,710,126,M,G[1],9)+entlang('374,710 500,584 626,710 500,836',28,lambda x,y,a,i:kreis(x,y,8,W,N,3),True)
    for a in range(16): o+=g(form('0,-26! -15,-66 0,-108 15,-66' if a%2==0 else '0,-24! -12,-52 0,-82 12,-52',W if a%2==0 else G[1],fl('0,-120! 0,0! 40,-50!',H if a%2==0 else G[2]),4,N),500,710,a*22.5) if a%2 else ''
    for a in range(0,16,2): o+=g(form('0,-26! -15,-66 0,-108 15,-66',W,fl('0,-120! 0,0! 40,-50!',H),4,N),500,710,a*22.5)
    o+=kreis(500,710,28,G[1],N,5)+kreis(500,710,14,ROT[1],N,4)
    for s in(-1,1): o+=g(lilie(0,0,2.5,s*90,G[1],G[2]).replace(INK,N),500+s*206,710)
    return KOPF+'<defs>'+''.join(DEFS)+'</defs><g transform="scale(.1)">'+o+'</g></svg>'
NAMEN=[fa+str(w) for fa in'SHDC' for w in range(2,15)]+['J','back']
def karte(n):
    if n=='back': return rueck()
    if n=='J': return figur(None,0,figuren.FIGUREN['J'])
    fa,w=n[0],int(n[1:])
    return zahl(fa,w) if w<11 else ass(fa) if w==14 else figur(fa,w,figuren.FIGUREN[n])
SEITE='''<!doctype html><meta charset="utf-8"><title>Karten als PNG</title><button onclick="alle()">Alle speichern</button><p id="s"></p><script>
const K=%s;
async function png(name){ // zeichnen, auf 256 Farben bringen, als PNG mit Farbtabelle packen
  const B=320,H=454,u=URL.createObjectURL(new Blob([K[name].replace('<svg ','<svg width="320" height="454" preserveAspectRatio="none" ')],{type:'image/svg+xml'}));
  const i=new Image();i.src=u;await i.decode();const c=document.createElement('canvas');c.width=B;c.height=H;const x=c.getContext('2d');x.drawImage(i,0,0,B,H);URL.revokeObjectURL(u);
  const d=x.getImageData(0,0,B,H).data,N=B*H,h=new Map(),key=new Int32Array(N);
  for(let p=0;p<N;p++){const a=d[p*4+3];let k=-1;if(a>7){k=((d[p*4]>>3)<<15)|((d[p*4+1]>>3)<<10)|((d[p*4+2]>>3)<<5)|(a>>3);let e=h.get(k);if(!e)h.set(k,e=[0,0,0,0,0,0]);const f=a/255;e[0]+=d[p*4]*f;e[1]+=d[p*4+1]*f;e[2]+=d[p*4+2]*f;e[3]+=a;e[4]++}key[p]=k}
  const L=[...h.entries()].map(([k,e])=>[e[0]/e[4],e[1]/e[4],e[2]/e[4],e[3]/e[4],e[4],k]);
  let K2=[L];const Z=Math.min(%d,L.length);
  const wert=b=>{let m=[0,0,0,0],s=0;for(const e of b){for(let j=0;j<4;j++)m[j]+=e[j]*e[4];s+=e[4]}let v=[0,0,0,0];for(const e of b)for(let j=0;j<4;j++)v[j]+=(e[j]-m[j]/s)**2*e[4];const j=v.indexOf(Math.max(...v));return{v:v[j],j,m:m[j]/s}};
  let W=K2.map(wert);while(K2.length<Z){let b=-1,g=0;W.forEach((w,j)=>{if(K2[j].length>1&&w.v**.72>g){g=w.v**.72;b=j}});if(b<0)break;const{j,m}=W[b],p=K2[b].filter(e=>e[j]<=m),q=K2[b].filter(e=>e[j]>m);if(!p.length||!q.length){W[b].v=0;continue}K2[b]=p;W[b]=wert(p);K2.push(q);W.push(wert(q))}
  let C=K2.map(b=>{let m=[0,0,0,0],s=0;for(const e of b){for(let j=0;j<4;j++)m[j]+=e[j]*e[4];s+=e[4]}return m.map(v=>v/s)});const zu=new Map();
  for(let r=0;r<10;r++){const m=C.map(()=>[0,0,0,0,0]);for(const e of L){let b=0,g=1e9;for(let j=0;j<C.length;j++){const q=C[j],t=(e[0]-q[0])**2+(e[1]-q[1])**2+(e[2]-q[2])**2+(e[3]-q[3])**2;if(t<g){g=t;b=j}}zu.set(e[5],b+1);const f=Math.sqrt(e[4]),t=m[b];for(let j=0;j<4;j++)t[j]+=e[j]*f;t[4]+=f}if(r<9)C=C.map((q,j)=>m[j][4]?m[j].slice(0,4).map(v=>v/m[j][4]):q)}
  const pal=[[0,0,0,0],...C.map(q=>{const a=Math.min(255,Math.round(q[3])),f=255/q[3];return[...q.slice(0,3).map(v=>Math.max(0,Math.min(255,Math.round(v*f)))),a>248?255:a]})];
  const roh=new Uint8Array((B+1)*H);for(let y=0;y<H;y++)for(let v=0;v<B;v++){const k=key[y*B+v];roh[y*(B+1)+1+v]=k<0?0:zu.get(k)}
  const pack=new Uint8Array(await new Response(new Blob([roh]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
  const T=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;T[n]=c>>>0}
  const teil=(n,dat)=>{const o=new Uint8Array(12+dat.length),v=new DataView(o.buffer);v.setUint32(0,dat.length);for(let j=0;j<4;j++)o[4+j]=n.charCodeAt(j);o.set(dat,8);let c=0xffffffff;for(let j=4;j<8+dat.length;j++)c=T[(c^o[j])&255]^(c>>>8);v.setUint32(8+dat.length,(c^0xffffffff)>>>0);return o};
  const kopf=new Uint8Array(13),v=new DataView(kopf.buffer);v.setUint32(0,B);v.setUint32(4,H);kopf[8]=8;kopf[9]=3;
  return new Blob([new Uint8Array([137,80,78,71,13,10,26,10]),teil('IHDR',kopf),teil('PLTE',new Uint8Array(pal.flatMap(q=>q.slice(0,3)))),teil('tRNS',new Uint8Array(pal.map(q=>q[3]))),teil('IDAT',pack),teil('IEND',new Uint8Array(0))],{type:'image/png'})}
async function text(name){const b=new Uint8Array(await(await png(name)).arrayBuffer());let s='';for(const c of b)s+=String.fromCharCode(c);return btoa(s)}
async function alle(){for(const n in K){document.getElementById('s').textContent=n;const a=document.createElement('a');a.href=URL.createObjectURL(await png(n));a.download=n+'.png';a.click();await new Promise(r=>setTimeout(r,300))}}
</script>'''
if __name__=='__main__':
    if len(sys.argv)<2: sys.exit(__doc__)
    ziel=sys.argv[1]; os.makedirs(ziel,exist_ok=True); bilder={}
    for n in sys.argv[2:] or NAMEN:
        s=karte(n)
        if n[1:].isdigit() and int(n[1:])<11: open(os.path.join(ziel,n+'.svg'),'w').write(s)
        else: bilder[n]=s
    if bilder: open(os.path.join(ziel,'png.html'),'w').write(SEITE%(json.dumps(bilder).replace('</','<\\/'),255))
    print(len(bilder),'Bilder in png.html,',len(sys.argv[2:] or NAMEN)-len(bilder),'SVG')
