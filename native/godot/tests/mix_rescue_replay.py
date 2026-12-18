"""Post-mix original FOGLINE audio from public replay events, not live audio capture."""
import json, re, sys, subprocess, wave
from pathlib import Path
import numpy as np
p=Path(__file__).resolve().parents[1]
replay=json.loads((p/'tests/rescue-replay.json').read_text())
render_log=Path(sys.argv[1]).read_text()
frames=[(int(i),float(t)) for i,t in re.findall(r'FRAME (\d+) ([\d.eE+-]+)',render_log)]
count=len(frames)+15
rate=48000
out=np.zeros((round(count/5*rate),2),np.float32)
cache={}
def sample(name):
    if name not in cache:
        b=subprocess.check_output(['ffmpeg','-v','error','-i',str(p/'assets/audio'/name),'-f','f32le','-ac','2','-ar',str(rate),'-'])
        cache[name]=np.frombuffer(b,dtype=np.float32).reshape(-1,2)
    return cache[name]
def add(name,t,gain,pan=0):
    x=sample(name);start=round(t*rate);n=min(len(x),len(out)-start)
    if n<=0:return
    out[start:start+n]+=x[:n]*gain*np.array([1-max(0,pan),1+min(0,pan)])
sea=sample('sea_ambience.wav')
for start in range(0,len(out),len(sea)):out[start:start+min(len(sea),len(out)-start)]+=sea[:min(len(sea),len(out)-start)]*.25
events={}
for s in replay['frames']:
    for k in ['supportEvents','weaponEvents']:
        for e in s.get(k,[]):events[k,e['id']]=(k,e)
def event_time(t):
    # Within each 1x continuous cut, not across discontinuities.
    near=min(frames,key=lambda q:abs(q[1]-t))
    if abs(near[1]-t)>.105:return None
    return near[0]/5+t-near[1]
last_voice=-10
for kind,e in sorted(events.values(),key=lambda x:(x[1]['time'],x[1]['id'])):
    at=event_time(e['time'])
    if at is None:continue
    at=max(0,at)
    if kind=='supportEvents':
        voice=e['kind']
        file='radio_'+voice+'.wav'
        if (p/'assets/audio'/file).exists() and at>=last_voice:
            add(file,at,.48);last_voice=at+len(sample(file))/rate
    else:
        key=e['family'] if e['stage']=='launch' else e['result']
        filename={'canon':'sfx_cannon.wav','mer_air':'sfx_sam.wav','antinavire':'sfx_antiship.wav','torpille':'sfx_torpedo.wav','intercepted':'sfx_intercept.wav','hit':'sfx_impact.wav','attempt_failed':'sfx_failure.wav'}.get(key)
        if filename:
            pan=max(-.7,min(.7,(e['point']['x']-675)/100))
            add(filename,at,.55,pan)
out=np.tanh(out)*.9
with wave.open(sys.argv[2],'wb') as f:
    f.setnchannels(2);f.setsampwidth(2);f.setframerate(rate);f.writeframes((out*32767).astype('<i2').tobytes())
