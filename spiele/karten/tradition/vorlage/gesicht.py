"""Gesichter: von vorn und halb zur Seite. Augenlinie bei y=0, Kinn etwa bei 104."""
from stift import *
HAUT=('#ffeed8','#f8d2ab','#e3a27a','#b8683f'); HELL=('#fff6ea','#fde2c8','#eeb797','#c67c5c')
LINIE='#4a1d12'
def auge(cx,cy,w,h,s,iris='#3d6f9e',blick=0,frau=False,lid=1):
    """s=+1: äußerer Winkel rechts"""
    X=lambda a:cx+a*w*s
    aus='%f,%f! %f,%f %f,%f %f,%f! %f,%f %f,%f'%(X(-1),cy+h*.42,X(-.45),cy-h*.72,X(.25),cy-h*.95,X(1),cy-h*.05,X(.5),cy+h*.68,X(-.35),cy+h*.8)
    ix=cx+blick; r=h*.93
    inn='<circle cx="%s" cy="%s" r="%s" fill="%s"/><circle cx="%s" cy="%s" r="%s" fill="#160d10"/>'%(f(ix),f(cy-h*.12),f(r),iris,f(ix),f(cy-h*.12),f(r*.55))
    inn='<path d="%s" fill="none" stroke="#a9b3c4" stroke-width="%s" opacity=".8"/>'%(D('%f,%f %f,%f %f,%f'%(X(-1),cy-h*.3,X(0),cy-h*.75,X(1),cy-h*.5),False),f(h*.5))+'<circle cx="%s" cy="%s" r="%s" fill="#1c1418"/>'%(f(ix),f(cy-h*.12),f(r*1.14))+inn+kreis(ix-r*.36,cy-h*.45,r*.3,'#fff',w=0)
    o=fl(aus,'#fffdf8')+clip(aus,inn)
    ob='%f,%f %f,%f %f,%f %f,%f'%(X(-1.05),cy+h*.45,X(-.45),cy-h*.78,X(.25),cy-h*1.02,X(1.12),cy+h*(-.25 if frau else .05))
    o+=ink(ob,h*(.58 if frau else .5),INK,a=.35,b=.55,peak=.62)
    if frau: o+=ink('%f,%f %f,%f %f,%f'%(X(.6),cy-h*.8,X(1.05),cy-h*.65,X(1.4),cy-h*1.0),h*.3,INK,a=.7)
    o+=ink('%f,%f %f,%f %f,%f'%(X(-.85),cy-h*1.0,X(-.1),cy-h*1.75,X(.95),cy-h*1.05),h*.24*lid,LINIE)   # Lidfalte
    o+=ink('%f,%f %f,%f %f,%f'%(X(-.7),cy+h*.78,X(0),cy+h*1.0,X(.95),cy+h*.15),h*.2,LINIE,.9)
    if not frau: o+=ink('%f,%f %f,%f %f,%f'%(X(-.75),cy+h*1.35,X(-.1),cy+h*1.85,X(.75),cy+h*1.45),h*.18,LINIE,.65)
    return o
def braue(s,w,pal,n=5,seed=3):
    q=pts(s); o=ink(s,w,pal[2],a=.45,b=.0,peak=.35); N=nrm(q); rnd=random.Random(seed); m=len(q)-1
    for i in range(n):
        j=int(m*(.08+.75*i/n)); x,y=q[j]; e=q[min(m,j+max(2,m//5))]; nx,ny=N[j]
        o+=ink([(x+nx*w*.3,y+ny*w*.3),((x+e[0])/2,(y+e[1])/2),(e[0]-nx*w*.35,e[1]-ny*w*.35)],w*.22,pal[0] if i%2 else pal[3],.8)
    return o
def wange(x,y,r,op=.55):
    if '<radialGradient id="wa">' not in ''.join(DEFS): DEFS.append('<radialGradient id="wa"><stop offset="0" stop-color="#e8604a"/><stop offset=".5" stop-color="#ee7d63" stop-opacity=".55"/><stop offset="1" stop-color="#f29a80" stop-opacity="0"/></radialGradient>')
    return '<ellipse cx="%s" cy="%s" rx="%s" ry="%s" fill="url(#wa)" opacity="%s"/>'%(x,y,r,r*.8,op)
ROTL=('#f0988a','#cf3f3c','#8f2226'); ML=('#eb9c86','#cf6a58','#98392f')
def vorn(haut=HAUT,haar=BRAUN,frau=False,iris='#3b5f86',blick=0,alt=0,zorn=0,lippe=None):
    h=haut; o=''; lippe=lippe or (ROTL if frau else ML)
    k='0,-122 -52,-104 -72,-58 -72,-6 -66,34 -50,72 -24,98 0,105 24,98 50,72 66,34 72,-6 72,-58 52,-104' if not frau else '0,-122 -50,-104 -68,-58 -67,-6 -59,34 -40,72 -17,96 0,101 17,96 40,72 59,34 67,-6 68,-58 50,-104'
    s=fl('75,-110! 46,-90 54,-40 52,0 50,30 38,58 20,82 -6,100! 30,120! 90,70!',h[2],.55)+fl('78,-110! 62,-70 63,0 56,40 36,76 10,104! 60,110! 90,40!',h[2])
    s+=fl('-80,-90! -64,-50 -66,0 -60,40 -80,40!',h[2],.6)
    s+=fl('-60,-14 -34,-26 -10,-14 -12,6 -34,-10 -54,2',h[2],.55)+fl('60,-14 34,-26 10,-14 12,6 34,-10 54,2',h[2],.75)
    s+=fl('6,-20! 9,8 17,30 16,40 6,45 0,42! 7,30 4,8',h[2],.9)+fl('-19,38 -14,45 0,49 14,45 19,38 10,56 -10,56',h[2],.55)
    s+=fl('-14,82 0,79 14,82 0,88',h[2],.8)
    s+=wange(-42,32,28)+wange(42,32,28)
    s+=fl('-4,-16 -1,8 0,30 -5,32 -6,8',h[0],.95)+fl('-40,-80 -10,-88 20,-78 8,-52 -26,-54',h[0],.75)+fl('-56,14 -42,10 -30,16 -44,22',h[0],.6)
    s+=zwischen('70,-50 63,-20 62,8','46,-52 50,-20 49,8',4,1.3,LINIE,.3)+zwischen('66,14 58,44 38,74','52,14 45,40 26,64',4,1.4,LINIE,.35)
    o+=form(k,h[1],s,5)
    for z in (-1,1): o+=auge(32*z,0,18 if frau else 17.5,9 if frau else 8.2,z,iris,blick,frau)
    if frau:
        for z in (-1,1): o+=braue('%d,-20 %d,-30 %d,-20'%(11*z,34*z,58*z),5,haar)
    else:
        for z in (-1,1): o+=braue('%d,%d %d,-28 %d,-15'%(9*z,-17+zorn*4,32*z,59*z),9.5,haar)
        if zorn: o+=ink('-4,-22 -6,-14 -4,-8',2.2,LINIE,.8)+ink('5,-22 6,-14 4,-8',2,LINIE,.8)
    o+=ink('-9,-12 -6,8 -9,24 -16,34',2.2,LINIE,.55)+ink('9,-14 8,8 13,26',2.6,LINIE,.65)
    o+=ink('-17,30 -20,38 -12,43 -8,40',3.2,LINIE,a=.4)+ink('17,30 20,38 12,43 8,40',3.4,LINIE,a=.4)+ink('-9,41 0,47 9,41',3,LINIE,a=.3,b=.3,peak=.5)
    if alt: 
        for z in (-1,1): o+=ink('%d,38 %d,50 %d,62'%(22*z,31*z,34*z),2.6,LINIE,.7)+ink('%d,-2 %d,2 %d,10'%(55*z,61*z,64*z),1.8,LINIE,.6)
        o+=ink('-26,-52 0,-57 26,-52',2,LINIE,.55)+ink('-20,-64 2,-68 22,-64',1.8,LINIE,.45)
    b=22 if frau else 24
    o+=mund(0,66,b,lippe,frau)
    return o
def mund(x,y,b,l,frau=False,v=1,laecheln=0):
    """v<1: hintere Hälfte (links) verkürzt"""
    a=-b*v; e=-laecheln; H=1.15 if frau else .85
    ob='%f,%f! %f,%f %f,%f %f,%f %f,%f %f,%f! %f,%f %f,%f'%(x+a,y+e,x+a*.45,y-7*H,x+a*.12,y-9*H,x+b*.05,y-6.5*H,x+b*.2,y-9*H,x+b,y+e,x+b*.4,y+1.5,x+a*.4,y+1.5)
    un='%f,%f %f,%f %f,%f %f,%f'%(x+a*.75,y+1+e*.5,x,y+2,x+b*.75,y+1+e*.5,x+b*.05,y+11*H)
    return fl(un,l[1])+fl('%f,%f %f,%f %f,%f'%(x-b*.25,y+5*H,x+b*.1,y+4*H,x+b*.05,y+8*H),l[0],.9)+fl(ob,l[2] if not frau else l[1])+ink('%f,%f %f,%f %f,%f %f,%f'%(x+a*1.06,y+e*1.2,x+a*.4,y+1,x+b*.4,y+1,x+b*1.08,y+e*1.2),3.6,'#5a1512',a=.5,b=.5,peak=.5)+ink('%f,%f %f,%f %f,%f'%(x+a*.5,y+11*H,x,y+13.5*H,x+b*.55,y+11*H),2.4,LINIE,.8)
def seite(haut=HAUT,haar=BRAUN,frau=False,iris='#3b5f86',blick=-3,alt=0,laecheln=0,lippe=None,ohr=True,nase=1):
    """halb nach links gedreht"""
    h=haut; m=nase; lippe=lippe or (ROTL if frau else ML)
    if frau: k='-6,-122 -44,-104 -58,-64 -61,-28 -57,-8 -60,14 -53,38 -47,54 -43,72 -34,90 -18,99 4,94 28,76 48,48 60,10 66,-50 48,-104'
    else:    k='-6,-122 -46,-104 -60,-64 -64,-28 -59,-9 -63,14 -57,38 -51,56 -46,74 -38,94 -18,106 6,102 36,82 58,50 68,10 70,-50 50,-104'
    s=fl('72,-110! 44,-80 50,-40 46,0 46,26 34,52 10,78 -14,100! 30,124! 90,70!',h[2],.55)+fl('78,-110! 58,-60 60,0 48,42 20,76 -6,104! 60,120! 90,40!',h[2])
    s+=fl('-62,-10 -48,-22 -32,-14 -33,8 -44,-10 -56,2',h[2],.6)+fl('-14,-12 6,-24 28,-13 28,2 8,-11 -10,4',h[2],.7)
    s+=fl('-24,-18! -24,4 -27,24 -20,36 -27,46 -38,46! -34,30 -32,6',h[2],.85)
    s+=fl('-46,44 -34,50 -20,46 -24,58 -40,58',h[2],.6)+fl('-40,83 -28,80 -14,83 -27,89',h[2],.8)
    s+=wange(20,32,30)+wange(-52,30,14,.5)
    s+=fl('-46,-84 -14,-92 14,-80 -4,-54 -38,-54',h[0],.8)+fl('0,14 14,10 28,14 14,22',h[0],.7)+fl('-30,96 -20,93 -8,96 -18,101',h[0],.7)
    s+=zwischen('66,-50 60,-20 58,8','42,-52 46,-20 45,8',4,1.3,LINIE,.3)+zwischen('62,14 46,48 14,82','46,18 32,46 6,68',4,1.4,LINIE,.35)
    o=''
    if ohr: o+=form('62,-14 76,-24 88,-12 84,12 72,30 62,24',h[1],fl('66,-8 78,-14 82,-2 76,14 68,20 74,0',h[2]),4)+ink('68,-10 79,-13 79,4 71,16',2.4,LINIE,.8)
    o+=form(k,h[1],s,5)
    # Nase ragt vor die hintere Wange
    n='-30,-16! -34,0 -%d,20 -%d,33 -%d,42 -34,45 -20,43 -15,34 -21,26 -24,4!'%(40*m,50*m,46*m)
    o+=fl(n,h[1])+clip(n,fl('-26,-16! -29,10 -36,28 -34,46! -8,50! -12,0!',h[2],.75)+fl('-42,26 -38,24 -36,30 -42,36',h[0]))
    o+=auge(-42.5,-.5,10.5,8.6 if frau else 7.8,-1,iris,blick*.6,frau,.8)+auge(9,0,18,9.4 if frau else 8.4,1,iris,blick,frau)
    if frau: o+=braue('-33,-20 -46,-29 -58,-20',4.6,haar,3)+braue('-13,-20 12,-31 37,-19',5.4,haar)
    else: o+=braue('-31,-17 -45,-28 -61,-17',8.5,haar,3)+braue('-13,-16 12,-29 39,-14',10,haar)
    o+=ink('-34,-17 -34,0 -%d,20 -%d,33 -%d,41 -36,45'%(40*m,50*m,47*m),3.8,LINIE,a=.2,b=.5,peak=.75)
    o+=ink('-20,27 -13,33 -17,42 -24,43',3.2,LINIE,a=.3)+ink('-37,44 -30,40 -25,43',3.6,LINIE,a=.3,peak=.6)
    if alt: o+=ink('-10,38 2,50 5,64',2.6,LINIE,.7)+ink('32,-2 39,2 43,10',1.8,LINIE,.6)+ink('-42,-52 -14,-58 16,-52',2,LINIE,.5)
    o+=mund(-28,67,21 if frau else 23,lippe,frau,.62,laecheln)
    return o
DUNKEL=('#d8a47c','#b27448','#82492a','#532812')
def profil(haut=HAUT,haar=BRAUN,frau=False,iris='#3b5f86',alt=0,ohr=True,lippe=None,nase=.9):
    """ganz nach links gedreht"""
    h=haut; lippe=lippe or (ROTL if frau else ML); n=nase
    if frau: k='-14,-122 -44,-104 -57,-70 -60,-32 -55,-12 -%d,10 -%d,28 -%d,34 -%d,40 -60,44 -61,53 -67,61 -66,66 -60,68! -65,73 -63,79 -55,83 -58,93 -52,102 -34,104 0,90 30,66 48,32 56,-10 58,-60 36,-106'%(66*n,78*n,81*n,76*n)
    else: k='-14,-122 -46,-106 -61,-74 -67,-34 -58,-12 -%d,8 -%d,26 -%d,35 -%d,43 -64,46 -64,55 -69,62 -67,67 -61,69! -67,75 -64,81 -57,85 -63,95 -57,107 -36,110 2,98 34,72 52,34 58,-10 60,-60 38,-106'%(72*n,86*n,89*n,81*n)
    s=fl('72,-110! 34,-80 40,-30 34,20 14,56 -14,82 -40,96! 20,124! 90,70!',h[2],.6)+fl('78,-110! 50,-60 52,0 30,54 -4,88 -30,104! 40,124! 90,40!',h[2])
    s+=fl('-64,-22 -46,-24 -24,-16 -22,2 -40,-10 -54,-4',h[2],.75)+fl('-66,36 -56,32 -50,40 -56,48 -66,46',h[2],.8)+fl('-60,82! -48,80 -40,86 -52,90',h[2],.8)
    s+=wange(-22,34,30)+fl('-46,-92 -20,-100 10,-86 -8,-58 -48,-58',h[0],.8)+fl('-62,6 -%d,24 -%d,32 -68,28'%(76*n,80*n),h[0],.9)+fl('-36,14 -22,10 -10,16 -24,22',h[0],.6)
    s+=zwischen('48,-50 46,-14 38,14','28,-54 30,-18 24,12',4,1.3,LINIE,.3)+zwischen('36,40 12,70 -20,92','20,36 0,60 -26,80',4,1.4,LINIE,.35)
    o=form(k,h[1],s,5)
    if ohr: o+=form('26,-16 40,-24 50,-10 44,12 34,30 25,24 28,8',h[1],fl('32,-10 42,-14 44,0 36,20 30,22 36,4',h[2]),3.6)+ink('31,-11 41,-14 41,2 34,14',2.3,LINIE,.8)
    a='-55,-6! -44,-10 -30,-3 -25,3! -38,8 -50,7!'
    o+=fl(a,'#fffdf8')+clip(a,'<ellipse cx="-49" cy="-1" rx="5.600" ry="8.500" fill="%s" stroke="#1c1418" stroke-width="1.6"/><ellipse cx="-51" cy="-1" rx="2.600" ry="4.600" fill="#160d10"/>'%iris+kreis(-49,-5,1.9,'#fff',w=0))
    o+=ink('-58,-7 -46,-12 -32,-6 -20,4',4.6 if frau else 4,INK,a=.6,b=.3,peak=.45)+ink('-55,-5 -53,1 -50,8',2.2,LINIE,a=.4)+ink('-50,8 -38,9 -28,5',1.8,LINIE,.9)+ink('-52,-15 -40,-18 -24,-7',2,LINIE)
    if frau: o+=ink('-56,-8 -63,-12 -68,-12',2.6,INK,a=1)+ink('-52,-10 -58,-16 -63,-18',2.2,INK,a=1)+braue('-61,-24 -44,-34 -18,-22',4.8,haar,4)
    else: o+=braue('-65,-22 -44,-32 -15,-18',10,haar)
    o+=ink('-59,32 -50,36 -54,45 -62,45',3,LINIE,a=.4)+ink('-%d,42 -68,39 -62,42'%(74*n),3.2,LINIE,a=.4,b=.4)
    o+=fl('-68,61 -62,58 -50,64 -40,68! -60,69!',lippe[2] if not frau else lippe[1])+fl('-60,69! -40,69! -48,76 -62,79 -66,74',lippe[1])+ink('-62,68 -50,68 -37,70',3.2,'#5a1512',a=.5)
    if alt: o+=ink('-46,42 -38,54 -36,66',2.4,LINIE,.7)+ink('-18,2 -10,4 -5,12',1.8,LINIE,.6)+ink('-52,-54 -34,-58 -8,-54',2,LINIE,.5)
    return o
