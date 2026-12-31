from gesicht import *
def finger(s,w,h=HAUT,nagel=False):
    q=P(s); v=lambda a,b:[(x+a,y+b,c) for x,y,c in q]
    o=ln(s,INK,w+5.5)+ln(s,h[2],w)+ln(v(-w*.1,-w*.12),h[1],w*.72)+ln(v(-w*.2,-w*.24),h[0],w*.22,.8)
    if nagel: x,y,_=q[-1]; o+=kreis(x-w*.06,y-w*.1,w*.25,'#ffe9e0',h[3],1.4)
    return o
def faust(h=HAUT):
    """Faust um einen Stab (Stab senkrecht durch x=0), Handgelenk unten links"""
    o=form('-22,-46 -50,-40 -70,-14 -82,24 -92,56! -40,82! -26,56 -6,44',h[1],fl('-40,90! -28,50 -30,10 -20,-40! 10,-40! 10,90!',h[2],.8)+fl('-60,-20 -48,-32 -40,-26 -58,2 -72,24',h[0],.8),4.5)
    for i in (3,2,1,0): y=-32+i*21.5; o+=finger('%f,%f %f,%f %f,%f'%(-22+i*2,y+3,2,y-2,20-i*2,y+2),19-(i==3)*3,h)
    for i in range(4): y=-32+i*21.5; o+=ink('%f,%f %f,%f %f,%f'%(-30+i*2,y-6,-34+i*2,y+2,-30+i*2,y+9),2,LINIE,.6)
    return o+form('-62,-22 -52,-44 -30,-58 -6,-64 8,-58 6,-47 -10,-42 -28,-32 -42,-14',h[1],fl('-40,-10! -20,-32 8,-44! 20,-70! 20,0!',h[2],.8)+ink('-50,-36 -34,-50 -14,-56',5,h[0],.8),4.5)+form('-8,-61 4,-60 6,-52 -4,-50',h[0],'',1.8,h[3])
def zart(h=HELL,ring=True):
    """Hand hält einen Stiel zwischen Daumen und Zeigefinger (Griff bei 0,0), Handgelenk unten rechts"""
    o=finger('48,34 62,4 60,-26',12.5,h)+finger('36,26 46,-10 36,-42',14,h)+finger('26,22 28,-18 12,-44',14.5,h)
    o+=form('16,14 34,10 56,22 66,52 70,104! 30,112! 24,76 12,44',h[1],fl('54,20 60,60 58,110! 80,110! 76,20!',h[2])+fl('26,22 38,20 40,40 32,60',h[0],.8)+fl('10,40 22,60 28,110! 20,110!',h[2],.7),4.5)
    o+=finger('24,60 10,34 0,8',15,h,True)+finger('26,22 14,0 -2,-8',14.5,h)
    if ring: o+=ln('38,2 47,5',GOLD[1],5)+perle(43,2,4.5,ROT)
    return o
BLATT='-8,8! -9,-12 -27,-16 -31,-34 -17,-42 -13,-52 0,-72 13,-52 17,-42 31,-34 27,-16 9,-12 8,8!'
def blatt(x,y,s=1,r=0,st=ROT):
    return g(form(BLATT,GOLD[1],fl('2,20! 3,-80! 40,-60! 40,20!',GOLD[2],.75)+ink('-20,-30 -8,-22 -3,0',5,GOLD[0])+ink('-5,-60 -7,-46 -4,-38',5,GOLD[0]),4.5)+perle(0,-72,8.5)+stein(0,-32,9.5,st,0,'r'),x,y,r,s)
def krone(W=96,cap=ROT,st=BLAU,buegel=False,H=1):
    o=''
    c='%d,-26! %d,-78 %d,-112 0,-128 %d,-112 %d,-78 %d,-26! 0,0'%(-W+4,-W+4,-W*.55,W*.55,W-4,W-4)
    if buegel is not None:
        o+=form(c,cap[1],''.join(fold('%d,-120 %d,-80 %d,-20'%(x*.5,x*.95,x*.9),20,cap,-1 if x<0 else 1) for x in(-70,-38,8,42,74)),5)
    if buegel:
        for sg in(-1,1):
            q='%d,-30 %d,-92 %d,-134 %d,-138'%(sg*(W-6),sg*(W+2),sg*W*.55,sg*6); o+=borte(q,17,ab=17,motiv=lambda x,y,a,i:perle(x,y,6))
        o+=borte('0,-14 -2,-70 0,-136',18,ab=17,motiv=lambda x,y,a,i:perle(x,y,6.3))
        o+=kreis(0,-150,17,GOLD[1],INK,4)+el(D('4,-164 14,-154 10,-138 -4,-136 4,-148'),GOLD[2])+ln('-15,-150 15,-150',INK,2.5)+kreis(-6,-156,4,GOLD[0],w=0)
        o+=form('-4,-166! -5,-176! -14,-176! -14,-185! -5,-185! -5,-196! 5,-196! 5,-185! 14,-185! 14,-176! 5,-176! 4,-166!',GOLD[1],'',3.5)
    b='%d,-34! %d,-22 0,-10 %d,-22 %d,-34! %d,2! %d,14 0,26 %d,14 %d,2!'%(-W-2,-W*.5,W*.5,W+2,W-2,W*.5,-W*.5,-W+2)
    for x,s_,r in((-W*.98,.62*H,-14),(W*.98,.62*H,14),(-W*.52,.82*H,-6),(W*.52,.82*H,6),(0,1.0*H,0)): o+=blatt(x,-24+10*(1-(x/W)**2),s_,r)
    for x in(-W*.76,-W*.27,W*.27,W*.76): y=-26+12*(1-(x/W)**2); o+=form('%f,%f! %f,%f %f,%f! %f,%f %f,%f!'%(x-9,y+6,x-3,y-14,x,y-24,x+3,y-14,x+9,y+6),GOLD[1],'',3.5)+perle(x,y-26,6.5)
    o+=form(b,GOLD[1],fl('%d,-40! %d,40! %d,40! %d,-40!'%(W*.45,W*.35,W+20,W+20),GOLD[2],.55)+ln('%d,-26 0,-2 %d,-26'%(-W,W),GOLD[0],5)+ln('%d,-2 0,20 %d,-2'%(-W,W),GOLD[2],7),5)
    o+=entlang('%d,-15 %d,-3 0,8 %d,-3 %d,-15'%(-W+6,-W*.5,W*.5,W-6),W*.27,lambda x,y,a,i: stein(x,y,10.5,(st,ROT,GRUEN)[i%3] if st!=ROT else (ROT,BLAU)[i%2],a) if i%2==0 else perle(x,y,6.5))
    return o
def szepter(L=640):
    """Spitze bei y=0, Stab nach unten"""
    o=form('-8,120! -8,%d! 8,%d! 8,120!'%(L,L),GOLD[1],fl('2,100! 2,%d! 12,%d! 12,100!'%(L,L),GOLD[2])+ln('-4,110 -4,%d'%L,GOLD[0],3),4.5)
    for y in range(190,L,92): o+=form('-12,%d 0,%d 12,%d 12,%d 0,%d -12,%d'%(y,y-5,y,y+14,y+19,y+14),GOLD[1],fl('3,%d! 3,%d! 20,%d! 20,%d!'%(y-9,y+26,y+26,y-9),GOLD[2]),4)
    o+=form('-7,128! -10,108 -24,96 -15,86 -7,82! 7,82! 15,86 24,96 10,108 7,128!',GOLD[1],fl('3,70! 3,140! 30,140! 30,70!',GOLD[2]),4.5)
    lil='-7,86! -9,66 -34,70 -42,48 -28,36 -20,48 -10,44 -16,22 0,-6 16,22 10,44 20,48 28,36 42,48 34,70 9,66 7,86!'
    o+=form(lil,GOLD[1],fl('3,-10! 3,90! 50,90! 50,20!',GOLD[2],.8)+ink('-6,30 -8,20 -1,6',5,GOLD[0])+ink('-34,58 -36,48 -30,42',5,GOLD[0]),5)
    return o+stein(0,58,11,ROT,0,'r')+perle(0,-10,8)
def lilie(x,y,s,r=0,c=GOLD[1],d=GOLD[2]):
    return g('<path d="%s" fill="%s" stroke="%s" stroke-width="3"/><path d="%s" fill="%s"/>'%(D('0,-24 7,-10 4,2! 13,-6 20,2 14,13 6,8! 5,22! -5,22! -6,8! -14,13 -20,2 -13,-6 -4,2! -7,-10'),c,INK,D('-9,8! 9,8! 9,12! -9,12!'),d),x,y,r,s)
def muster(raum,fn,ab,vers=.5,seed=1):
    q=pts(raum,True); o='';r=0; y=min(p[1] for p in q)
    while y<max(p[1] for p in q):
        x=min(p[0] for p in q)+(ab*vers if r%2 else 0)
        while x<max(p[0] for p in q):
            if drin(x,y,q): o+=fn(x,y)
            x+=ab
        y+=ab*.8; r+=1
    return o
def ranke(x,y,s,c=GOLD[1],d='#7a3d08'):
    """kleines Brokat-Motiv"""
    p='M0 -22C9 -14 9 -6 0 0C-9 -6 -9 -14 0 -22ZM0 0C10 -7 20 -4 22 6C12 10 4 8 0 0ZM0 0C-10 -7 -20 -4 -22 6C-12 10 -4 8 0 0ZM0 2C6 9 5 18 0 24C-5 18 -6 9 0 2Z'
    return g('<path d="%s" fill="%s" stroke="%s" stroke-width="2"/><path d="M14 -16C22 -20 28 -14 25 -8M-14 -16C-22 -20 -28 -14 -25 -8" fill="none" stroke="%s" stroke-width="2.6"/>'%(p,c,d,c),x,y,0,s)
def kette(s,ab=30,pal=GOLD,st=ROT):
    return entlang(s,ab,lambda x,y,a,i: g('<ellipse rx="%s" ry="8.500" fill="%s" stroke="%s" stroke-width="3.4"/><ellipse rx="7" ry="3.400" fill="%s"/><path d="M-9 -4C-4 -8 2 -8 6 -6" stroke="%s" stroke-width="2.4" fill="none"/>'%(f(ab*.47),pal[1],INK,pal[3],pal[0]),x,y,a) if i%3 else stein(x,y,13,st,a,'r'))
def spitze(s,t=34,ab=30,sg=1,b=1):
    """Spitzenkragen/Manschette: Bögen entlang einer Kurve, sg = Seite"""
    q=pts(s); n=len(q)
    def m(x,y,a,i):
        return g('<path d="M%s 0C%s %s %s %s 0 %sC%s %s %s %s %s 0Z" fill="#fff" stroke="%s" stroke-width="2.8"/>'%(f(-ab*.56),f(-ab*.7),f(t*.5),f(-ab*.35),f(t),f(t),f(ab*.35),f(t),f(ab*.7),f(t*.5),f(ab*.56),INK)+'<path d="M0 %sL0 %sM%s %sL%s %sM%s %sL%s %s" stroke="#9aa3b8" stroke-width="2.4"/>'%(f(t*.15),f(t*.62),f(-ab*.28),f(t*.12),f(-ab*.2),f(t*.55),f(ab*.28),f(t*.12),f(ab*.2),f(t*.55))+kreis(0,t*.78,t*.075,'#8d96ac',w=0),x,y,a,1,sg)
    return entlang(s,ab,m)
def feder(s,w,pal=WEISS,seed=2,spitze_=1):
    """Straußenfeder"""
    q=pts(s,False,16); n=len(q)-1; N=nrm(q); rnd=random.Random(seed); A=[];B=[]; 
    pr=[w*(.35+.65*math.sin(min(1,i/n/.55)*math.pi/2)) if i/n<.55 else w*max(.0,math.cos((i/n-.55)/.45*math.pi/2))**.55 for i in range(n+1)]
    st=5; u=[]
    for sg in(1,-1):
        K=[]
        for i in range(0,n+1,st):
            x,y=q[i];nx,ny=N[i];p=pr[i]*.5; j=max(0,i-1); tx,ty=ny*1,-nx*1
            K.append((x+nx*p*sg+tx*p*.25,y+ny*p*sg+ty*p*.25,0)); 
            z=rnd.uniform(.86,.95); K.append((x+nx*p*sg*z+tx*p*.5,y+ny*p*sg*z+ty*p*.5,1))
        u.append(K)
    s2=u[0]+u[1][::-1]; o=fl(s2,pal[1]); inn=''
    inn+=el(band(q,[p*.42 for p in pr],-w*.26),pal[2],.75)
    for i in range(2,n,2):
        x,y=q[i];nx,ny=N[i];p=pr[i]*.5;tx,ty=ny,-nx
        for sg in(1,-1): inn+=ink([(x,y),(x+nx*p*sg*.55+tx*p*.02,y+ny*p*sg*.55+ty*p*.02),(x+nx*p*sg*1.02+tx*p*.5,y+ny*p*sg*1.02+ty*p*.5)],2.6,pal[3],.7 if i%4 else .45,a=.6)
    for i in range(3,n,3):
        x,y=q[i];nx,ny=N[i];p=pr[i]*.5;tx,ty=ny,-nx; inn+=ink([(x-nx*p*.1,y-ny*p*.1),(x+nx*p*.5+tx*p*.05,y+ny*p*.5+ty*p*.05),(x+nx*p*.95+tx*p*.42,y+ny*p*.95+ty*p*.42)],4,pal[0],.9)
    c=nid(); DEFS.append('<clipPath id="%s"><path d="%s"/></clipPath>'%(c,D(s2)))
    return o+'<g clip-path="url(#%s)">%s</g>'%(c,inn)+kontur(s2,4)+ink(q,5,pal[3],.9,a=1)+ink(q,2,pal[0])
def stoff(l,pal,mus=''):
    """Falten, darüber das Muster, darüber noch einmal der Faltenschatten"""
    return ''.join(fold(a,w,pal,sd) for a,w,sd in l)+mus+(''.join(ink(a,w*.5,pal[3],.55,a=.1)+ink(a,w*.2,pal[3],.9,a=.1) for a,w,sd in l) if mus else '')
def arm(x,y,r=0,s=1,h=HAUT,pal=ROT,feld=BLAU,lang=0,aermel=True):
    """Ärmel, Spitzenmanschette und Faust in einem; Stab geht durch x=0"""
    o='' if not aermel else form('-104,56! -150,130 %d,%d! %d,%d! -24,170 -26,96!'%(-205-lang*.3,260+lang,-30-lang*.2,260+lang),pal[1],falten([('-88,72 -116,150 -150,250',22,1),('-56,88 -66,160 -78,250',24,1)],pal),5.5)
    m=entlang('-108,50 -66,70 -26,92',19,lambda x,y,a,i:g(form('-11,6! -13,-14 0,-26 13,-14 11,6!','#fdfcf8',ln('0,4 0,-16','#9aa3b8',2.6)+ln('-6,4 -7,-11','#c3c9d6',2.4),3.4),x,y,a))
    return g(o+m+faust(h)+borte('-112,56 -66,78 -20,102',27,feld=feld,ab=20),x,y,r,s)
def falten(l,pal): return ''.join(fold(a,w,pal,sd) for a,w,sd in l)
def naht(x1,x2,w=20,feld=None):
    """Zierband genau auf der Mittellinie, dreht sich mit der zweiten Hälfte ohne Sprung"""
    n=round((x2-x1)/24)|1
    return borte('%d,710 %d,710'%(x1,x2),w,ab=(x2-x1)/n,motiv=lambda x,y,a,i:perle(x,y,w*.24) if i%2 else stein(x,y,w*.3,ROT if not feld else GOLD,0,'r'),feld=feld)
def Qs(sg,m=500): return lambda s:' '.join('%f,%f%s'%(m+(x-m)*sg,y,'!' if c else '') for x,y,c in P(s))
def haare(l,pal,n=4,ansatz=.55): return ''.join(locke(s,w,pal,n,ansatz=ansatz) for s,w in l)
def krause(s,ab=25,t=27,col='#fdfcf8'):
    """Halskrause aus Röhrenfalten"""
    def m(x,y,a,i):
        c,z=math.cos(math.radians(a)),math.sin(math.radians(a))
        return form([(x+u*c-v*z,y+u*z+v*c,e) for u,v,e in((-ab*.6,-16,1),(-ab*.84,t*.6,0),(0,t,0),(ab*.84,t*.6,0),(ab*.6,-16,1))],col,ink([(x+t*.2*z,y-10),(x-z*t*.7,y+c*t*.75)],6,WEISS[2],1),4)
    return entlang(s,ab,m)
def pelz(s,pal=BRAUNF,seed=2,ab=15):
    """brauner Pelz ohne Schwänzchen"""
    rnd=random.Random(seed);q=pts(s,True);xs=[p[0] for p in q];ys=[p[1] for p in q];o='';y=min(ys)
    cx=(min(xs)+max(xs))/2;cy=min(ys)-160
    while y<max(ys):
        x=min(xs)
        while x<max(xs):
            u,v=x+rnd.uniform(-6,6),y+rnd.uniform(-6,6)
            if drin(u,v,q):
                a=math.atan2(v-cy,u-cx)+rnd.uniform(-.35,.35);L=rnd.uniform(16,28); o+=ink([(u,v),(u+math.cos(a)*L*.5+3,v+math.sin(a)*L*.5),(u+math.cos(a)*L,v+math.sin(a)*L)],3.6,pal[rnd.choice((0,2,3,3))],.85)
            x+=ab
        y+=ab
    A=sum(q[i-1][0]*q[i][1]-q[i][0]*q[i-1][1] for i in range(len(q)));sg=1 if A>0 else -1
    def rand(x,y,a,i):
        a=math.radians(a);nx,ny=math.sin(a)*sg,-math.cos(a)*sg;tx,ty=math.cos(a),math.sin(a)
        return ink([(x,y),(x+nx*4+tx*4,y+ny*4+ty*4),(x+nx*7+tx*9,y+ny*7+ty*9)],4,pal[3],1,a=1)
    return entlang(s,10,rand,True)+form(s,pal[1],o,5)
def zackenkrone(W=96,st=BLAU,n=5,h=92):
    o=''
    for i in range(n):
        t=(i-(n-1)/2)/((n-1)/2); x=t*W*.93; y=-26+12*(1-t*t); H=h*(1-.22*abs(t)); b=W*.24; lean=t*20
        o+=form('%f,%f! %f,%f! %f,%f!'%(x-b,y+12,x+lean,y-H,x+b,y+12),GOLD[1],fl('%f,%f! %f,%f! %f,%f!'%(x+lean*.2,y+14,x+lean,y-H,x+b,y+12),GOLD[2],.85)+ink('%f,%f %f,%f'%(x-b*.45,y,x+lean*.7-3,y-H*.62),5,GOLD[0]),4.5)+stein(x+lean*.22,y-14,8.5,(ROT if i%2 else st),0,'r')+perle(x+lean,y-H-3,8.5)
    b='%f,-34! %f,-22 0,-10 %f,-22 %f,-34! %f,2! %f,14 0,26 %f,14 %f,2!'%(-W-2,-W*.5,W*.5,W+2,W-2,W*.5,-W*.5,-W+2)
    o+=form(b,GOLD[1],fl('%f,-40! %f,40! %f,40! %f,-40!'%(W*.45,W*.35,W+20,W+20),GOLD[2],.55)+ln('%f,-26 0,-2 %f,-26'%(-W,W),GOLD[0],5)+ln('%f,-2 0,20 %f,-2'%(-W,W),GOLD[2],7),5)
    return o+entlang('%f,-15 %f,-3 0,8 %f,-3 %f,-15'%(-W+6,-W*.5,W*.5,W-6),W*.27,lambda x,y,a,i: stein(x,y,10,(st,ROT)[i//2%2],a) if i%2==0 else perle(x,y,6.5))
def armform(pfad,w0,w1,pal,extra=''):
    """Ärmel entlang einer Linie, oben weit (w0), am Handgelenk eng (w1)"""
    q=pts(pfad,False,8);n=len(q)-1;N=nrm(q)
    ws=[w0+(w1-w0)*(i/n)**1.1 for i in range(n+1)]
    def kante(z):
        k=[(x+nx*w/2*z,y+ny*w/2*z,0) for (x,y),(nx,ny),w in zip(q,N,ws)]; k=k[:-1:4]+[k[-1]]
        k[0]=k[0][:2]+(1,);k[-1]=k[-1][:2]+(1,); return k
    fa=''.join(fold([(x+nx*w*o_,y+ny*w*o_) for (x,y),(nx,ny),w in zip(q,N,ws)][a:b],w0*.2,pal,1) for o_,a,b in((.22,1,int(n*.8)),(-.12,int(n*.25),n)))
    return form(kante(1)+kante(-1)[::-1],pal[1],extra+fa,5.5)
def orb(r=52,pal=BLAU):
    e='%f,0 0,%f %f,0 0,%f'%(-r,-r,r,r)
    o=kreis(0,0,r,pal[1],INK,5)+clip(e,fl('%f,%f %f,%f %f,%f %f,0'%(r*.2,-r,r*.5,r*.2,-r*.2,r*1.1,r*1.6),pal[2])+fl('%f,%f %f,%f %f,%f'%(-r*.6,-r*.3,-r*.3,-r*.65,-r*.45,-r*.2),pal[0]))
    o+=borte('%f,4 0,16 %f,4'%(-r,r),15,ab=15,motiv=lambda x,y,a,i:perle(x,y,4.6))+borte('0,%f 6,%f 3,12'%(-r,-r*.4),13,ab=15,motiv=lambda x,y,a,i:perle(x,y,4))
    v=lambda y:-r-y
    return o+form('-6,%f! -7,%f! -24,%f! -24,%f! -7,%f! -7,%f! 7,%f! 7,%f! 24,%f! 24,%f! 7,%f! 6,%f!'%tuple(v(y) for y in(-3,18,16,32,30,48,48,30,32,16,18,-3)),GOLD[1],fl('1,%f! 1,%f! 30,%f! 30,%f!'%(v(60),v(-6),v(-6),v(60)),GOLD[2]),4)+stein(0,v(24),6.5,ROT,0,'r')
def schale(h=HAUT):
    """Hand trägt eine Kugel von unten; Kugelmitte bei 0,-46; Handgelenk unten"""
    o=finger('-14,50 -40,26 -46,-6',17,h)
    o+=form('-34,30 -6,18 30,18 46,34 40,62 26,84 24,122! -18,122! -22,86 -36,58',h[1],fl('20,20! 50,20! 50,90! 20,130! 6,130! 14,80',h[2],.85)+fl('-24,36 -4,28 6,44 -14,60',h[0],.8),4.5)
    return o+finger('34,46 50,26 50,-2',14,h)+finger('24,44 34,20 33,-8',15,h)+finger('10,42 14,18 14,-9',15,h)
def manschette(x,y,r,w=92,feld=BLAU,s=1):
    m=entlang('%f,-2 0,8 %f,-2'%(-w*.46,w*.46),18,lambda x,y,a,i:g(form('-11,6! -13,-14 0,-26 13,-14 11,6!','#fdfcf8',ln('0,4 0,-16','#9aa3b8',2.6),3.4),x,y,a))
    return g(m+borte('%f,4 0,14 %f,4'%(-w/2,w/2),26,feld=feld,ab=20),x,y,r,s)
def spiegel():
    o=form('-9,90! -8,250! 8,250! 9,90!',GOLD[1],fl('2,80! 2,260! 14,260! 14,80!',GOLD[2]),4.5)+kreis(0,254,12,GOLD[1],INK,4)
    e='-62,0 -44,-70 0,-94 44,-70 62,0 44,70 0,94 -44,70'
    o+=entlang(e,31,lambda x,y,a,i:g(form('-15,4! -14,-10 0,-20 14,-10 15,4!',GOLD[1],fl('2,-20! 2,6! 20,6! 20,-20!',GOLD[2]),3.6),x,y,a),True)
    o+=form(e,GOLD[1],ln('-52,-4 -38,-60 0,-80',GOLD[0],5),5)
    i='-46,0 -32,-54 0,-74 32,-54 46,0 32,54 0,74 -32,54'
    return o+form(i,'#cfe3f2',fl('-60,30! 20,-90! 46,-60! -40,70!','#f8fdff')+fl('-10,80! 60,-30! 60,90!','#93b2cc'),4)+stein(0,-104,12,ROT,0,'r')+perle(0,104,8)
def pokal():
    o=form('-7,34! -6,60 -14,70 -14,78 -6,86 -6,112 -36,124 -38,134! 38,134! 36,124 6,112 6,86 14,78 14,70 6,60 7,34!',GOLD[1],fl('3,30! 3,140! 50,140! 50,30!',GOLD[2])+ink('-26,126 -8,120 -3,112',4,GOLD[0]),4.5)+stein(0,74,8,ROT)
    o+=form('-50,-62! -48,-14 -30,24 0,38 30,24 48,-14 50,-62!',GOLD[1],fl('14,-70! 24,0 0,44! 60,44! 60,-70!',GOLD[2])+ink('-38,-52 -36,-14 -22,14',9,GOLD[0]),5)
    o+=borte('-49,-34 0,-24 49,-34',22,feld=ROT,ab=22)+'<ellipse cx="0" cy="-62" rx="50" ry="11" fill="%s" stroke="%s" stroke-width="4.500"/><ellipse cx="0" cy="-61" rx="41" ry="6.500" fill="%s"/>'%(GOLD[0],INK,WEIN[1])
    return o+entlang('-32,4 0,22 32,4',17,lambda x,y,a,i:perle(x,y,6))
def faecher(R=170,n=9,pal=WEISS,a0=-62,a1=62,deko=ROT):
    o='';st=(a1-a0)/n;b=math.radians(st*.62)
    X=lambda r,t:(r*math.sin(t),-r*math.cos(t),1)
    for i in range(n):
        a=a0+st*(i+.5)
        o+=g(form([X(36,-b),X(R*.98,-b),(0,-R*1.07,0),X(R*.98,b),X(36,b)],pal[1],fl([(0,-20,1),(0,-R*1.1,1),X(R*1.1,b*1.4),X(20,b*1.4)],pal[2],.8)+ln('0,-40 0,%f'%-R,GOLD[2],3)+stein(0,-R*.74,13,deko,0,'r')+perle(0,-R*.9,6)+perle(0,-R*.55,5),4.2),0,0,a)
    o=''.join(ln([(0,0),X(60,math.radians(a0+st*(i+.5)))[:2]],INK,9)+ln([(0,0),X(60,math.radians(a0+st*(i+.5)))[:2]],GOLD[2],4.5) for i in range(n))+o
    bg=[X(R*.42,math.radians(a0+j*(a1-a0)/12))[:2] for j in range(13)]
    o+=ln(bg,INK,11)+ln(bg,GOLD[1],6)
    return o+kreis(0,0,13,GOLD[1],INK,4)+form('-10,0! -13,70 0,84 13,70 10,0!',GOLD[1],fl('2,-4! 2,90! 20,90! 20,-4!',GOLD[2]),4.5)
def falke():
    """sitzt, Blick nach links; Füße bei 0,96"""
    G=('#cfd6e2','#6d7a90','#424c62','#1d2333')
    o=form('8,70! 30,170! 44,196! 58,186! 40,60!',G[2],ln('24,90 46,186',G[0],3)+ln('34,140 52,136',INK,3)+ln('38,160 58,156',INK,3),4.5)
    o+=form('-14,-100 14,-104 34,-84 44,-40 46,20 32,72 6,96 -18,80 -34,34 -34,-24 -26,-70','#f6efe2',''.join(ink('%f,%f %f,%f'%(-28+x*13+(y%2)*6,-46+y*17,-26+x*13+(y%2)*6,-34+y*17),6,G[2],.95,a=.6) for y in range(8) for x in range(4))+fl('20,-90! 10,0 0,100! 60,100! 60,-90!','#d9cdb8',.7),5)
    o+=form('8,-66 34,-58 52,-14 54,50 44,120! 32,150! 22,110 10,60 -2,4',G[1],''.join(ink(a,4,G[3],.9) for a in('8,10 24,16 48,14','10,36 26,44 52,40','16,64 30,72 52,66','22,60 30,100 34,140','36,60 40,96 40,126'))+ink('16,-50 34,-36 42,0',9,G[0])+fl('40,-60! 40,60 36,160! 70,160! 70,-60!',G[2],.7),5)
    o+=form('-44,-94! -30,-118 -4,-130 22,-118 32,-92 20,-72 -6,-72 -28,-76',G[1],fl('-46,-92! -26,-100 -12,-84 -4,-66! -40,-64!','#f6efe2')+fl('-20,-96 -12,-94 -14,-70 -20,-72',G[3])+ink('-14,-120 8,-118 20,-102',7,G[0]),5)
    o+=form('-42,-104! -60,-98 -64,-80! -52,-84 -40,-84!',GOLD[1],fl('-52,-104! -70,-100! -70,-74! -54,-88!',G[2]),3.8)+kreis(-22,-101,8.5,GOLD[1],INK,3)+kreis(-23,-101,4.4,'#120c10',w=0)+kreis(-25,-103,1.6,'#fff',w=0)
    for x in(-14,8): o+=finger('%d,84 %d,98 %d,108'%(x,x-2,x-9),9,GOLD)+finger('%d,84 %d,98 %d,109'%(x,x+3,x+5),9,GOLD)
    return o
def laute():
    """Achse nach oben (−y), Deckenmitte bei 0,0"""
    H=('#f7d9a0','#dba85c','#a56a26','#5c3209')
    o=form('-13,-120! -11,-420! 11,-420! 13,-120!',BRAUNF[2],ln('-6,-130 -5,-416',BRAUNF[1],4)+''.join(ln('-14,%d 14,%d'%(y,y),GOLD[1],3) for y in range(-400,-130,34)),4.5)
    o+=form('-13,-412! -30,-440 -40,-500! -14,-508! 14,-440 13,-412!',BRAUNF[1],fl('0,-420! -14,-510! 20,-510! 20,-410!',BRAUNF[2]),4.5)+''.join(kreis(-44+i*4,-494+i*17,6,GOLD[1],INK,2.6)+kreis(-6+i*5,-486+i*16,6,GOLD[1],INK,2.6) for i in range(4))
    o+=form('0,-150 26,-124 66,-66 96,4 88,72 48,112 0,122 -48,112 -88,72 -96,4 -66,-66 -26,-124',BRAUNF[1],'',6)
    o+=form('0,-140 24,-116 60,-62 87,4 80,66 44,102 0,111 -44,102 -80,66 -87,4 -60,-62 -24,-116',H[1],fl('30,-140! 60,0 30,120! 110,120! 110,-140!',H[2],.55)+zwischen('-60,-40 -70,20 -56,80','-24,-90 -30,10 -24,100',5,2.4,H[2],.8)+ink('-50,-54 -74,10 -62,60',8,H[0]),3.5)
    o+=kreis(0,-34,29,BRAUNF[3],INK,4)+entlang('-29,-34 0,-63 29,-34 0,-5',11,lambda x,y,a,i:kreis(x,y,4.4,GOLD[1],INK,1.8),True)+g('<path d="M0 -22V22M-22 0H22M-15 -15L15 15M15 -15L-15 15" stroke="%s" stroke-width="3.600"/><circle r="11" fill="none" stroke="%s" stroke-width="3.400"/>'%(H[1],H[1]),0,-34)
    o+=form('-40,66! 40,66! 44,80! -44,80!',BRAUNF[2],'',4)
    return o+''.join(ln('%f,72 %f,-420'%(x*1.7,x*.62),'#fff7e0',1.8)+ln('%f,72 %f,-420'%(x*1.7+1.6,x*.62+1.2),INK,.9,.7) for x in(-14,-8.5,-3,3,8.5,14))
def rapier():
    o=form('-7,190! -6,-150 0,-176! 6,-150 7,190!',STAHL[1],fl('0,-190! 0,200! 20,200! 20,-160!',STAHL[2])+ln('-3,-150 -3,190','#fff',2.4),4.5)
    o+=form('-8,190! -8,330! 8,330! 8,190!',SCHWARZ[1],''.join(ln('-12,%d 12,%d'%(y,y-7),GOLD[1],3) for y in range(204,330,13)),4.5)
    o+=ln('-60,196 60,196',INK,14)+ln('-60,196 60,196',GOLD[1],8)+kreis(-62,196,9,GOLD[1],INK,3.6)+kreis(62,196,9,GOLD[1],INK,3.6)
    o+=form('-40,196! -30,172 0,162 30,172 40,196! 30,214 0,222 -30,214',GOLD[1],fl('6,150! 6,230! 50,230! 50,150!',GOLD[2])+ink('-28,190 -16,178 -2,174',5,GOLD[0]),5)+entlang('-30,200 0,210 30,200',12,lambda x,y,a,i:perle(x,y,4.6))
    o+=ln('38,200 58,262 10,322',INK,12)+ln('38,200 58,262 10,322',GOLD[1],6.5)
    return o+form('0,322 17,332 17,350 0,360 -17,350 -17,332',GOLD[1],fl('3,310! 3,370! 30,370! 30,310!',GOLD[2]),4.5)
def bogen():
    q=pts('10,-306 44,-262 26,-160 0,-50 0,50 26,160 44,262 10,306'); n=len(q)-1; ws=[7+13*math.sin(math.pi*i/n)**.6 for i in range(n+1)]
    o=ln('10,-306! 70,0! 10,306!',INK,3.6)+ln('10,-306! 70,0! 10,306!','#f3e6c4',1.6)
    o+=el(band(q,[w+6 for w in ws]),INK)+el(band(q,ws),BRAUNF[1])+el(band(q,[w*.4 for w in ws],-2),BRAUNF[2])+el(band(q,[w*.22 for w in ws],4),BRAUNF[0])
    for y in(-60,60): o+=borte('-12,%d 14,%d'%(y,y),14,ab=9,motiv=lambda x,y,a,i:perle(x,y,3.4))
    return o+form('-13,-50! 13,-50! 13,50! -13,50!',ROT[2],''.join(ln('-14,%d 14,%d'%(y,y-8),GOLD[1],3) for y in range(-50,60,13)),4.5)
def schild(r=128,pal=ROT):
    e='%f,0 0,%f %f,0 0,%f'%(-r,-r,r,r)
    o=kreis(0,0,r,GOLD[1],INK,6)+clip(e,fl('%f,%f %f,%f %f,%f %f,%f'%(r*.3,-r,r*.95,0,r*.2,r,r*1.5,r*.5),GOLD[2]))
    o+=entlang('%f,0 0,%f %f,0 0,%f'%(-r*.9,-r*.9,r*.9,r*.9),24,lambda x,y,a,i:kreis(x,y,6,GOLD[0],INK,2.6),True)
    k=r*.79; e2='%f,0 0,%f %f,0 0,%f'%(-k,-k,k,k); C=lambda a,l=1:(l*k*math.cos(a),l*k*math.sin(a))
    inn=''.join(fl([(0,0,1),C(j*math.pi/8,1.2)+(1,),C((j+1)*math.pi/8,1.2)+(1,)],STAHL[1] if j%2 else STAHL[0]) for j in range(16))+''.join(ln([(0,0),C(j*math.pi/8)],INK,2.6) for j in range(16))+fl('%f,%f %f,0 0,%f %f,%f'%(k*.4,-k,k*.8,k,k*1.4,k),STAHL[2],.5)
    o+=kreis(0,0,k,STAHL[1],INK,5)+clip(e2,inn)
    return o+form('0,%f! %f,0! 0,%f! %f,0!'%(-r*.52,r*.42,r*.52,-r*.42),GOLD[1],'',5)+form('0,%f! %f,0! 0,%f! %f,0!'%(-r*.38,r*.3,r*.38,-r*.3),pal[1],fl('0,%f! %f,0! 0,0!'%(-r*.4,r*.32),pal[0])+fl('0,%f! %f,0! 0,0!'%(r*.4,r*.32),pal[2]),3.6)
def rolle():
    PG=('#fffaea','#f2e3bd','#cbb07a','#8a6c38')
    o=form('-26,-118! -26,112! 26,112! 26,-118!',PG[1],fl('6,-130! 6,120! 40,120! 40,-130!',PG[2],.8)+ink('-15,-104 -15,100',9,PG[0],a=.7,b=.7)+ink('10,-110 12,0 10,106',2.4,PG[3],a=.7,b=.7),5)
    for y in(-118,112): o+='<ellipse cx="0" cy="%d" rx="26" ry="9" fill="%s" stroke="%s" stroke-width="4"/>'%(y,PG[0],INK)+ln('-14,%d 2,%d 14,%d 2,%d -5,%d'%(y,y-4,y,y+3,y),PG[3],2.4)
    return o
