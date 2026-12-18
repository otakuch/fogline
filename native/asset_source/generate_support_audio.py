"""Generate fictional sonar and neutral voice cues for FOGLINE. No sampled weapons."""
import pathlib, subprocess, wave, numpy as np
root=pathlib.Path(__file__).resolve().parents[1]/'godot/assets/audio'
r=24000;t=np.arange(int(r*1.6))/r
x=.55*np.sin(2*np.pi*(650*t+95*t*t))*np.exp(-t*5)
x*=np.minimum(t/.04,1)*np.minimum((1.6-t)/.12,1)
with wave.open(str(root/'sfx_ping.wav'),'wb') as f:
 f.setparams((1,2,r,0,'NONE','not compressed'));f.writeframes((x*32767).astype('<i2').tobytes())
# Synthetic English radio placeholder, French visual messages in UI. Flite's installed voice.
for name,msg in {'fire':'Fire reported.','flood':'Flooding reported.','team_start':'Damage control team assigned.','team_cancel':'Damage control team recalled.','hazard_clear':'Damage under control.','repair_done':'Temporary repair complete.','lost':'Ship lost.'}.items():
 subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','lavfi','-i',f"flite=text='{msg}':voice=slt",'-af','highpass=f=300,lowpass=f=3200,acompressor=threshold=0.1:ratio=3,volume=0.75','-ar','24000','-ac','1',str(root/f'radio_{name}.wav')],check=True)

# Low, fictional underwater bed; periodic components ensure a smooth loop.
duration=8.; t=np.arange(int(r*duration))/r
rng=np.random.default_rng(16); x=np.zeros_like(t)
for i in range(30):
    hz=(240+i*21)/duration
    x+=np.sin(2*np.pi*hz*t+rng.uniform(0,2*np.pi))/(1+i*.12)
x=x/max(np.max(np.abs(x)),1e-8)*.16
with wave.open(str(root/'sfx_underwater.wav'),'wb') as f:
    f.setparams((1,2,r,0,'NONE','not compressed'));f.writeframes((x*32767).astype('<i2').tobytes())
