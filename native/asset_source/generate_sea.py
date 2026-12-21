"""Original, deterministic seamless texture for water/smoke. No external imagery."""
from pathlib import Path
import numpy as np
from PIL import Image
N=512
rng=np.random.default_rng(20261221)
r=np.hypot((np.fft.fftfreq(N)*N)[:,None],(np.fft.rfftfreq(N)*N)[None,:])
def field(center,width):
    arr=rng.standard_normal((N,N))
    spec=np.fft.rfft2(arr)
    f=np.fft.irfft2(spec*np.exp(-((r-center)/width)**2),s=(N,N))
    return (f-f.mean())/max(f.std(),1e-8)
h=field(8,5)*1.1+field(22,14)*.37+field(60,40)*.12
x=np.roll(h,-1,axis=1)-np.roll(h,1,axis=1); y=np.roll(h,-1,axis=0)-np.roll(h,1,axis=0)
x=x/max(x.std(),1e-8);y=y/max(y.std(),1e-8)
b=field(6,5)*.8+field(25,18)*.4
rgb=np.stack([.5+.15*x,.5+.15*y,.5+.17*b],axis=-1)
p=Path(__file__).resolve().parents[1]/'godot/assets/materials/sea_noise.png'
Image.fromarray(np.uint8(np.clip(rgb,0,1)*255),'RGB').save(p,optimize=True)
print(p,p.stat().st_size)
