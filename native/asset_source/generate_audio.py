"""Original procedural audio cues; no source recordings. Reproduce with Python stdlib."""
import math, random, wave, struct
from pathlib import Path
out=Path(__file__).resolve().parents[1]/"godot/assets/audio"
out.mkdir(exist_ok=True)
sr=24000
def write(name,data):
    p=out/(name+".wav")
    with wave.open(str(p),"wb") as w:
        w.setparams((1,2,sr,0,"NONE","not compressed"))
        w.writeframes(b"".join(struct.pack("<h",int(max(-.98,min(.98,v))*32767)) for v in data))
r=random.Random(137)
# Seamless multi-sine sea ambience with crossfaded filtered noise; presentation only.
n=sr*12; low=0.; raw=[]
for i in range(n):
    low=.985*low+.015*r.uniform(-1,1);t=i/sr
    raw.append(low*(.35+.15*math.sin(math.tau*t/6))+.035*math.sin(math.tau*43*t)+.020*math.sin(math.tau*61*t))
fade=sr//2
for i in range(fade):
    a=i/fade;raw[i]=raw[i]*a+raw[-fade+i]*(1-a)
# trim the duplicated crossfade boundary for seamless looping
write("sea_ambience",raw[:-fade])
for name,f,duration in [("intercept_confirm",520,.34),("intercept_attempt",260,.26)]:
    data=[]
    for i in range(round(sr*duration)):
        t=i/sr;env=min(t/.012,1)*math.exp(-t*12)*(1-min(1,t/duration)**4)
        data.append(env*(.24*math.sin(math.tau*(f*t-75*t*t))+.08*math.sin(math.tau*f*1.5*t)))
    write(name,data)
