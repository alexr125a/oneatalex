"""Zeichen-Werkzeug: weiche Kurven, Tusche mit wechselnder Stärke, Muster, Folie.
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
INK='#17131c'
def ink(s,w=4,col=INK,op=1,a=.15,b=.0,peak=.4,k=9):
    """Federstrich: dünn anfangen, anschwellen, dünn enden"""
    q=pts(s,False,k) if isinstance(s,str) else s
    if len(q)<5: q=pts(q,False,6)
    n=len(q)-1; ws=[]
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
def form(s,fill,inner='',w=5,col=INK):
    return fl(s,fill)+(clip(s,inner) if inner else '')+(kontur(s,w,col) if w else '')
def g(inner,x=0,y=0,r=0,sx=1,sy=None):
    sy=sx if sy is None else sy
    return '<g transform="translate(%s %s) rotate(%s) scale(%s %s)">%s</g>'%(f(x),f(y),f(r),round(sx,3),round(sy,3),inner)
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
def drin(x,y,q):
    r=False;j=len(q)-1
    for i in range(len(q)):
        a,b=q[i],q[j]
        if (a[1]>y)!=(b[1]>y) and x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]: r=not r
        j=i
    return r

# ---- Japanisches Handwerk
FO='FOLIE'          # diese Farbe wird im PNG zum Loch, dahinter bewegt die App die Goldfolie
GRAV='#7a4a10'      # Gravur auf der Folie
PAPIER='#f7ecd3'; PAP2='#ead8b0'
# Farben: (Licht, Grund, Schatten, tief)
ZIN=('#f4835c','#d43a21','#9c2114','#560d09'); BLAU=('#7da8cc','#1f4f8a','#12315f','#0a1a38'); KIE=('#86b48c','#2b6b4b','#17452f','#0a271a')
PFL=('#c69ac0','#74336a','#4a1c44','#270c24'); OCK=('#f5d692','#d2943a','#97611c','#58330c'); GOF=('#ffffff','#fdf6e6','#ddd0b8','#9c8c78')
NACHT=('#5b6484','#232a46','#131830','#090c1b'); ROSA=('#fdeae0','#f4bcae','#dd8578','#a04a48'); GRAU=('#e6e6e2','#a9aeb4','#6c737f','#383d49'); BRAUN=('#c39a68','#7d5430','#50321a','#2b190b')
def grad(farbe,x1,y1,x2,y2,op,bis,ab=0):
    i=nid('v'); DEFS.append('<linearGradient id="%s" x1="%s" y1="%s" x2="%s" y2="%s"><stop offset="%s" stop-color="%s" stop-opacity="%s"/><stop offset="%s" stop-color="%s" stop-opacity="0"/></linearGradient>'%(i,x1,y1,x2,y2,ab,farbe,op,bis,farbe)); return 'url(#%s)'%i
RI={'u':(0,1,0,0),'o':(0,0,0,1),'l':(0,0,1,0),'r':(1,0,0,0),'ur':(1,1,0,0),'ul':(0,1,1,0),'or':(1,0,0,1),'ol':(0,0,1,1)}
def bok(s,farbe,r='u',op=.8,bis=.75,ab=0):
    """Bokashi: weicher Farbverlauf vom Rand her (u unten, o oben, l links, r rechts)"""
    return el(s if isinstance(s,str) and s.startswith('M') else D(s),grad(farbe,*RI[r],op,bis,ab))
def rund(farbe,op=.6):
    i=nid('r'); DEFS.append('<radialGradient id="%s"><stop offset="0" stop-color="%s" stop-opacity="%s"/><stop offset="1" stop-color="%s" stop-opacity="0"/></radialGradient>'%(i,farbe,op,farbe)); return 'url(#%s)'%i
def hauch(x,y,rx,ry,farbe,op=.6): return '<ellipse cx="%s" cy="%s" rx="%s" ry="%s" fill="%s"/>'%(f(x),f(y),f(rx),f(ry),rund(farbe,op))
def baustein(inner):
    """einmal ablegen, oft benutzen"""
    i=nid('b'); DEFS.append('<g id="%s">%s</g>'%(i,inner)); return lambda x,y,r=0,s=1: '<use href="#%s" transform="translate(%s %s)%s%s"/>'%(i,f(x),f(y),' rotate(%s)'%f(r) if r else '',' scale(%s)'%round(s,3) if s!=1 else '')
def kasten(s):
    q=pts(s,True); return min(a[0] for a in q),min(a[1] for a in q),max(a[0] for a in q),max(a[1] for a in q)
# Stoffmuster: fuellen den Kasten (x1,y1,x2,y2) und werden mit form()/clip() zugeschnitten
def seigaiha(k,r=36,c1=FO,c2=BLAU[1],w=3.2,n=3):
    """Wellen aus Halbkreisen"""
    b=baustein(''.join('<circle r="%s" fill="%s" stroke="%s" stroke-width="%s"/>'%(f(r*(1-j/n*.93)),c2,c1,w) for j in range(n))); o='';y=k[1];z=0
    while y<k[3]+r: 
        x=k[0]-(r if z%2 else 0)
        while x<k[2]+r: o+=b(x,y); x+=2*r
        y+=r*.5; z+=1
    return o
def gitter(k,dx,dy,b):
    o='';y=k[1];z=0
    while y<k[3]+dy:
        x=k[0]-(dx/2 if z%2 else 0)
        while x<k[2]+dx: o+=b(x,y); x+=dx
        y+=dy;z+=1
    return o
def asanoha(k,a=44,c=FO,w=3):
    """Hanfblatt-Sterne"""
    h=a*math.sqrt(3)/2; d=''
    for i in range(6):
        t=math.radians(60*i+30); u=math.radians(60*i+60); v=math.radians(60*i); R=a; q=a/math.sqrt(3)
        d+='M0 0L%s %sM0 0L%s %sL%s %sM%s %sL%s %s'%(f(R*math.cos(t)),f(R*math.sin(t)),f(q*math.cos(u)),f(q*math.sin(u)),f(R*math.cos(t)),f(R*math.sin(t)),f(q*math.cos(v)),f(q*math.sin(v)),f(R*math.cos(t)),f(R*math.sin(t)))
        d+='M%s %sL%s %s'%(f(R*math.cos(t)),f(R*math.sin(t)),f(R*math.cos(t+math.pi/3)),f(R*math.sin(t+math.pi/3)))
    return gitter(k,2*h,1.5*a,baustein('<path d="%s" fill="none" stroke="%s" stroke-width="%s" stroke-linejoin="round"/>'%(d,c,w)))
def sechseck(k,a=34,c=FO,w=4,innen=True):
    """Schildpatt"""
    P6=lambda r:'M'+'L'.join('%s %s'%(f(r*math.cos(math.radians(60*i+30))),f(r*math.sin(math.radians(60*i+30)))) for i in range(6))+'Z'
    s='<path d="%s" fill="none" stroke="%s" stroke-width="%s"/>'%(P6(a),c,w)
    if innen: s+='<path d="%s" fill="%s"/>'%(P6(a*.42),c)
    return gitter(k,a*math.sqrt(3),a*1.5,baustein(s))
def shippo(k,r=36,c=FO,w=3.4,punkt=True):
    """verschlungene Ringe"""
    return gitter(k,2*r,r,baustein('<circle r="%s" fill="none" stroke="%s" stroke-width="%s"/>'%(r,c,w)+('<path d="M0 -7L7 0L0 7L-7 0Z" fill="%s"/>'%c if punkt else '')))
def rauten(k,a=30,c=FO,w=3.4):
    return gitter(k,a*2,a*.62,baustein('<path d="M0 %sL%s 0L0 %sL%s 0Z" fill="none" stroke="%s" stroke-width="%s"/>'%(f(-a*.62),a,f(a*.62),-a,c,w)))
def streu(s,ab,fn,seed=1,rand=0):
    """Motive locker auf eine Form streuen: fn(x,y,zufall)"""
    q=pts(s,True); rn=random.Random(seed); k=kasten(s); o='';y=k[1];z=0
    while y<k[3]:
        x=k[0]+(ab*.5 if z%2 else 0)
        while x<k[2]:
            u,v=x+rn.uniform(-.14,.14)*ab,y+rn.uniform(-.14,.14)*ab
            if drin(u,v,q): o+=fn(u,v,rn)
            x+=ab
        y+=ab*.82;z+=1
    return o
def falte(s,w=7,col=INK,op=.9): return ink(s,w,col,op,a=.12,b=0,peak=.3)
def falten(l,w=7,col=INK,op=.9): return ''.join(falte(s,w,col,op) for s in l)
def gravur(s,w=2.6,op=1): return ln(s,GRAV,w,op)
def folie(s,inner='',w=4.5,col=INK): return form(s,FO,inner,w,col)

def streifen(s,w,fill,inner='',lw=5,col=INK):
    """gleichmäßig breites Band (Kragen, Borte, Schärpe) entlang einer Linie; inner(x,y,winkel,i) = Motiv"""
    q=pts(s,False,4); N=nrm(q); w2=w if isinstance(w,(tuple,list)) else (w,w); n=len(q)-1
    W=[(w2[0]+(w2[1]-w2[0])*i/n)/2 for i in range(n+1)]
    a=[(x+nx*v,y+ny*v,1 if i in(0,n) else 0) for i,((x,y),(nx,ny),v) in enumerate(zip(q,N,W))]; b=[(x-nx*v,y-ny*v,1 if i in(0,n) else 0) for i,((x,y),(nx,ny),v) in enumerate(zip(q,N,W))]
    return form(a+b[::-1],fill,inner if isinstance(inner,str) else entlang(s,inner[0],inner[1]),lw,col)
def platten(s,faden,h=46,lack='#17131c',gold=True,teil=17,w=6):
    """Rüstung aus geschnürten Lackplatten"""
    k=kasten(s); o='<rect x="%s" y="%s" width="%s" height="%s" fill="%s"/>'%(f(k[0]-9),f(k[1]-9),f(k[2]-k[0]+18),f(k[3]-k[1]+18),lack); y=k[1]-4
    b=baustein('<rect x="%s" y="0" width="%s" height="%s" rx="3" fill="%s" stroke="%s" stroke-width="2.200"/>'%(f(-teil*.38),f(teil*.76),f(h*.62),faden[1],faden[3])+'<rect x="%s" y="2" width="%s" height="%s" fill="%s"/>'%(f(-teil*.26),f(teil*.2),f(h*.54),faden[0]))
    while y<k[3]:
        x=k[0]
        while x<k[2]+teil: o+=b(x,y+h*.3); x+=teil
        o+='<rect x="%s" y="%s" width="%s" height="%s" fill="%s" stroke="%s" stroke-width="3"/>'%(f(k[0]-9),f(y),f(k[2]-k[0]+18),f(h*.2),FO if gold else faden[2],lack); y+=h
    return form(s,lack,o,w)
def wappen(x,y,r,inner,ring=FO,grund=None):
    return (kreis(x,y,r,grund,w=0) if grund else '')+'<circle cx="%s" cy="%s" r="%s" fill="none" stroke="%s" stroke-width="%s"/>'%(f(x),f(y),f(r),ring,f(r*.12))+g(inner,x,y,0,r/100)
