"""Montage d'extraits réels du jeu. Demande ffmpeg avec libx264 et drawtext."""
import subprocess
import sys
from pathlib import Path

folder = Path(sys.argv[1]).resolve()
target = Path(sys.argv[2]).resolve()
root = Path(__file__).resolve().parents[2]
assert len(list((folder / "frames").glob("orb*.jpg"))) == 168
command = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
           "-framerate", "24", "-i", str(folder / "frames" / "orb%04d.jpg")]
scenes = [("03", 2), ("04", 2), ("10", 2), ("11", 2.5), ("07", 2), ("08", 1.5), ("09", 1.5)]
filters = ["[0:v]split=2[start][end]",
           "[start]trim=end_frame=48,setpts=PTS-STARTPTS,setsar=1,format=yuv420p,fade=in:d=.3[v0]"]
for i, (n, duration) in enumerate(scenes, 1):
    command += ["-loop", "1", "-framerate", "24", "-t", str(duration), "-i",
                str(folder / f"FOGLINE-{n}.png")]
    filters += [f"[{i}:v]scale=1920:1080:flags=lanczos,setsar=1,format=yuv420p,fade=in:d=0.125[v{i}]"]
filters += ["[end]trim=start_frame=48,setpts=PTS-STARTPTS,setsar=1,format=yuv420p,fade=out:st=4.4:d=0.6[v8]"]
command += ["-f", "lavfi", "-i", "color=c=0x04141e:s=1920x1080:r=24:d=3",
            "-stream_loop", "-1", "-i", "assets/audio/web/env/amb_open_sea.mp3"]
filters += [
    "[8:v]drawtext=fontfile=assets/fonts/Inter.ttf:text='F O G L I N E':fontsize=102:fontcolor=0xecfff9:x=(w-tw)/2:y=402,"
    "drawtext=fontfile=assets/fonts/Inter.ttf:text='Observer. Interpréter. Décider. Assumer.':fontsize=40:fontcolor=0x84f7d0:x=(w-tw)/2:y=563,"
    "drawtext=fontfile=assets/fonts/IBMPlexMono.ttf:text='ALPHA 0.1.0-2    /    PLAN 3D ACCÉLÉRÉ ×2,4':fontsize=24:fontcolor=0x90b9cc:x=(w-tw)/2:y=893,"
    "setsar=1,format=yuv420p,fade=in:d=0.36,fade=out:st=2.6:d=0.4[v9]",
    "".join(f"[v{i}]" for i in range(10))+"concat=n=10:v=1:a=0[v]",
    "[9:a]atrim=duration=23.5,asetpts=PTS-STARTPTS,afade=in:d=0.7,afade=out:st=21.5:d=2,volume=1.5[a]"]
command += ["-filter_complex_threads", "3", "-filter_complex", ";".join(filters).replace("d=.3", "d=0.3"),
            "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-threads", "4", "-preset", "fast",
            "-crf", "16", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(target)]
subprocess.run(command, cwd=root, check=True)
