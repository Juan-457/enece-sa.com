from PIL import Image, ImageOps, ImageEnhance
import os
OUT='/workspace/enece-propuesta/site-v3/assets/img/'
# name: (src, focal x,y)
S={'surcos':('2.jpeg',.5,.55),'flor':('3.jpeg',.45,.4),'seleccion':('4.jpeg',.5,.5),'cosecha':('6.jpeg',.5,.6),
   'camara':('7.jpeg',.5,.5),'galpon':('9.jpeg',.5,.5),'mano':('8.jpeg',.5,.55),'tuberculos':('5.jpeg',.5,.5),'brote':('DSC_5528.jpg',.5,.6)}
def crop(im,ar,fx,fy):
    w,h=im.size
    if w/h>ar: nw=int(h*ar); x=int(min(max(fx*w-nw/2,0),w-nw)); return im.crop((x,0,x+nw,h))
    nh=int(w/ar); y=int(min(max(fy*h-nh/2,0),h-nh)); return im.crop((0,y,w,y+nh))
for n,(f,fx,fy) in S.items():
    im=ImageOps.exif_transpose(Image.open(f)).convert('RGB')
    im=ImageEnhance.Color(im).enhance(0.9); im=ImageEnhance.Contrast(im).enhance(1.03)
    for tag,ar,sizes in (('l',3/2,(2000,1000)),('p',4/5,(1200,640))):
        c=crop(im,ar,fx,fy)
        for wd in sizes:
            r=c.resize((wd,int(wd/ar)),Image.LANCZOS)
            r.save(f'{OUT}{n}-{tag}-{wd}.avif',quality=52,speed=6)
            r.save(f'{OUT}{n}-{tag}-{wd}.webp',quality=76,method=6)
    print(n,im.size)
