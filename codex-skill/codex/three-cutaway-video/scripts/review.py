"""Decode a local deliverable, verify declared media targets, and make timestamped review frames."""
import argparse
from fractions import Fraction
import json
import math
from pathlib import Path
import re
import subprocess
import sys


def run(*cmd):
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode:
        raise SystemExit(result.stderr[-2500:])
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("video", type=Path)
    parser.add_argument("--out", type=Path, required=True, help="new directory")
    parser.add_argument("--size", help="e.g. 1080x1920")
    parser.add_argument("--fps", type=Fraction)
    parser.add_argument("--duration", type=float)
    parser.add_argument("--audio", action="store_true", help="require an audio track")
    parser.add_argument("--times", help="comma-separated times in seconds, for CFR video")
    args = parser.parse_args()
    src = args.video.resolve(strict=True)
    info = json.loads(run("ffprobe", "-v", "error", "-show_streams", "-show_format",
                          "-of", "json", str(src)).stdout)
    streams = info["streams"]
    v = next(s for s in streams if s["codec_type"] == "video")
    a = next((s for s in streams if s["codec_type"] == "audio"), None)
    rate = Fraction(v["avg_frame_rate"])
    length = float(v.get("duration", info["format"]["duration"]))
    size = f"{v['width']}x{v['height']}"
    frames = round(length * rate)
    bad, notes = [], []
    if args.size and size != args.size:
        bad.append("尺寸不符")
    if args.fps and args.fps != rate:
        bad.append("平均帧率不符")
    if args.duration and abs(length - args.duration) > 0.51 / rate:
        bad.append("时长不符")
    if args.audio and not a:
        bad.append("缺少音轨")
    if a and "duration" in a:
        ad = float(a["duration"])
        if abs(ad-length) > max(1 / rate, .03):
            notes.append(f"音轨长度 {ad:.4f}s，需确认尾音及留白")
    if Fraction(v["r_frame_rate"]) != rate:
        notes.append("标称与平均帧率不同，按帧号抽帧时间可能有偏差")
    seconds = [float(x) for x in args.times.split(",")] if args.times else [
        length * i / 15 for i in range(15)] + [(frames-1)/rate]
    if len(seconds) > 48 or any(not math.isfinite(t) or not 0 <= t < length for t in seconds):
        parser.error("请给出片内时间，最多 48 个")
    indices = sorted(set(min(round(t*rate), frames-1) for t in seconds))
    folder = args.out
    if folder.exists():
        parser.error("请选择新的输出目录")
    folder.mkdir(parents=True)
    select = "+".join(f"eq(n\\,{n})" for n in indices)
    filters = ("blackdetect=d=0.08:pix_th=0.04,freezedetect=n=-52dB:d=0.35,"
               f"select={select},scale=360:-2")
    result = run("ffmpeg","-hide_banner","-nostats","-xerror","-i",str(src),
                 "-map","0:v:0","-vf",filters,"-fps_mode","vfr","-q:v","2",
                 str(folder/"%03d.jpg"),"-map","0:v:0","-map","0:a:0?",
                 "-f","null","-")
    notes.extend(line for line in result.stderr.splitlines()
                 if re.search("black_start:|freeze_start[:=]", line))
    count = int(run("ffprobe","-v","error","-count_frames","-select_streams","v:0",
                    "-show_entries","stream=nb_read_frames","-of","csv=p=0",str(src)).stdout.split(",")[0])
    if args.fps and args.duration and count != round(args.fps*args.duration):
        bad.append("解码帧数不符")
    if len(list(folder.glob("*.jpg"))) != len(indices):
        bad.append("缺少抽帧")
    else:
        cols = min(4,len(indices))
        run("ffmpeg","-v","error","-start_number","1","-i",str(folder/"%03d.jpg"),
            "-vf",f"tile={cols}x{math.ceil(len(indices)/cols)}:padding=2","-frames:v","1",
            "-q:v","2",str(folder/"sheet.jpg"))
    report = dict(size=size,fps=str(rate),duration=length,frames=count,
                  audio=a.get("codec_name") if a else None,
                  samples=[dict(file=f"{i+1:03d}.jpg",frame=n,seconds=round(float(n/rate),5))
                           for i,n in enumerate(indices)],errors=bad,review=notes)
    (folder/"review.json").write_text(json.dumps(report, ensure_ascii=False, indent=2))
    print(size, rate, length, count, "frames", bad, notes)
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
