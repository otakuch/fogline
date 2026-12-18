"""Generate seamless original painted-metal material maps; no external image sources."""
import numpy as np
from PIL import Image
from pathlib import Path
N=2048
out=Path(__file__).resolve().parents[1]/'godot/assets/materials'
out.mkdir(parents=True,exist_ok=True)
rng=np.random.default_rng(20261217)
# periodic spectral synthesis: seamless at boundaries by construction
def field(frequency,power=2):
    a=rng.standard_normal((N,N),dtype=np.float32)
    spec=np.fft.rfft2(a)
    y=np.fft.fftfreq(N)*N;x=np.fft.rfftfreq(N)*N
    r=np.sqrt(y[:,None]**2+x[None,:]**2)
    band=np.exp(-((r-frequency)/max(1,frequency*.60))**2)
    v=np.fft.irfft2(spec*band,s=(N,N)).astype(np.float32)
    return (v-v.mean())/max(v.std(),1e-6)
coarse=field(8)
medium=field(56)
fine=field(390)
# Painted steel mottling, not high contrast camouflage or a photographic texture.
color=np.clip(.92+.021*coarse+.012*medium+.007*fine,.73,1)
rough=np.clip(.62+.044*coarse+.028*medium+.015*fine,.38,.84)
height=.32*medium+.10*fine
dx=(np.roll(height,-1,axis=1)-np.roll(height,1,axis=1))*.13
dy=(np.roll(height,-1,axis=0)-np.roll(height,1,axis=0))*.13
norm=np.stack([-dx,-dy,np.ones_like(dx)],axis=-1);norm/=np.linalg.norm(norm,axis=-1,keepdims=True)
for name,a in [('paint_albedo',color),('paint_roughness',rough)]:
    Image.fromarray((a*255).astype('uint8'),'L').convert('RGB').save(out/(name+'.png'))
Image.fromarray(((norm*.5+.5)*255).astype('uint8'),'RGB').save(out/'paint_normal.png')
print("Generated 3 seamless 2048x2048 painted-metal maps")
