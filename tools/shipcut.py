import numpy as np
from PIL import Image
from scipy import ndimage as ndi
def cut_white(img, box, tol_min=232, tol_sat=22, hole=120):
    a=np.array(img.crop(box).convert('RGBA')).astype(np.int16)
    rgb=a[...,:3]; mn=rgb.min(-1); sat=rgb.max(-1)-mn
    white=(mn>=tol_min)&(sat<=tol_sat)
    seed=np.zeros_like(white); seed[0,:]=seed[-1,:]=seed[:,0]=seed[:,-1]=True
    bgm=ndi.binary_propagation(seed&white, mask=white)
    # eingeschlossene, reinweisse Flaechen (z.B. Hintergrund zwischen Segel und Rumpf)
    pure=(mn>=238)&(sat<=12)&~bgm
    lab,n=ndi.label(pure)
    if n:
        sz=ndi.sum(pure,lab,range(1,n+1))
        for i,z in enumerate(sz):
            if z>hole: bgm|=lab==(i+1)
    # nur das groesste zusammenhaengende Objekt behalten (Nachbarschiffe, Rahmen weg)
    fg=~bgm
    lab,n=ndi.label(ndi.binary_opening(fg,iterations=2))
    if n:
        sz=ndi.sum(np.ones_like(fg),lab,range(1,n+1)); big=np.argmax(sz)+1
        keep=ndi.binary_dilation(lab==big,iterations=3)
        bgm|=~keep
    # soft edge: pixels next to background that are whitish -> partial alpha
    edge=ndi.binary_dilation(bgm,iterations=1)&~bgm
    al=np.where(bgm,0,255).astype(float)
    lum=mn.astype(float)
    al=np.where(edge&(lum>200),np.clip((255-lum)*4,60,255),al)
    a[...,3]=al
    # unblend white from edge
    f=al/255.0; semi=(f>0)&(f<1)
    for c in range(3):
        ch=a[...,c].astype(float); un=(ch-(1-f)*255)/np.maximum(f,1e-3); a[...,c]=np.where(semi,np.clip(un,0,255),ch)
    out=np.clip(a,0,255).astype(np.uint8)
    ys,xs=np.where(out[...,3]>20)
    return Image.fromarray(out[ys.min():ys.max()+1, xs.min():xs.max()+1],'RGBA'), (box[1]+ys.max())
