"""Cut v11 working clips from the 3 Dec recordings (read-only sources).
Each clip: trim -> crop (privacy framing) -> burned-in redaction tags -> fit on a 1920x1080 light stage.
No audio. Source recordings are never modified."""
import subprocess, sys, json, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[1]
RAW = ROOT.parents[3] / "public" / "materials" / "video-live" / "raw"   # repo-relative; folder is git-ignored
SRC = {"A": RAW / "2026-12-03 17-18-08.mp4", "B": RAW / "2026-12-03 16-07-00.mp4"}
FONT = r"C\:/Windows/Fonts/arialbd.ttf"
BG = "0xEEF2F7"
MAXW, MAXH, CY = 1800, 880, 500   # content box and its vertical centre (leaves room for the caption)

# id: (src, in, out, (x, y, w, h), [redactions in SOURCE pixels: (x, y, w, h, label)])
CLIPS = {
 "c01-portal-form":   ("A", 314.0, 322.0, (100, 640, 960, 440), [(150, 852, 460, 66, "EMAIL HIDDEN")]),
 "c02-portal-sent":   ("A", 341.0, 345.8, (80, 460, 1340, 580), []),
 "c03-jira-open":     ("A", 362.5, 366.5, (640, 20, 920, 330), []),
 "c04-analysing":     ("A", 377.0, 386.0, (640, 420, 920, 380), []),
 "c05-analysis":      ("A", 386.0, 403.0, (640, 560, 920, 520), [(670, 850, 74, 38, "NAME")]),
 "c06-why-draft":     ("A", 411.0, 432.0, (640, 360, 920, 440), []),
 "c07-analysis-mode": ("A", 490.0, 497.0, (640, 600, 920, 400), []),
 "c08-triage-apply":  ("A", 429.5, 436.5, (640, 0, 920, 255), [(668, 220, 78, 35, "NAME", 3.215, 4.99)]),  # name in frames 97-149 (3.233-4.967 s); 3.215 skips frame 96 (heading only)
 "c09-triage-undo":   ("A", 446.5, 456.0, (640, 0, 920, 255), [(668, 220, 78, 35, "NAME", 2.085, 3.49)]),  # name in frames 63-104 (2.100-3.467 s); 2.085 skips frame 62 (Undo)
 "c10-approve":       ("A", 495.0, 511.9, (640, 600, 920, 400), []),
 "c11-reply-posted":  ("A", 514.5, 521.0, (680, 370, 900, 490), [(814, 476, 88, 38, "NAME")]),
 "c12-portal-reply":  ("A", 583.6, 590.0, (140, 440, 1220, 610), [(263, 843, 88, 34, "NAME")]),
 "c13-injection":     ("B", 4.0, 10.0, (640, 520, 920, 560), []),
 "c14-security":      ("B", 38.0, 45.0, (640, 400, 920, 600), []),
 "c15-close":         ("A", 812.0, 823.0, (640, 400, 920, 680), [(672, 704, 76, 32, "NAME")]),
}

def build(cid, spec, out_dir):
    src, t0, t1, (x, y, w, h), reds = spec
    f = [f"crop={w}:{h}:{x}:{y}"]
    for rx, ry, rw, rh, label, *win in reds:
        bx, by = rx - x, ry - y
        en = f":enable='between(t,{win[0]},{win[1]})'" if win else ""
        f.append(f"drawbox=x={bx}:y={by}:w={rw}:h={rh}:color=0x10243C@1:t=fill{en}")
        fs = max(10, int(rh * 0.5))
        f.append(f"drawtext=fontfile='{FONT}':text='{label}':fontcolor=white:fontsize={fs}:x={bx}+({rw}-text_w)/2:y={by}+({rh}-text_h)/2{en}")
    s = min(MAXW / w, MAXH / h)
    sw, sh = int(w * s) // 2 * 2, int(h * s) // 2 * 2
    f.append(f"scale={sw}:{sh}:flags=lanczos")
    f.append(f"pad=1920:1080:{(1920 - sw)//2}:{CY - sh//2}:color={BG}")
    f.append("fps=30,format=yuv420p")
    out = out_dir / f"{cid}.mp4"
    cmd = ["ffmpeg", "-v", "error", "-y", "-ss", f"{t0}", "-to", f"{t1}", "-i", str(SRC[src]), "-an",
           "-vf", ",".join(f), "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-g", "15", "-movflags", "+faststart", str(out)]
    subprocess.run(cmd, check=True)
    return {"id": cid, "src": src, "in": t0, "out": t1, "crop": [x, y, w, h], "scale": round(s, 4),
            "content_box": [(1920 - sw)//2, CY - sh//2, sw, sh], "redactions": reds, "file": f"assets/video/{cid}.mp4"}

if __name__ == "__main__":
    out_dir = ROOT / "assets" / "video"; out_dir.mkdir(parents=True, exist_ok=True)
    only = sys.argv[1:]
    manifest = [build(k, v, out_dir) for k, v in CLIPS.items() if not only or k in only]
    mf = ROOT / "assets" / "video" / "CLIPS.json"
    merged = {m["id"]: m for m in (json.loads(mf.read_text(encoding="utf-8")) if mf.exists() and only else [])}
    merged.update({m["id"]: m for m in manifest})
    mf.write_text(json.dumps([merged[k] for k in CLIPS if k in merged], indent=1), encoding="utf-8")
    print(len(manifest), "clips")
