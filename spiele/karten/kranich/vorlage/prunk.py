"""Asse und Rückseite"""
from kopf import *
import zeichen as z
LACK='#0d1226'; LACK2='#1b2448'
def kranich(gold=False):
    """fliegender Kranich, Kopf nach links, Flügel nach oben und hinten, um (0,0); etwa 460 breit"""
    W=GOF; o=''; SP=FO if gold else INK; HA=FO if gold else NACHT[1]   # Federspitzen und Hals
    def fluegel(basis,ln_,w0,w1,n,L1,L2,pal,spitz):
        """Schwungfedern: Fächer von w0 bis w1 (Grad), Längen L1..L2"""
        s=''
        for i in range(n):
            t=i/(n-1); a=math.radians(w0+(w1-w0)*t); L_=L1+(L2-L1)*math.sin(t*math.pi*.62); x,y=basis[0]+(ln_[0])*t,basis[1]+ln_[1]*t
            ex,ey=x+L_*math.cos(a),y+L_*math.sin(a); nx,ny=-math.sin(a),math.cos(a); b=19+7*t
            q=[(x-nx*b*.6,y-ny*b*.6,1),(x+(ex-x)*.6-nx*b,y+(ey-y)*.6-ny*b,0),(ex-nx*3,ey-ny*3,1),(x+(ex-x)*.75+nx*b*.9,y+(ey-y)*.75+ny*b*.9,0),(x+nx*b*.6,y+ny*b*.6,1)]
            c=clip(q,'<circle cx="%s" cy="%s" r="%s" fill="%s"/>'%(f(ex),f(ey),f(L_*.36),spitz)+(ink([(ex+(x-ex)*.03-nx*b*.3,ey+(y-ey)*.03-ny*b*.3),(ex+(x-ex)*.2-nx*b*.62,ey+(y-ey)*.2-ny*b*.62),(ex+(x-ex)*.36-nx*b*.9,ey+(y-ey)*.36-ny*b*.68)],3,'#6a74a0',.9) if spitz==INK else '')) if spitz else ''
            s+=fl(q,pal[1])+c+kontur(q,4.6)+ink([(x+(ex-x)*.15,y+(ey-y)*.15),(x+(ex-x)*.55,y+(ey-y)*.55),(x+(ex-x)*.9,y+(ey-y)*.9)],2.2,W[2] if 1 else W[3],.8)
        return s
    # hinterer Flügel
    o+=fluegel((-10,-10),(70,-30),-118,-62,8,170,225,(W[0],'#e8dfca',W[2],W[3]),SP)
    # Schwanz und Beine
    for a in(4,12): o+=ink('120,%d 220,%d 330,%d'%(20+a,40+a,52+a*1.6),9,ZIN[2],a=.8,b=.5)
    for i,a in enumerate((26,14,2,-8)): o+=g(form('0,-9! 60,-20 120,0! 60,16 0,10!',INK if i%2 and not gold else HA,'',4),110,14,a)
    # Rumpf und Hals
    k='-60,-20 -110,-46 -150,-86 -186,-112 -222,-112 -240,-96! -214,-88 -188,-84 -168,-50 -128,-6 -70,34 0,52 80,46 140,24 120,-10 50,-34 -10,-36'
    o+=form(k,W[1],bok(k,'#b9c4d2','u',.7,.45)+fl('-60,-34! -110,-56 -150,-92 -186,-116! -214,-90! -190,-78 -170,-46 -130,0 -84,24!',HA)+ink('-226,-100 -190,-98 -160,-62 -118,-16',3,GRAV if gold else NACHT[0])+''.join(ink('%d,%d %d,%d'%(x,y,x+26,y+8),2.4,W[3]) for x,y in((-20,24),(20,30),(60,26),(0,6),(40,10),(80,8))),5.4)
    o+=form('-198,-114 -222,-118 -240,-104 -236,-94! -214,-94 -198,-102',W[1],'',4)+form('-200,-116! -218,-124 -236,-112 -226,-106 -208,-106!',ZIN[1],'',3.4)+form('-236,-107! -270,-98 -306,-84! -268,-88 -236,-94!',FO,ink('-240,-100 -270,-94 -300,-85',2,GRAV),3.8)+kreis(-219,-104,4.6,INK,w=0)
    # vorderer Flügel
    o+=fluegel((-34,-6),(104,14),-104,4,11,190,262,W,SP)
    o+=form('-56,-6 -40,-44 0,-66 52,-58 96,-24 100,14 60,18 0,22 -44,18',W[1],''.join(ln('%d,%d %d,%d %d,%d'%(x-16,y-6,x,y+8,x+16,y-6),W[3],2.4,.8) for x,y in((-30,-10),(2,-14),(34,-14),(66,-8),(-14,-30),(18,-36),(50,-32),(-12,6),(20,4),(52,6),(80,6),(10,-52))),5)
    return o
def rueckseite():
    o='<rect x="-10" y="-10" width="1020" height="1440" fill="%s"/>'%LACK
    k=(-20,-20,1020,1440); r=50
    ob=lambda c2,c1:''.join('<circle r="%s" fill="%s" stroke="%s" stroke-width="%s"/>'%(f(r*a),c2,c1,w) for a,w in((.985,5.4),(.70,3.6),(.42,3.6),(.13,3)))
    # Wellen: obere Hälfte nach oben, untere gedreht
    h=seigaiha((-20,60,1020,760),r,FO,LACK2); b=baustein(ob(LACK,FO)); w='';y=40;zz=0
    while y<=745:
        x=0 if zz%2 else r
        while x<=1000: w+=b(x,y); x+=2*r
        y+=r*.5; zz+=1
    DEFS.append('<clipPath id="oh"><path d="M-10 -10H1010V710H-10Z"/></clipPath><g id="hw"><g clip-path="url(#oh)">%s</g></g>'%w)
    o+='<use href="#hw"/><use href="#hw" transform="rotate(180 500 710)"/>'
    o+=''.join('<path d="M-10 -10H1010V1430H-10Z" fill="%s"/>'%grad(LACK,*v,.9,.42) for v in((0,0,0,1),(0,1,0,0)))
    # Medaillon
    R=356
    bl=''.join(g(form('-62,0! -58,-44 -30,-66 0,-52! 30,-66 58,-44 62,0! 0,14',FO,ln('-42,-6 -38,-32 -22,-44 0,-34! 22,-44 38,-32 42,-6',GRAV,3),5,LACK),500+(R-8)*math.sin(t),710-(R-8)*math.cos(t),math.degrees(t),1.1) for t in [i*math.pi/9 for i in range(18)])
    o+=kreis(500,710,R+66,LACK,w=0)+bl+kreis(500,710,R+4,FO,LACK,6)+kreis(500,710,R-16,LACK,LACK,0)+kreis(500,710,R-26,FO,w=0)+kreis(500,710,R-31,'#111a3a',w=0)
    o+=hauch(500,710,300,300,'#2c4680',.75)
    kr=kranich(True)
    ein='<g transform="translate(500 710)">%s</g>'
    v=g(kr,24,-112,-8,1.04)
    o+=clip('M%s 710A%s %s 0 1 1 %s 710A%s %s 0 1 1 %s 710Z'%(500-R+31,R-31,R-31,500+R-31,R-31,R-31,500-R+31),ein%(v+'<g transform="rotate(180)">%s</g>'%v+wolke([(-150,60,-13,13),(-60,150,13,13)],3.4,(5,),False)))
    s='<g transform="scale(.1)">'+o+'</g>'
    q=lambda i,w_,c:'<rect x="%s" y="%s" width="%s" height="%s" rx="%s" fill="none" stroke="%s" stroke-width="%s"/>'%(i,i,100-2*i,142-2*i,13-i,c,w_)
    s+='<path d="M-1 -1H101V143H-1ZM13 2.400A10.600 10.600 0 0 0 2.400 13V129A10.600 10.600 0 0 0 13 139.600H87A10.600 10.600 0 0 0 97.600 129V13A10.600 10.600 0 0 0 87 2.400Z" fill="%s"/>'%LACK+q(2.4,1.3,FO)+q(4.35,3.1,LACK)+q(5,.55,FO)
    return s
def scheibe(farbe,R=385,inner='',rand=FO):
    k='M%s 710A%s %s 0 1 1 %s 710A%s %s 0 1 1 %s 710Z'%(500-R,R,R,500+R,R,R,500-R)
    b_=26 if rand==FO else 10.5
    return kreis(500,710,R+b_+4.5,INK,w=0)+kreis(500,710,R+b_,rand,w=0)+kreis(500,710,R+3,INK,w=0)+kreis(500,710,R-1,farbe,w=0)+clip(k,inner)
def pracht(fa,motiv,s=300,y=710):
    """großes Farbzeichen mit Goldrand und Wappen"""
    c=z.FARBE[fa]; p=lambda col,st,w:z.pip(fa,500,y,s,False,col,' stroke="%s" stroke-width="%s" stroke-linejoin="round"'%(st,round(w*24/s,3)))
    i=nid('p'); DEFS.append('<clipPath id="%s">%s</clipPath>'%(i,z.pip(fa,500,y,s,False,'#000')))
    return p(INK,INK,40)+p(FO,FO,29)+p(INK,INK,9)+z.pip(fa,500,y,s,False,c)+'<g clip-path="url(#%s)">%s</g>'%(i,motiv)
def schlange(s,breite,schuppe,bauch,ab=24,n=6,w=6.5,von=.0,bis=1):
    """langer Leib: Schuppenreihen quer, Bauchplatten an der Innenseite. breite(t) = Dicke, bauch=(Farben, Anteil, Seite)"""
    q=pts(s,False,26); N=nrm(q); m=len(q)-1; L=[0]
    for i in range(1,m+1): L.append(L[-1]+math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]))
    B=[breite(l/L[-1]) for l in L]; A=[(x+nx*b/2,y+ny*b/2) for (x,y),(nx,ny),b in zip(q,N,B)]; C=[(x-nx*b/2,y-ny*b/2) for (x,y),(nx,ny),b in zip(q,N,B)]
    um=poly(A+C[::-1]); o=el(um,schuppe[1]); sd=bauch[2]; inn=''
    def ort(l,v):
        l=max(0,min(L[-1]-.01,l)); j=0
        lo,hi=0,m
        while hi-lo>1:
            j=(lo+hi)//2
            if L[j]<=l: lo=j
            else: hi=j
        t=(l-L[lo])/((L[hi]-L[lo]) or 1); x=q[lo][0]+(q[hi][0]-q[lo][0])*t; y=q[lo][1]+(q[hi][1]-q[lo][1])*t; nx,ny=N[lo]; b=B[lo]+(B[hi]-B[lo])*t
        return x+nx*b*v*sd,y+ny*b*v*sd,math.degrees(math.atan2(q[hi][1]-q[lo][1],q[hi][0]-q[lo][0])),b
    l=0;z_=0
    while l<L[-1]:
        b=ort(l,0)[3]; r=max(6,b*(1-bauch[1])/n*.62)
        for k in range(n+1):
            v=.5-(1-bauch[1])*(k+(.5 if z_%2 else 0))/n
            x,y,a,_=ort(l,v); inn+=schuppe[0](x,y,a,r,z_,k)
        l+=max(7,r*1.05); z_+=1
    # Bauchplatten
    e=.5-(1-bauch[1]); P1=[ort(L[-1]*i/90,-.52) for i in range(91)]; P2=[ort(L[-1]*i/90,e) for i in range(91)]
    if bauch[1]:
        inn+=el(poly([p[:2] for p in P1]+[p[:2] for p in P2][::-1]),bauch[0][1]); l=0
        while l<L[-1]:
            a_,b_,c_=ort(l,-.5),ort(l+ab*.35,(e-.5)/2),ort(l,e); inn+=ink([a_[:2],b_[:2],c_[:2]],3.6,bauch[0][3],a=.7,b=.7); l+=max(8,ab*ort(l,0)[3]/140)
        inn+='<path d="M%s" fill="none" stroke="%s" stroke-width="4.500"/>'%('L'.join('%s %s'%(f(p[0]),f(p[1])) for p in P2),INK)
    c=nid(); DEFS.append('<clipPath id="%s"><path d="%s"/></clipPath>'%(c,um))
    return o+'<g clip-path="url(#%s)">%s</g>'%(c,inn)+'<path d="%s" fill="none" stroke="%s" stroke-width="%s" stroke-linejoin="round"/>'%(um,INK,w),ort,L[-1],(A,C)
def goldschuppe(x,y,a,r,i,k):
    return '<g transform="translate(%s %s) rotate(%s)"><path d="M%s %sA%s %s 0 0 1 %s %sZ" fill="FOLIE" stroke="%s" stroke-width="2.500"/></g>'%(f(x),f(y),f(a),f(-r*.2),f(-r),f(r*1.15),f(r),f(-r*.2),f(r),GRAV)
def drachenkopf():
    """Blick nach links, Augen bei (0,-30)"""
    o=''
    # Mähne
    for s,w,pal in(('60,-30 130,-90 190,-100 262,-60',62,KIE),('70,0 150,-50 210,-40 286,10',66,BLAU),('70,30 140,0 200,20 270,80',64,KIE),('70,60 120,50 170,80 226,150',60,BLAU),('60,84 90,90 120,120 150,190',52,KIE),('74,10 120,-10 170,-4 226,36',40,KIE),('70,50 110,40 150,60 196,112',38,KIE)): o+=zopf(s,w,(pal[0],pal[1],pal[0],INK),4)
    # Hörner
    H_=('#fff4d8','#f3dcaa','#c99a55',INK)
    for dx,dy,k_ in((-34,-4,.86),(6,0,1)): o+=g(ast('38,-104 30,-140 46,-178',13,H_,False,.2)+ast('86,-148 128,-140 156,-150',12,H_,False,.2)+ast('26,-52 46,-110 96,-154 128,-214',25,H_,False,.18),dx,dy,0,k_)
    # Unterkiefer, Rachen
    o+=form('60,30! 0,30 -70,40 -130,48! -100,78 -20,86 50,80!',ZIN[2],fl('-90,64! -50,44 0,46 40,60! 0,76',ZIN[0]),4)
    o+=form('70,60! 20,56 -40,70 -100,70 -138,54! -158,66 -150,92 -110,104 -40,108 30,110 90,100!',KIE[1],fl('-150,84! -60,96 90,86! 90,120! -150,120!',OCK[0])+ink('-150,84 -60,94 80,86',3.4,INK),6)
    for x,y in((-126,58),(-100,68),(-72,70),(-44,68),(-18,62)): o+=form(V_('-9,6! 0,-20! 9,6!',x,y),GOF[1],'',3.4)
    # Bart
    for s in('-100,104! -120,140 -160,150! -140,164 -96,150 -70,108!','-50,108! -60,150 -100,176! -60,176 -24,146 -10,110!'): o+=form(s,KIE[1],bok(s,KIE[0],'u',.8,.6),4.6)
    # Oberkopf
    k='90,-50 40,-84 0,-72 -30,-52 -70,-48 -100,-66 -136,-70 -164,-46 -172,-14 -156,10! -120,16 -90,8 -50,22 -10,34 40,40! 90,60 110,10'
    o+=form(k,KIE[1],bok(k,KIE[0],'o',.7,.6)+bok(k,KIE[3],'r',.7,.4)+fl('-172,-6! -120,-2 -60,6 0,18 40,26! 40,60! -172,40!',OCK[0])+ink('-168,-4 -120,0 -60,8 0,20 40,28',3.6,INK)+falten(['-60,-46 -70,-30 -66,-14','-84,-54 -94,-36 -92,-18','60,-40 76,-10 70,24'],4,KIE[3]),6.5)
    for x,y,h in((-148,14,26),(-120,18,18),(-92,14,18),(-64,20,18),(-38,28,18),(-12,34,16)): o+=form(V_('-9,-6! 0,%d! 9,-6!'%h,x,y),GOF[1],'',3.4)
    o+=form('-160,-40 -150,-60 -126,-60 -120,-42 -136,-32',KIE[0],ink('-150,-44 -140,-50 -130,-44',7,INK,a=.7,b=.7),4.4)
    # Auge
    o+=form('-34,-24! -16,-46 14,-46 32,-26! 10,-12 -16,-12',FO,'<ellipse cx="-4" cy="-28" rx="6.500" ry="14" fill="%s"/>'%INK,5)+form('-46,-34! -30,-66 10,-78 52,-60! 40,-44 10,-52 -14,-46',ZIN[1],falten(['-20,-52 0,-66 20,-66'],4,ZIN[0]),5)
    o+=form('56,-8! 90,-40 124,-40! 110,-14 120,14! 90,16 62,14!',KIE[0],falten(['66,0 86,-16 106,-28'],4,KIE[3]),5)
    return o
def V_(s,dx,dy): return ' '.join('%s,%s%s'%(f(x+dx),f(y+dy),'!' if c else '') for x,y,c in P(s))
def barte(s,w=11):
    """goldener Bartfaden"""
    q=pts(s); n=len(q)-1; ws=[w*(1-i/n)**.7+1.5 for i in range(n+1)]; return el(band(q,[v+7 for v in ws]),INK)+el(band(q,ws),FO)
def tatze(x,y,r,s=1,pal=KIE):
    """Drachenklaue mit drei Zehen, zeigt nach links"""
    o=''
    for a,b in(('-10,-24 -50,-50 -92,-40',(-92,-40,-20)),('-20,0 -70,-6 -108,8',(-108,8,10)),('-10,24 -50,40 -84,58',(-84,58,30))):
        x_,y_,w_=b; o+=ln(a,INK,37)+g(form('6,-15! -30,-12 -54,10! -26,14 4,14!',GOF[1],'',5),x_,y_,-w_)+ln(a,pal[1],28)+ln(V_(a,-1,-5),pal[0],6)
    return g(o+form('30,-40 -20,-34 -34,0 -20,34 30,40 60,0',pal[1],bok('30,-40 -20,-34 -34,0 -20,34 30,40 60,0',pal[0],'l',.7,.7),0),x,y,r,s)
def tigerkopf():
    """von vorn, leicht gesenkt, um (0,0)"""
    o=''
    for sg in(-1,1):
        q=lambda s:' '.join('%s,%s%s'%(f(sg*x),f(y),'!' if c else '') for x,y,c in P(s))
        o+=form(q('-138,-70! -176,-110 -178,-160 -140,-176 -96,-156 -60,-120!'),FO,fl(q('-130,-86! -156,-116 -154,-146 -130,-152 -100,-136 -84,-114!'),INK)+fl(q('-126,-96! -140,-116 -138,-134 -122,-138 -104,-126 -92,-112!'),ROSA[2]),6.5)
    k='0,-150 -70,-142 -124,-108 -150,-56 -158,-4 -190,24! -166,34 -184,70! -156,74 -162,112! -130,106 -118,136! -90,128 -60,152 0,166 60,152 90,128 118,136! 130,106 162,112! 156,74 184,70! 166,34 190,24! 158,-4 150,-56 124,-108 70,-142'
    i=''
    for sg in(-1,1):
        q=lambda s:' '.join('%s,%s%s'%(f(sg*x),f(y),'!' if c else '') for x,y,c in P(s))
        i+=fl(q('-200,20! -150,20 -110,44 -84,44 -60,30 -20,60! 0,170! -200,170!'),GOF[1])+fl(q('-96,-44 -70,-66 -30,-56 -20,-40 -50,-34 -90,-24'),GOF[1])+hauch(sg*128,60,50,60,'#c9b48c',.45)+fl('-50,100! 50,100! 40,170! -40,170!',GOF[1])
        for s,w in(('-168,-20 -130,-14 -104,2',17),('-176,28 -140,30 -112,46',15),('-168,66 -136,62 -110,72',14),('-140,102 -112,90 -92,92',11),('-120,-104 -92,-92 -76,-72',17),('-78,-138 -58,-112 -50,-88',16),('-150,-62 -118,-54 -98,-38',15)): i+=ink(q(s),w,INK,a=.9,b=0,peak=.3)
    i+=''.join(ink(s,w,INK,a=.2,b=.2,peak=.5) for s,w in(('-34,-118 0,-104 34,-118',12),('-30,-96 0,-82 30,-96',12),('-22,-76 0,-64 22,-76',10)))+ink('0,-142 0,-100 0,-66',10,INK,a=.6)
    o+=form(k,FO,i,7)
    # Nase
    o+=form('-26,-34! -30,10 -40,34 -34,46! 0,40 34,46! 40,34 30,10 26,-34! 0,-24',FO,ink('-20,-20 -24,10 -30,30',3,GRAV)+ink('20,-20 24,10 30,30',3,GRAV),0)
    o+=ink('-24,-34 -28,8 -40,32',5.5,INK,a=.4)+ink('24,-34 28,8 40,32',5.5,INK,a=.4)
    o+=form('-40,36! -20,28 0,32 20,28 40,36! 28,60 0,72 -28,60',ROSA[2],fl('-30,38! 0,40 30,38! 20,46 -20,46',ROSA[0]),5)
    # Maul
    o+=form('-46,96! 0,80 46,96! 34,126 0,134 -34,126',ZIN[2],fl('-24,128! 0,108 24,128!',ZIN[0]),4.5)+''.join(form(V_('-7,-8! 0,%d! 7,-8!'%h,x,y),GOF[1],'',3) for x,y,h in((-34,98,22),(34,98,22)))
    for sg in(-1,1):
        q=lambda s:' '.join('%s,%s%s'%(f(sg*x),f(y),'!' if c else '') for x,y,c in P(s))
        o+=form(q('0,72! -10,92 -44,104 -80,90 -86,60 -60,44 -34,44!'),GOF[1],'',0)+ink(q('0,70 -6,92 -44,106 -80,92'),6,INK,a=.6,b=.3)+''.join(kreis(sg*x,y,3.6,INK,w=0) for x,y in((-44,66),(-60,72),(-48,82),(-66,86)))
        o+=''.join(ink(q(s),3.2,INK,a=.9,b=.1) for s in('-60,68 -120,58 -176,70','-62,78 -120,80 -170,102','-60,88 -110,104 -146,134'))
        o+=form(q('-102,-24! -80,-36 -54,-32 -26,-4! -50,-2 -80,-6'),'#f3e08a',kreis(sg*-60,-20,13.5,KIE[1],w=0)+kreis(sg*-60,-20,7.5,INK,w=0)+kreis(sg*-60-5,-25,3.6,'#fff',w=0),0)+ink(q('-16,6 -40,-24 -72,-38 -112,-32'),13,INK,a=.5,b=.3)+ink(q('-24,-2 -50,2 -80,-4 -104,-22'),5,INK,a=.5,b=.5)
    return o
def pranke(x,y,s=1,r=0):
    k='-60,-70! -74,-10 -70,34 -44,54 0,58 44,54 70,34 74,-10 60,-70!'
    return g(form(k,FO,fl('-80,20! -40,6 0,2 40,6 80,20! 80,70! -80,70!',GOF[1])+ink('-74,-30 -40,-22 -14,-32',14,INK,a=.9,b=0,peak=.3)+ink('74,-6 44,-6 24,-14',13,INK,a=.9,b=0,peak=.3),6.5)+''.join(ink('%d,56 %d,34 %d,18'%(a,a*.95,a*.86),6,INK,a=.8) for a in(-26,0,26))+''.join(form(V_('-6,0! 0,16! 6,0!',a,50),INK,'',0) for a in(-44,-13,13,44)),x,y,r,s)
def ass_h():
    o=wolke([(540,1040,104,42),(680,1040,188,40)],seed=1)+wolke([(-40,320,1232,40),(-40,460,1316,42)],seed=2)
    ri=''.join('<circle cx="500" cy="710" r="%d" fill="none" stroke="%s" stroke-width="2.600"/>'%(r,GRAV) for r in(366,))+streu('115,325! 885,325! 885,1095! 115,1095!',120,lambda x,y,r:'<g opacity=".75">'+kirsche(x,y,26,r.uniform(0,72),mitte=GRAV,rand=GRAV,gold=True)+'</g>',2)
    o+=scheibe(FO,385,ri,GOF[1])
    zw=ast('1010,650 950,560 930,450 880,340',30)+ast('936,470 890,440 850,450',16)
    for x,y,r in((872,332,46),(930,400,54),(846,452,44),(966,500,56),(905,520,42),(948,600,46)): zw+=kirsche(x,y,r,x%72)
    zw+=knospe(872,276,24,-10)
    o+=zw+'<g transform="rotate(180 500 710)">%s</g>'%zw
    kr=kranich()
    def paar(): return g(kr,560,418,-14,-1.12,1.12)
    v=paar(); o+=v+'<g transform="rotate(180 500 710)">%s</g>'%v
    bl=kirsche(500,672,84,0,(FO,FO,'',''),z.ROT,z.ROT,gold=True)+''.join(kirsche(x,y,34,a,(FO,FO,'',''),z.ROT,z.ROT,gold=True) for x,y,a in((410,620,20),(590,620,50),(445,770,10),(555,770,60),(500,826,0)))
    o+=pracht('H',bl,310)
    return o+''.join(bluetenblatt(x,y,r,a) for x,y,r,a in((330,210,17,30),(420,170,14,100),(700,1230,17,200),(600,1270,14,60),(300,560,14,70),(700,866,14,250)))
def ass_d():
    o=wolke([(-40,280,1170,40),(-40,460,1252,42),(-40,620,1334,40)],seed=3)+wolke([(840,1040,520,34),(800,1040,588,34)],seed=4)+wolke([(420,1040,110,44),(340,1040,198,44),(700,1040,286,42)],seed=14)
    wo=''.join('<g opacity=".5">%s</g>'%ln('%d,%d %d,%d %d,%d'%(x,y,x+70,y-16,x+140,y),BLAU[0],5) for x,y in((180,560),(620,980),(340,960),(420,420),(230,820),(660,640)))
    o+=scheibe(BLAU[2],385,hauch(500,710,330,330,BLAU[1],1)+wo+wolke([(100,420,900,28),(100,330,950,24)],innen=(8,),seed=3)+wolke([(600,900,470,26),(680,900,520,24)],innen=(8,),seed=5))
    for x,y,r,a,p in((930,940,54,200,ZIN),(100,600,50,150,OCK),(330,190,46,140,ZIN),(150,1130,60,190,ZIN),(880,870,34,230,OCK),(620,1290,46,170,ZIN),(700,1230,34,200,OCK)): o+=ahorn(x,y,r,a,p)
    # Leib
    leib='322,520 250,600 196,730 226,900 340,1020 500,1072 670,1010 800,870 836,700 800,540 716,440 650,360 640,290'
    br=lambda t:18+128*math.sin(min(1,t/.62)*math.pi/2)**1.2 if t<.62 else 146-30*math.sin((t-.62)/.38*math.pi/2)
    koerper,ort,L_,(A,C)=schlange(leib,br,(goldschuppe,OCK[2]),(ZIN,.27,1),34,5)
    # hintere Klaue, Rückenkamm
    kamm=''; l=20
    while l<L_-40:
        x,y,a,b=ort(l,.5); h=10+b*.16; kamm+=g(form('%s,8! %s,%s! %s,8!'%(f(-h*.7),f(-h*.5),f(-h*1.15),f(h*.6)),KIE[1],'',4.4),x,y,a,1,-1); l+=h*1.05
    o+=ln('360,1010 300,1090 330,1170',INK,80)+ln('360,1010 300,1090 330,1170',KIE[1],67)+ln('350,1010 288,1090 316,1166',KIE[0],9)+tatze(318,1190,-50,.86)
    o+=kamm+koerper
    # Schwanzflamme
    o+=form('330,540! 300,470 340,420! 344,460 366,440 400,436! 380,470 390,490 420,500! 380,520 356,546!',KIE[1],falten(['330,530 330,480 344,440','340,530 360,480 390,450'],4,KIE[0]),5.5)
    # Vorderbein
    o+=ln('800,560 740,590 716,540',INK,84)+ln('800,560 740,590 716,540',KIE[1],71)+ln('790,540 736,566 706,530',KIE[0],9)
    o+=pracht('D',''.join('<path d="M500 %dL%d 710L500 %dL%d 710Z" fill="none" stroke="FOLIE" stroke-width="7"/>'%(710-r*1.24,500+r,710+r*1.24,500-r) for r in(150,))+ahorn(500,716,86,0,(FO,FO,FO,z.ROT),z.ROT),320)
    o+=tatze(706,520,18,.9)
    o+=g(drachenkopf(),630,296,-4,1.04)
    o+=barte('470,276 410,290 376,240 336,214 300,250')+barte('474,290 424,350 442,400 404,450 424,490',10)
    return o
def ass_c():
    o=wolke([(520,1040,94,42),(640,1040,180,42),(820,1040,260,36)],seed=5)+wolke([(-40,220,500,30),(-40,140,552,26)],seed=6)
    o+=scheibe('#c9d6dc',385,hauch(500,560,420,330,'#f4f6f2',1)+bok('100,300! 900,300! 900,1120! 100,1120!',BLAU[0],'u',.8,.6)+form('60,1000! 200,940 340,960 500,930 680,960 820,930 940,980! 940,1120! 60,1120!',GOF[1],bok('60,930! 940,930! 940,1120! 60,1120!','#a9bccb','u',.9,.8),4))
    zw=ast('1010,560 930,470 860,400 760,370',34)+ast('880,420 890,350 950,300',20)
    for x,y,r in((950,300,86),(760,372,84),(870,380,94),(960,450,90),(900,500,70)): zw+=nadeln(x,y,r,0,KIE,True)
    o+=zw
    for x,y,r in((90,900,70),(70,1000,86),(150,1010,60)): o+=nadeln(x,y,r,0,KIE,True)
    o+=form('-10,1080! 80,1040 200,1070 320,1120 470,1130 620,1176 800,1190 1010,1230! 1010,1430! -10,1430!',GOF[1],bok('-10,1040! 1010,1040! 1010,1430! -10,1430!','#a9bccb','u',.9,.8)+falten(['60,1180 180,1160 300,1200','240,1270 360,1250 470,1290','40,1320 140,1300 240,1330','420,1360 520,1330 640,1360'],5,'#8fa3b6'),6)
    # Leib: goldener Bogen um das Zeichen
    def strei(ort,L_,l):
        s=''
        for i,x in enumerate(l):
            k=26 if i%2 else -6; tief=(-.16,.06)[i%2]
            p=[ort(L_*x+k*math.sin(j/6*math.pi),.53+(tief-.53)*j/6)[:2] for j in range(0,7,2)]; s+=ink(pts(p,False,6),(30,24)[i%2],INK,a=.95,b=0,peak=.22)
            p=[ort(L_*(x+.028)+10*j/4,-.22+(.04+.22)*j/4)[:2] for j in range(5)]; s+=ink(p,15,INK,a=.8,b=0,peak=.25)
        return s
    leib='760,930 836,850 838,760 790,620 690,500 530,440 370,480 256,600 220,760 270,900'
    br=lambda t:168+46*math.sin(t*math.pi)+34*t
    k,ort,L_,(A_,C_)=schlange(leib,br,(lambda x,y,a,r,i,k:'',FO),((GOF[0],GOF[1],GOF[2],GOF[2]),.22,1),900,3,7)
    o+=k+clip(poly(A_+C_[::-1]),strei(ort,L_,[.10,.165,.23,.295,.36,.425,.49,.555,.62,.685,.75,.815]))+''.join(ink(z_,7.5,INK,a=1,b=1) for z_ in(A_,C_))
    # Hinterschenkel
    sc='690,850 720,760 800,740 880,800 900,890 860,960 780,980 700,940'
    o+=form('650,985 668,948 740,936 800,950 822,975 780,1000 700,1008',FO,fl('630,970! 690,970 704,1020! 630,1020!',GOF[1]),6.5)+''.join(ink('%d,%d %d,%d'%(660+i*4,978+i*12,686+i*4,980+i*10),5,INK) for i in range(2))
    o+=form(sc,FO,''.join(ink(s,w,INK,a=.9,b=0,peak=.25) for s,w in(('905,800 850,810 790,850',24),('915,860 850,866 806,900',22),('840,735 810,780 766,808',22),('760,740 748,780 724,806',18),('880,930 840,920 810,936',18))),7)
    # Schwanz
    sw='800,930 730,975 640,960 604,900 650,850 700,868'; q=pts(sw); n=len(q)-1
    sw_=el(band(q,[52-10*i/n for i in range(n+1)]),INK)+el(band(q,[39-10*i/n for i in range(n+1)]),FO)
    for i in range(6,n-9,7): sw_+=el(band(q[i:i+3],[41-10*i/n]*3),INK)
    sw_+=el(band(q[-9:],[33]*9),INK)+kreis(q[-1][0],q[-1][1],17,INK,w=0)
    o+=sw_
    # Schulter
    o+=form('190,860 210,760 300,740 390,800 400,920 330,1000 220,980',FO,ink('190,820 250,830 300,860',24,INK,a=.9,b=0,peak=.25)+ink('300,740 310,790 350,820',22,INK,a=.9,b=0,peak=.25),0)
    o+=pracht('C',''.join(flocke(x,y,56,0,FO,12) for x,y in((500,608),(426,722),(574,722)))+ln('500,762 500,800',FO,8),290,690)
    o+=pranke(240,1150,1.1,8)+pranke(470,1156,1.1,-6)
    o+=g(tigerkopf(),352,956,-3,1.06)
    return o+schneefall((130,330,900,640),16,3,12)+schneefall((300,60,900,300),7,8,10)
def karpfen():
    """Koi: Leib als Bogen rechts um das Zeichen"""
    leib='590,1110 684,1036 770,900 798,730 768,560 680,430 560,344 440,304'
    def br(t): return 44+40*t/.2 if t<.2 else 84+110*math.sin(min(1,(t-.2)/.5)*math.pi/2) if t<.78 else 194-80*((t-.78)/.22)**1.6
    rn=random.Random(3)
    def schuppe(x,y,a,r,i,k):
        t=math.sin(x*.0125+1.0)+math.sin(y*.0135+x*.006); c=ZIN[1] if t>.55 else GOF[1] if (i+k)%5<2 else FO
        return '<g transform="translate(%s %s) rotate(%s)"><path d="M%s %sA%s %s 0 0 0 %s %sZ" fill="%s" stroke="%s" stroke-width="3"/></g>'%(f(x),f(y),f(a),f(r*.2),f(-r),f(r*1.2),f(r),f(r*.2),f(r),c,ZIN[3] if c==ZIN[1] else GOF[3] if c!=FO else GRAV)
    return leib,br,schuppe
def ass_s():
    o=wolke([(400,1040,112,42),(720,1040,198,42),(820,1040,280,38),(900,1040,356,34)],seed=7)+wolke([(-40,240,500,32),(-40,170,554,28)],seed=8)
    o+=scheibe(FO,385,''.join('<circle cx="500" cy="710" r="%d" fill="none" stroke="%s" stroke-width="2.600"/>'%(r,GRAV) for r in(366,))+wolke([(80,360,480,26),(80,280,530,22)],innen=(8,),seed=9))
    # hintere Wellen
    o+=form('-10,900! 60,820 120,700 220,640 330,650! 260,690 230,760 260,850 340,920 480,960 610,955 706,985! 690,1060 640,1120 610,1200 600,1300! -10,1300!',BLAU[1],bok('-10,640! 800,640! 800,1300! -10,1300!',BLAU[3],'u',.9,.8)+''.join(ink(s,w,c,a=.4) for s,w,c in(('40,1010 90,840 150,730 250,672',15,BLAU[0]),('90,1060 130,900 180,800 214,730',12,GOF[1]),('160,1080 190,960 240,890 300,920',13,BLAU[0]),('240,1100 330,990 470,1000 620,1010',14,GOF[1]))),7)
    leib,br,sch=karpfen()
    # Rückenflosse
    ko,ort,L_,(A,C)=schlange(leib,br,(sch,GOF[1]),(GOF,.0,1),30,7,7)
    p=[ort(L_*t,.44)[:2] for t in(.36,.45,.54,.63,.72)]; e=[ort(L_*t,.46+h)[:2] for t,h in((.30,.16),(.37,.30),(.46,.36),(.56,.38),(.66,.30))]
    fl_=[(*p[0],1)]+[(*x,0) for x in e]+[(*p[-1],1)]+[(*x,0) for x in p[1:-1][::-1]]
    o+=form(fl_,ZIN[1],bok(fl_,GOF[1],'r',.8,.5)+''.join(ink([ort(L_*(.36+.036*i),.44)[:2],ort(L_*(.31+.036*i),.92)[:2]],5,ZIN[3],a=.8) for i in range(11)),6.5)
    # Bauchflosse
    x,y,a,b=ort(L_*.36,-.36); o+=g(form('0,-10! -60,10 -110,70 -120,120! -70,96 -20,70 20,30!',GOF[1],falten(['-6,0 -60,40 -106,104','4,14 -40,60 -80,90'],4.6,ZIN[1]),6),x,y,0,.9)
    o+=ko
    # Schwanzflosse
    for s,l in(('620,1090! 540,1090 450,1140 370,1240! 450,1226 520,1206 566,1220! 590,1170 616,1146 640,1130!',['600,1110 520,1140 410,1226','616,1124 560,1170 480,1210']),('616,1110! 596,1170 610,1250 660,1320! 676,1250 700,1200 690,1150! 672,1120 650,1080!',['630,1120 636,1200 654,1280','644,1110 670,1170 676,1230'])): o+=form(s,ZIN[1],bok(s,GOF[1],'u',.95,.7)+falten(l,5,ZIN[3]),6)
    o+=form('576,1100! 600,1068 640,1072 668,1110! 650,1140 610,1140',ZIN[1],falten(['600,1120 622,1096 650,1094'],4,ZIN[3]),0)
    # Kopf
    kp='70,-112! 10,-116 -60,-90 -120,-44 -150,-4 -152,18! -136,34 -90,52 -20,72 50,74! 84,20 90,-50'
    kk=form(kp,GOF[1],fl('70,-116! 0,-118 -60,-90 -96,-60! -50,-40 -10,-60 40,-50 80,-60!',ZIN[1])+bok(kp,GOF[3],'u',.5,.4)+ink('66,-104 34,-50 34,20 60,72',7,INK,a=.4,b=.3)+ink('48,-92 18,-46 18,14 40,62',3,GOF[3])+hauch(-20,40,60,30,'#ef8f74',.4),7)
    kk+=kreis(-60,-20,19,FO,INK,5)+kreis(-62,-20,10,INK,w=0)+kreis(-66,-25,4,'#fff',w=0)+form('-152,18! -166,4 -178,14 -172,30 -152,38 -134,34!',ROSA[1],'',5)+ink('-150,18 -130,20 -112,14',4.5,INK,a=.8)+kreis(-126,-22,4.5,INK,w=0)
    kk+=ink('-140,36 -160,70 -196,84',7,INK,a=.9)+ink('-116,44 -124,84 -150,106',7,INK,a=.9)
    x,y,a,b=ort(L_*.985,0); o+=g(kk,x+30,y+20,12,1.0)
    # Brustflosse über dem Zeichen
    o+=pracht('S','<path d="M345 770H655" stroke="FOLIE" stroke-width="0"/>'+''.join(''.join('<path d="M%d %dA%d %d 0 0 1 %d %d" fill="none" stroke="FOLIE" stroke-width="8"/>'%(cx-r,cy,r,r,cx+r,cy) for r in(46,31,16)) for cx,cy in((500,676),(454,724),(546,724),(408,772),(500,772),(592,772))),310,712)
    x,y,a,b=ort(L_*.80,-.22); o+=g(form('10,-20! -20,30 -30,100 -4,160! 30,130 60,90 64,30!',ZIN[1],bok('10,-20! -20,30 -30,100 -4,160! 30,130 60,90 64,30!',GOF[1],'u',.9,.7)+falten(['16,0 0,70 0,140','34,10 30,70 26,120'],5,ZIN[3]),6),x-10,y,10,.95)
    # vordere Welle
    o+=form('-10,1120! 90,1010 190,960 300,1000! 260,1040 270,1110 340,1160 460,1180 560,1200 640,1250! 620,1440! -10,1440!',BLAU[2],bok('-10,900! 700,900! 700,1440! -10,1440!',BLAU[1],'o',.9,.6)+''.join(ink(s,w,c,a=.4) for s,w,c in(('40,1240 100,1110 170,1030 250,1000',14,BLAU[0]),('110,1290 160,1160 210,1090 240,1080',12,GOF[1]),('200,1330 270,1210 400,1220 560,1260',14,BLAU[0]))),7)
    for x,y,r,d in((286,690,58,0),(210,664,40,0),(276,1040,62,0),(190,1000,44,0),(352,730,34,0),(350,1090,40,0)): o+=g(rolle(r),x,y,0,-1,1)
    o+='<g>'+wellen(20,620,1290,56,4)+'</g>'
    o+=''.join(kreis(x,y,r,GOF[1],INK,3) for x,y,r in((330,600,10),(376,640,7),(250,590,8),(400,690,6),(380,1010,9),(330,960,7),(440,1140,8),(398,236,8),(366,214,6),(330,260,7),(120,640,7),(150,600,5)))
    return o
def ass(fa): return '<g transform="scale(.1)">'+{'H':ass_h,'D':ass_d,'C':ass_c,'S':ass_s}[fa]()+'</g>'
