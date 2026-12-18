"""Original procedural game sound assets; not recordings of real weapons."""
import wave, pathlib
import numpy as np
ROOT=pathlib.Path(__file__).resolve().parents[1]/'godot/assets/audio'
R=24000
rng=np.random.default_rng(42)
def save(name,duration,fn):
    t=np.arange(int(R*duration))/R
    white=rng.standard_normal(len(t))
    low=np.convolve(white,np.ones(24)/24,mode='same')
    mid=np.convolve(white,np.ones(5)/5,mode='same')
    x=fn(t,white,low,mid)
    x*=np.minimum(t/.006,1)*np.minimum((duration-t)/.025,1)
    x=.78*x/max(np.max(np.abs(x)),1e-8)
    with wave.open(str(ROOT/(name+'.wav')),'wb') as f:
        f.setparams((1,2,R,0,'NONE','not compressed'));f.writeframes((x*32767).astype('<i2').tobytes())
def tone(t,f,decay):return np.sin(2*np.pi*f*t)*np.exp(-t*decay)
save('sfx_cannon',.7,lambda t,w,l,m: (m*.7+l*2+tone(t,85,11)) *np.exp(-t*8)+l*np.exp(-t*3)*.35)
save('sfx_antiship',1.45,lambda t,w,l,m: (l*2+m*.4+np.sin(2*np.pi*(95*t+34*t*t))*.21)*np.exp(-t*2.7)+w*.14*np.exp(-t*4))
save('sfx_sam',.95,lambda t,w,l,m: (m*.8+l*1.1+np.sin(2*np.pi*(170*t+190*t*t))*.17)*np.exp(-t*4.4))
save('sfx_torpedo',1.45,lambda t,w,l,m: (l*1.8+tone(t,75,3)+tone(t,134,2)*.12)*np.exp(-t*2))
save('sfx_impact',1.6,lambda t,w,l,m: (l*2.2+tone(t,54,4)+m*.42)*np.exp(-t*3.4)+tone(t,102,5)*.24)
save('sfx_intercept',.65,lambda t,w,l,m: (m*.7+tone(t,130,13)+l*.9)*np.exp(-t*8))
save('sfx_damage',1.35,lambda t,w,l,m: (l*2+m*.6+tone(t,62,4)+tone(t,310,9)*.35)*np.exp(-t*4))
save('sfx_failure',.45,lambda t,w,l,m: tone(t,235,8)*.5+tone(t,180,6)*.3)
