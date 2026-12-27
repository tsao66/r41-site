from PIL import Image,ImageDraw
import numpy as np,struct,io
im=Image.open('r-logo-original.png').convert('RGB'); a=np.asarray(im).astype(float)
print('left cols',[a[:,i].mean(0).round().tolist() for i in range(5)],'right',a[:,-2:].mean((0,1)),'top',a[0].mean(0),a[-1].mean(0))
bg=np.median(a[5:190,5:-5].reshape(-1,3),0); fg=np.median(a[600:760,360:400].reshape(-1,3),0); print(bg,fg)
v=bg-fg; cov=np.clip(((bg-a)@v)/(v@v),0,1); cov[:,:6]=0; cov=np.where(cov<.12,0,cov)
ys,xs=np.where(cov>.5); print(xs.min(),xs.max(),ys.min(),ys.max()); cx,cy=(xs.min()+xs.max())/2,(ys.min()+ys.max())/2
def mk(size,span,gamma=1):
    c=Image.fromarray((cov*255).astype('uint8')); S=2000; canv=Image.new('L',(S,S),0); canv.paste(c,(int(S/2-cx),int(S/2-cy)))
    h=span/2; c=canv.crop((int(1000-h),int(1000-h),int(1000+h),int(1000+h))).resize((size,size),Image.LANCZOS)
    k=np.asarray(c)/255.; k=k**gamma; q=np.round(k*15).astype('uint8')
    p=Image.fromarray(q,'P'); p.putpalette(sum([[int(round(x)) for x in bg+(fg-bg)*i/15] for i in range(16)],[])); 
    b=io.BytesIO(); p.save(b,'PNG',optimize=True,bits=4); return b.getvalue()
big=mk(192,1180); open('../../public/r-icon.png','wb').write(big)
sm=[(16,mk(16,985,.6)),(32,mk(32,1000,.72)),(48,mk(48,1020,.8))]
off=6+16*3; hd=struct.pack('<HHH',0,1,3); body=b''
for s,d in sm: hd+=struct.pack('<BBBBHHII',s,s,0,0,1,32,len(d),off+len(body)); body+=d
open('../../public/favicon.ico','wb').write(hd+body); print(len(big),len(hd+body),[len(d) for _,d in sm])
