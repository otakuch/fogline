"""Optional external CPU/RSS sampler for a dedicated Godot or browser process.
Usage: python sample_process.py PID output.json --warmup 30 --duration 120
Requires psutil. Run simultaneously with benchmark; timestamps record actual delay.
Process tree RSS is summed (shared pages may be double-counted), not GPU VRAM.
"""
import argparse,json,time,platform,statistics
import psutil
p=argparse.ArgumentParser()
p.add_argument('pid',type=int);p.add_argument('output')
p.add_argument('--warmup',type=float,default=30);p.add_argument('--duration',type=float,default=120)
a=p.parse_args()
root=psutil.Process(a.pid);t0=time.monotonic();previous={};rows=[]
def tree():
    try: return [root]+root.children(recursive=True)
    except psutil.Error:return []
while time.monotonic()-t0<a.warmup+a.duration:
    now=time.monotonic();current={};rss=0
    for proc in tree():
        try:
            with proc.oneshot():
                t=proc.cpu_times();key=(proc.pid,proc.create_time());current[key]=t.user+t.system;rss+=proc.memory_info().rss
        except psutil.Error:pass
    if not current:break
    if previous and now-t0>=a.warmup:
        cpu=sum(max(0,v-previous.get(k,v)) for k,v in current.items())/(now-prevtime)*100
        rows.append({'second':now-t0,'cpu_core_percent':cpu,'tree_rss_bytes':rss,'process_count':len(current)})
    previous=current;prevtime=now;time.sleep(1)
def med(k):return statistics.median(r[k] for r in rows) if rows else None
def peak(k):return max((r[k] for r in rows),default=None)
result={'pid':a.pid,'platform':platform.platform(),'cpu':platform.processor(),'logical_cpus':psutil.cpu_count(),
'physical_ram':psutil.virtual_memory().total,'warmup_s':a.warmup,'requested_duration_s':a.duration,
'measured_samples':len(rows),'cpu_core_pct_median':med('cpu_core_percent'),'cpu_core_pct_peak':peak('cpu_core_percent'),
'tree_rss_median_bytes':med('tree_rss_bytes'),'tree_rss_peak_bytes':peak('tree_rss_bytes'),'gpu_memory':None,'samples':rows,
'notes':'CPU 100%=one logical core. RSS tree sum may double-count shared pages. GPU VRAM requires separate vendor tooling.'}
with open(a.output,'w') as f:json.dump(result,f,indent=2)
print('Saved',a.output,'samples',len(rows))
