"""Goldwolken, Blüten, Ahorn, Kiefer, Schnee, Wellen, Mond, Äste"""
from stift import *
def kapseln(l,d,farbe):
    return ''.join('<path d="M%s %sH%s" stroke="%s" stroke-width="%s"/>'%(f(a),f(y),f(b if b!=a else a+.1),farbe,f(max(.1,2*(r+d)))) for a,b,y,r in l if r+d>1)
def wolke(l,w=4,innen=(9,),punkte=True,seed=1):
    """Goldnebel wie auf alten Wandschirmen: liegende Balken mit runden Enden (x1,x2,y,radius), außen Tusche, innen geprägte Linien"""
    o=kapseln(l,w*.55,INK)+kapseln(l,-w*.45,FO)
    for i in innen: o+=kapseln(l,-i,GRAV)+kapseln(l,-i-2.6,FO)
    if punkte:   # Blattgold-Flocken
        rn=random.Random(seed)
        for a,b,y,r in l:
            if r>22:
                for _ in range(int((b-a)/60)):
                    x=rn.uniform(max(a,-20),min(b,1020)); v=y+rn.uniform(-.35,.35)*r; s=rn.uniform(3,6); o+='<path d="M%s %sl%s %sl%s %sZ" fill="%s" opacity=".55"/>'%(f(x),f(v),f(s),f(s*.7),f(-s*.9),f(s*.6),GRAV)
    return '<g fill="none" stroke-linecap="round">'+o.replace(' opacity=".55"',' stroke="none" opacity=".55"')+'</g>'
def kirsche(x,y,r,a=0,pal=ROSA,mitte=ZIN[1],rand='#8d3a3c',gold=False):
    """fünf eingekerbte Blütenblätter"""
    b='0,-6! -26,-32 -31,-66 -13,-93! 0,-78! 13,-93! 31,-66 26,-32'
    o=''
    for i in range(5): o+='<g transform="rotate(%d)"><path d="%s" fill="%s"/><path d="%s" fill="%s"/>%s%s</g>'%(i*72,D(b),FO if gold else pal[0],D('0,-6! -17,-26 -15,-52 0,-60 15,-52 17,-26'),FO if gold else pal[1],kontur(b,6 if r>24 else 8,rand),''.join(ink('0,-8 %d,-26 %d,-44'%(k*6,k*12),3.4,mitte,a=.7,b=.5) for k in(-1,0,1)) if r>17 else '')
    o+='<circle r="11" fill="%s"/>'%mitte
    if r>17: o+=''.join('<circle cx="%s" cy="%s" r="4.500" fill="%s"/>'%(f(46*math.sin(t)),f(-46*math.cos(t)),mitte) for t in [math.radians(72*i+k) for i in range(5) for k in(-15,0,15)])
    return g(o,x,y,a,r/95)
def knospe(x,y,r,a=0): return g(form('0,0! -26,-20 -28,-56 0,-86 28,-56 26,-20',ROSA[1],fl('0,0! 0,-86! 40,-60! 30,-10!',ROSA[2]),7,'#8d3a3c')+form('-18,2 -20,-22! 0,-32! 20,-22! 18,2 0,10',KIE[2],'',5),x,y,a,r/70)
def bluetenblatt(x,y,r,a): return g(form('0,40! -26,10 -24,-30 -8,-46! 0,-34! 8,-46! 24,-30 26,10',ROSA[0],fl('0,40! -14,10 0,-20 14,10',ROSA[1]),7,'#8d3a3c'),x,y,a,r/46)
_A=[(0,0)]
def ahornform(k=1):
    p=[]; L=[(-130,50,17),(-86,82,20),(-43,98,20),(0,110,20),(43,98,20),(86,82,20),(130,50,17)]
    for i,(a,l,b) in enumerate(L):
        t=math.radians(a); 
        def pt(r,d): u=t+math.radians(d); return (r*math.sin(u),-r*math.cos(u))
        p+=[(*pt(38,-b*1.04),1),(*pt(l*.60,-15),1),(*pt(l*.66,-17.5),1),(*pt(l*.80,-8.5),1),(*pt(l,0),1),(*pt(l*.80,8.5),1),(*pt(l*.66,17.5),1),(*pt(l*.60,15),1)]
    p.append((8,14,1)); p.append((-8,14,1))
    return p
AH=ahornform()
def ahorn(x,y,r,a=0,pal=ZIN,ader=None,rand=None):
    ader=ader or pal[3]; d=poly(AH and [q[:2] for q in AH])
    o='<path d="%s" fill="%s" stroke="%s" stroke-width="%s" stroke-linejoin="round"/>'%(d,pal[1],rand or pal[3],5 if r>30 else 7)
    if pal[1]!=FO: o+='<path d="%s" fill="%s"/>'%(d,grad(pal[0],0,0,1,1,.9,.75) )
    if r>14: o+=''.join('<path d="M0 8L%s %s" stroke="%s" stroke-width="%s"/>'%(f(l*.82*math.sin(math.radians(t))),f(-l*.82*math.cos(math.radians(t))),ader,3 if pal[1]==FO else 4) for t,l in((-130,50),(-86,82),(-43,98),(0,110),(43,98),(86,82),(130,50)))
    return g(o+ink('0,8 4,34 -4,58',7,ader,a=.8,b=.5),x,y,a,r/100)
def ast(s,w,pal=BRAUN,ku=True,b=.25):
    """Ast: läuft dünn aus, mit knorrigen Linien"""
    q=pts(s,False,12); n=len(q)-1; rn=random.Random(len(q)+int(w)); ws=[w*(1-(1-b)*(i/n)**.8)*(1+.12*math.sin(i*1.3)+rn.uniform(-.05,.05)) for i in range(n+1)]
    o=el(band(q,[v+7 for v in ws]),INK)+el(band(q,ws),pal[1])+el(band(q,[v*.42 for v in ws],0-w*.0+0),pal[2],0)
    N=nrm(q); u=[(x+nx*v*.22,y+ny*v*.22) for (x,y),(nx,ny),v in zip(q,N,ws)]; o+=el(band(u,[v*.48 for v in ws]),pal[2])
    if ku:
        for i in range(3,n-4,5): o+=ink([(q[j][0]-N[j][0]*ws[j]*.2*math.sin(j),q[j][1]-N[j][1]*ws[j]*.2*math.sin(j)) for j in range(i,min(n,i+5))],w*.14,pal[3],.9,a=.3)
    return o
def nadeln(x,y,r,a=0,pal=KIE,schnee=False,n=17,gold=False):
    """Kiefernbüschel: Fächer aus Nadeln"""
    o='<path d="M-100 8A100 88 0 0 1 100 8Q0 34 -100 8Z" fill="%s" stroke="%s" stroke-width="6"/>'%(pal[2],INK)
    for i in range(n):
        t=math.radians(-88+176*i/(n-1)); o+='<path d="M0 6L%s %s" stroke="%s" stroke-width="%s" stroke-linecap="round"/>'%(f(94*math.sin(t)),f(4-82*math.cos(t)),(FO if gold and i%2 else pal[0] if i%2 else pal[1]),5 if i%2 else 7)
    if schnee: o+=form('-104,2! -98,-36 -70,-70 -36,-90 0,-96 40,-88 74,-66 98,-32 104,4! 84,-22 66,-22 50,-44 28,-40 6,-58 -14,-42 -34,-52 -50,-30 -74,-30 -88,-8',GOF[1],fl('-104,6! -88,-24 -50,-46 0,-66 50,-54 90,-24 104,6! 84,-20 66,-20 50,-42 28,-38 6,-56 -14,-40 -34,-50 -50,-28 -74,-28 -88,-6','#c3cfda'),5.5)
    return g(o,x,y,a,r/100)
def flocke(x,y,r,a=0,c=GOF[1],w=9):
    """sechsarmiger Kristall"""
    d=''.join('M0 0L%s %s'%(f(100*math.sin(t)),f(-100*math.cos(t)))+''.join('M%s %sL%s %sL%s %s'%tuple(f(v) for v in (e*math.sin(t)+k*math.sin(t-.8),-e*math.cos(t)-k*math.cos(t-.8),e*math.sin(t),-e*math.cos(t),e*math.sin(t)+k*math.sin(t+.8),-e*math.cos(t)-k*math.cos(t+.8))) for e,k in((42,30),(68,22))) for t in [i*math.pi/3 for i in range(6)])
    return g('<path d="%s" fill="none" stroke="%s" stroke-width="%s" stroke-linecap="round"/>'%(d,c,w),x,y,a,r/100)
def schneefall(kst,n,seed=1,rmax=9,c=GOF[1],rand='#8fa0b4'):
    rn=random.Random(seed); return ''.join(kreis(rn.uniform(kst[0],kst[2]),rn.uniform(kst[1],kst[3]),rn.uniform(rmax*.4,rmax),c,rand,1.6) for _ in range(n))
def rolle(r,dreh=1,pal=BLAU):
    """Wellenkopf: eingerollte Gischt um (0,0)"""
    q=[]; 
    for i in range(40):
        t=i/39; a=math.pi*(.95+t*2.15)*dreh; R=r*(1-t*.78); q.append((R*math.cos(a),R*math.sin(a)))
    o=kreis(0,0,r*1.02,pal[1],INK,0); 
    for off,c,w in((0,GOF[1],r*.34),(-r*.1*dreh,pal[0],r*.10)):
        o+=el(band(q,[w*(1.15-.8*i/39) for i in range(40)],off),c)
    N=nrm(q); 
    for sg in(1,-1): o+=ink([(x+nx*sg*r*.17*(1.15-.8*i/39),y+ny*sg*r*.17*(1.15-.8*i/39)) for i,((x,y),(nx,ny)) in enumerate(zip(q,N))],max(3.4,r*.06),INK,a=.8,b=.4)
    return o
def wellen(x1,x2,y,r=46,reihen=3,pal=BLAU,gold=True):
    """Meer aus Schuppenwellen, oberster Rand gewellt"""
    b=baustein(''.join('<circle r="%s" fill="%s" stroke="%s" stroke-width="%s"/>'%(f(r*k),c,st,w) for k,c,st,w in((1,GOF[1],INK,4.6),(.84,pal[1],pal[3],2.4),(.66,FO if gold else pal[0],pal[3],2.4),(.46,pal[1],pal[3],2.4),(.26,GOF[1],pal[3],2))))
    b2=baustein(''.join('<circle r="%s" fill="%s" stroke="%s" stroke-width="%s"/>'%(f(r*k),c,st,w) for k,c,st,w in((1,GOF[1],INK,4.6),(.84,pal[2],pal[3],2.4),(.62,pal[0],pal[3],2.4),(.42,pal[2],pal[3],2.4))))
    o=''
    for z in range(reihen):
        x=x1-(r if z%2 else 0)
        while x<=x2+r: o+=(b,b2)[z%2](x,y+z*r*.56); x+=2*r
    return o
def mond(x,y,r,farbe=FO,w=5):
    return kreis(x,y,r+w*.5,INK,w=0)+kreis(x,y,r-w*.4,farbe,w=0)+''.join('<circle cx="%s" cy="%s" r="%s" fill="none" stroke="%s" stroke-width="2.400" opacity=".7"/>'%(f(x),f(y),f(r*k),GRAV) for k in(.9,))
def gras(x,y,h,n=7,seed=1,pal=KIE,s=1):
    rn=random.Random(seed); o=''
    for i in range(n):
        k=rn.uniform(-.8,.8); H=h*rn.uniform(.6,1); q='%s,%s %s,%s %s,%s'%(f(x+k*14),f(y),f(x+k*H*.35),f(y-H*.6),f(x+k*H*.95),f(y-H*(1-abs(k)*.3))); o+=ink(q,11,INK,a=.7)+ink(q,6.5,pal[i%2],a=.7)
    return o
