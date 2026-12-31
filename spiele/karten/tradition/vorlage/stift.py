"""Zeichen-Werkzeug: weiche Kurven, Tusche mit wechselnder Stärke, Stoff-Falten, Locken, Borten.
Koordinaten: Karte 1000 x 1420. Punkte als Text "x,y x,y! …" ("!" = Ecke)."""
import math,random
_n=[0]; DEFS=[]
def reset(): _n[0]=0; DEFS.clear()
def nid(p='c'): _n[0]+=1; return p+str(_n[0])
def f(v):
    s=('%.1f'%v)
    return s[:-2] if s.endswith('.0') else s
def P(s):
    if not isinstance(s,str): return [tuple(p)+((0,) if len(p)==2 else ()) for p in s]
    o=[]
    for t in s.split():
        c=t.endswith('!'); x,y=t.rstrip('!').split(','); o.append((float(x),float(y),1 if c else 0))
    return o
def _h(p,closed):
    """Griffe (Bezier) je Abschnitt"""
    n=len(p); seg=[]; T=[]
    for i in range(n):
        a=p[i-1] if (i>0 or closed) else None; b=p[i]; c=p[(i+1)%n] if (i<n-1 or closed) else None
        if b[2] or a is None or c is None: T.append(None); continue
        d0=math.hypot(b[0]-a[0],b[1]-a[1]) or 1; d1=math.hypot(c[0]-b[0],c[1]-b[1]) or 1
        tx=(b[0]-a[0])/d0*d1+(c[0]-b[0])/d1*d0; ty=(b[1]-a[1])/d0*d1+(c[1]-b[1])/d1*d0
        l=math.hypot(tx,ty) or 1; T.append((tx/l,ty/l))
    for i in range(n if closed else n-1):
        a=p[i]; b=p[(i+1)%n]; L=math.hypot(b[0]-a[0],b[1]-a[1])*.36
        ta,tb=T[i],T[(i+1)%n]
        q2=(b[0]-tb[0]*L,b[1]-tb[1]*L) if tb else None
        q1=(a[0]+ta[0]*L,a[1]+ta[1]*L) if ta else None
        if q1 is None: z=q2 or b; q1=(a[0]+(z[0]-a[0])*.4,a[1]+(z[1]-a[1])*.4)
        if q2 is None: q2=(b[0]+(q1[0]-b[0])*.4,b[1]+(q1[1]-b[1])*.4)
        seg.append((a[:2],q1,q2,b[:2]))
    return seg
def D(s,closed=True):
    g=_h(P(s),closed); o='M%s %s'%(f(g[0][0][0]),f(g[0][0][1]))
    for a,b,c,d in g: o+='C%s %s %s %s %s %s'%tuple(f(v) for v in (*b,*c,*d))
    return o+('Z' if closed else '')
def pts(s,closed=False,k=9):
    o=[]
    for a,b,c,d in _h(P(s),closed):
        for i in range(k):
            t=i/k;u=1-t
            o.append(tuple(u**3*a[j]+3*u*u*t*b[j]+3*u*t*t*c[j]+t**3*d[j] for j in (0,1)))
    if not closed: o.append(d)
    return o
def nrm(q,closed=False):
    n=len(q);o=[]
    for i in range(n):
        a=q[i-1] if (i>0 or closed) else q[i]; b=q[(i+1)%n] if (i<n-1 or closed) else q[i]
        dx,dy=b[0]-a[0],b[1]-a[1]; l=math.hypot(dx,dy) or 1; o.append((-dy/l,dx/l))
    return o
def poly(q): return 'M'+'L'.join('%s %s'%(f(x),f(y)) for x,y in q)+'Z'
def el(d,fill,op=1,extra=''):
    return '<path d="%s" fill="%s"%s%s/>'%(d,fill,'' if op==1 else ' opacity="%s"'%op,' '+extra if extra else '')
def fl(s,fill,op=1): return el(D(s),fill,op)
def ln(s,col,w,op=1,closed=False,extra=''):
    return '<path d="%s" fill="none" stroke="%s" stroke-width="%s" stroke-linecap="round" stroke-linejoin="round"%s %s/>'%(D(s,closed),col,f(w),'' if op==1 else ' opacity="%s"'%op,extra)
def band(q,ws,off=0):
    N=nrm(q); a=[];b=[]
    for (x,y),(nx,ny),w in zip(q,N,ws):
        a.append((x+nx*(off+w/2),y+ny*(off+w/2))); b.append((x+nx*(off-w/2),y+ny*(off-w/2)))
    return poly(a+b[::-1])
INK='#1a1012'
def ink(s,w=4,col=INK,op=1,a=.15,b=.0,peak=.4,k=9):
    """Federstrich: dünn anfangen, anschwellen, dünn enden"""
    q=pts(s,False,k) if isinstance(s,str) else s; n=len(q)-1; ws=[]
    for i in range(n+1):
        t=i/n; e=(t/peak if t<peak else (1-t)/(1-peak)); e=math.sin(max(0,min(1,e))*math.pi/2)
        lo=a if t<peak else b; ws.append(w*(lo+(1-lo)*e))
    return el(band(q,ws),col,op)
def kontur(s,w=5,col=INK,closed=True,L=(.5,.86)):
    """Umriss: unten rechts (Schatten) kräftiger als oben links"""
    q=pts(s,closed); N=nrm(q,closed)
    if closed:
        A=sum(q[i-1][0]*q[i][1]-q[i][0]*q[i-1][1] for i in range(len(q)))
        sg=-1 if A>0 else 1
    else: sg=1
    o=[];i_=[]
    for (x,y),(nx,ny) in zip(q,N):
        nx*=sg;ny*=sg; h=w*(.42+.5*max(0,nx*L[0]+ny*L[1])); o.append((x+nx*h*.5,y+ny*h*.5)); i_.append((x-nx*h*.6,y-ny*h*.6))
    if closed: return el(poly(o)+poly(i_[::-1]),col,1,'fill-rule="evenodd"')
    return el(poly(o+i_[::-1]),col)
def clip(s,inner):
    c=nid(); DEFS.append('<clipPath id="%s"><path d="%s"/></clipPath>'%(c,s if isinstance(s,str) and s.startswith('M') else D(s)))
    return '<g clip-path="url(#%s)">%s</g>'%(c,inner)
PAL={}
def tiefe(s,fill,w):
    """dunklerer Saum innen: macht aus Flächen Körper"""
    p=PAL.get(fill)
    if not p or w<4 : return ''
    q=pts(s,True,4); b=min(max(a[0] for a in q)-min(a[0] for a in q),max(a[1] for a in q)-min(a[1] for a in q)); k=min(26,b*.16); d=D(s)
    return ''.join('<path d="%s" fill="none" stroke="%s" stroke-width="%s" opacity="%s" transform="translate(%s %s)"/>'%(d,p[2],f(a*k),o,f(-k*.12),f(-k*.16)) for a,o in((1.5,.28),(.9,.4)))
def form(s,fill,inner='',w=5,col=INK,saum=True):
    inner=inner+tiefe(s,fill,w) if w and saum else inner
    return fl(s,fill)+(clip(s,inner) if inner else '')+(kontur(s,w,col) if w else '')
def g(inner,x=0,y=0,r=0,sx=1,sy=None):
    sy=sx if sy is None else sy
    return '<g transform="translate(%s %s) rotate(%s) scale(%s %s)">%s</g>'%(f(x),f(y),f(r),round(sx,3),round(sy,3),inner)
# Farben: (Licht, Grund, Schatten, tiefer Schatten)
ROT=('#ff7f5c','#dd2a1b','#9c1312','#560708'); BLAU=('#79aee8','#2660b4','#143a80','#0a1b45')
GRUEN=('#7cc774','#25893f','#125429','#062a14'); GOLD=('#fff0a6','#f3b92c','#bf7412','#6b3706')
WEISS=('#ffffff','#f7f5f0','#c3c9d6','#7e88a0'); LILA=('#c18bd0','#7d3a94','#4c1d62','#240a33')
ORANGE=('#ffc886','#ea7a1c','#a5470c','#582304'); TUERKIS=('#96e2da','#1d9694','#0c5c64','#05303a'); GRAUB=('#b3c6e4','#5470a4','#2e426f','#141f3c'); WEIN=('#d96a78','#96152f','#5f0a1e','#33030f')
STAHL=('#f6fbff','#b4c4d4','#6b8098','#2f3f55'); BRAUNF=('#c98d52','#8a4f22','#532a0f','#2a1206')
ROSA=('#ffd9d2','#f09a94','#c65d62','#7c2a35'); SCHWARZ=('#6d7389','#2b2c3a','#15151f','#07070c')
for p_ in (ROT,BLAU,GRUEN,GOLD,WEISS,LILA,STAHL,ROSA,SCHWARZ,ORANGE,TUERKIS,GRAUB,WEIN,BRAUNF): PAL[p_[1]]=p_
def fold(s,w,pal,side=1,hi=.8,ko=.75):
    """Stofffalte: Schatten, dunkler Kern, daneben Licht"""
    q=pts(s); n=len(q)-1
    pr=[math.sin(math.pi*min(1,(i/n)**.75))**.8 if 0<i<n else 0 for i in range(n+1)]
    o=el(band(q,[w*p for p in pr]),pal[2],.85)
    o+=el(band(q,[w*.38*p for p in pr],-side*w*.12),pal[3],ko)
    if hi: o+=el(band(q,[w*.6*p for p in pr],side*w*.95),pal[0],hi)
    if w>=16:   # Stich-Schraffur neben der Falte
        N=nrm(q)
        for j,(a,b) in enumerate(((.04,.9),(.12,.74),(.24,.6))):
            off=-side*w*(.62+.3*j); z=[(x+nx*off*pr[i],y+ny*off*pr[i]) for i,((x,y),(nx,ny)) in enumerate(zip(q,N))]
            o+=ink(z[int(n*a):int(n*b)+1],2.3,pal[3],.62-.1*j)
    return o
def zwischen(a,b,n,w=2,col=INK,op=.6,peak=.4,ends=True):
    """Schraffur: n Striche zwischen zwei Kurven"""
    A,B=pts(a),pts(b); m=min(len(A),len(B)); o=''
    A=[A[int(i*(len(A)-1)/(m-1))] for i in range(m)];B=[B[int(i*(len(B)-1)/(m-1))] for i in range(m)]
    for j in range(n):
        t=j/(n-1) if ends else (j+1)/(n+1)
        o+=ink([(p[0]*(1-t)+r[0]*t,p[1]*(1-t)+r[1]*t) for p,r in zip(A,B)],w,col,op,peak=peak)
    return o
def entlang(s,ab,fn,closed=False,start=.5):
    """fn(x,y,winkel,i) alle ab Einheiten"""
    q=pts(s,closed,14); q=q+[q[0]] if closed else q; L=[0]
    for i in range(1,len(q)): L.append(L[-1]+math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]))
    n=max(1,round(L[-1]/ab)); st=L[-1]/n; o='';j=0
    for i in range(n if start else n+1):
        z=(i+start)*st
        while j<len(L)-2 and L[j+1]<z: j+=1
        t=(z-L[j])/((L[j+1]-L[j]) or 1); a,b=q[j],q[j+1]
        o+=fn(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,math.degrees(math.atan2(b[1]-a[1],b[0]-a[0])),i)
    return o
def kreis(x,y,r,fill,col=INK,w=2.5): return '<circle cx="%s" cy="%s" r="%s" fill="%s"%s/>'%(f(x),f(y),f(r),fill,' stroke="%s" stroke-width="%s"'%(col,f(w)) if w else '')
def perle(x,y,r=8,pal=WEISS):
    return kreis(x,y,r,pal[1],INK,max(1.6,r*.28))+el(D([(x+r*.7,y-r*.1),(x+r*.3,y+r*.75),(x-r*.5,y+r*.55),(x+r*.2,y+r*.3)]),pal[2])+kreis(x-r*.32,y-r*.35,r*.28,'#fff',w=0)
def stein(x,y,r,pal,rot=0,form_='o'):
    if form_=='o': b='<ellipse rx="%s" ry="%s" fill="%s" stroke="%s" stroke-width="2.6"/><ellipse rx="%s" ry="%s" cx="%s" cy="%s" fill="%s"/>'%(f(r*1.15),f(r*.85),pal[1],INK,f(r*.8),f(r*.45),f(r*.15),f(r*.28),pal[2])
    else: b='<path d="M0 %s L%s 0 L0 %s L%s 0Z" fill="%s" stroke="%s" stroke-width="2.6" stroke-linejoin="round"/><path d="M0 %s L%s 0H0Z" fill="%s"/>'%(f(-r),f(r*1.1),f(r),f(-r*1.1),pal[1],INK,f(r*.8),f(r*.9),pal[2])
    return g(b+kreis(-r*.4,-r*.3,r*.22,'#fff',w=0),x,y,rot)
def borte(s,w,pal=GOLD,feld=None,ab=34,motiv=None):
    """Zierband: Goldkanten, farbiges Feld, Steine und Perlen im Wechsel"""
    q=pts(s,False,12); n=len(q)
    o=el(band(q,[w+5]*n),INK)+el(band(q,[w]*n),pal[1])+el(band(q,[w*.2]*n,w*.36),pal[2])+el(band(q,[w*.13]*n,-w*.36),pal[0])
    if feld: o+=el(band(q,[w*.62]*n),INK)+el(band(q,[w*.5]*n),feld[1])
    def m(x,y,a,i):
        if motiv: return motiv(x,y,a,i)
        if i%2: return perle(x,y,w*.15)
        return stein(x,y,w*.26,GOLD if feld else ROT,a,'r')
    return o+entlang(s,ab,m)
def drin(x,y,q):
    r=False;j=len(q)-1
    for i in range(len(q)):
        a,b=q[i],q[j]
        if (a[1]>y)!=(b[1]>y) and x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]: r=not r
        j=i
    return r
def hermelin(s,ab=58,gr=1,winkel=None,seed=1,rand=True,pal=('#ffffff','#fbf9f4','#ccd2de','#8b94aa'),inner=''):
    """weißer Pelz mit schwarzen Schwänzchen und zottigem Rand"""
    rnd=random.Random(seed); q=pts(s,True); xs=[p[0] for p in q];ys=[p[1] for p in q]
    cx=(min(xs)+max(xs))/2; cy=min(ys)-120; o=inner; y=min(ys)+ab*.45;r=0
    N=nrm(q,True)
    while y<max(ys):
        x=min(xs)+(ab*.25 if r%2 else ab*.75)
        while x<max(xs):
            if all(drin(x+dx*gr,y+dy*gr,q) for dx,dy in((-13,-8),(13,-8),(0,-18),(-7,24),(7,24))):
                a=winkel if winkel is not None else math.degrees(math.atan2(y-cy,x-cx))-90
                o+=g('<path d="M0 -15C5 -9 7 2 6 9C5 16 3 20 1 26C0 21 0 21 -1 25C-3 19 -5 15 -6 8C-6 1 -4 -9 0 -15Z" fill="#17131a"/><path d="M-9 -4C-10 5 -9 12 -7 19M10 -3C11 6 9 13 7 20" stroke="%s" stroke-width="2.4" fill="none"/>'%pal[2],x+rnd.uniform(-3,3),y+rnd.uniform(-3,3),a+rnd.uniform(-8,8),gr)
            x+=ab
        y+=ab*.82;r+=1
    A=sum(q[i-1][0]*q[i][1]-q[i][0]*q[i-1][1] for i in range(len(q))); sg=1 if A>0 else -1
    sh='';ft=''
    if rand:
        def z(x,y,a,i):
            a=math.radians(a); nx,ny=-math.sin(a)*sg,math.cos(a)*sg; tx,ty=math.cos(a),math.sin(a)
            L=rnd.uniform(13,22)
            return ink([(x,y),(x+nx*L*.5+tx*2,y+ny*L*.5+ty*2),(x+nx*L+tx*7,y+ny*L+ty*7)],2.6,pal[3],.9,a=.9)
        ft=entlang(s,11,z,True)
    sch=''.join(['<path d="%s" fill="none" stroke="%s" stroke-width="%s" opacity="%s"/>'%(D(s),pal[2],w,op) for w,op in((56,.32),(30,.5))])
    return fl(s,pal[1])+clip(s,sch+o+ft)+kontur(s,5)
# Haare: (Licht, Grund, Schatten, Linie)
GRAU=('#ffffff','#e4e4e6','#a9adba','#4a4d5c'); BRAUN=('#c98a4a','#7d4720','#4c260f','#1f0d05'); SCHW=('#8a6a5a','#3b2620','#1f1210','#0a0505')
BLOND=('#ffe9a0','#dfa03a','#a4651a','#4d2807'); ROTB=('#f0a05a','#b8541d','#752c0d','#331004')
def locke(s,w,pal,n=3,li=True,k=9,ansatz=.55,kw=3.2):
    """eine Haarsträhne: läuft spitz zu, mit feinen Haarlinien und Glanz"""
    q=pts(s,False,k); m=len(q)-1
    pr=[w*((ansatz+(1-ansatz)*math.sin(min(1,(i/m)/.45)*math.pi/2)) if i/m<.45 else math.cos((i/m-.45)/.55*math.pi/2)**.8) for i in range(m+1)]
    N=nrm(q); A=[(x+nx*p/2,y+ny*p/2) for (x,y),(nx,ny),p in zip(q,N,pr)];B=[(x-nx*p/2,y-ny*p/2) for (x,y),(nx,ny),p in zip(q,N,pr)]
    o=el(poly(A+B[::-1]),pal[1])
    o+=el(band(q,[p*.36 for p in pr]),pal[2],.0) 
    o+=el(poly([(x+nx*p*.5,y+ny*p*.5) for (x,y),(nx,ny),p in zip(q,N,pr)]+[(x+nx*p*.14,y+ny*p*.14) for (x,y),(nx,ny),p in zip(q,N,pr)][::-1]),pal[2])
    if li:
        a,b=int(m*.12),int(m*.62); o+=ink([(x-nx*p*.24,y-ny*p*.24) for (x,y),(nx,ny),p in zip(q,N,pr)][a:b+1],w*.2,pal[0],.9)
    for j in range(n):
        t=(j+1)/(n+1)-.5; o+=ink([(x+nx*p*t,y+ny*p*t) for (x,y),(nx,ny),p in zip(q,N,pr)][int(m*.03):int(m*.93)],kw*.6,pal[3],.75)
    for K in (A,B): o+=ink(K,kw,pal[3],a=.5,b=.4)
    return o
