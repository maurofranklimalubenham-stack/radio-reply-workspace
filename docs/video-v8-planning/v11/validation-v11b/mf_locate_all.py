"""Locate EVERY frame where the MF-avatar template scores >= 0.80 (all frames, all scales), with position."""
import cv2, sys, os, json, numpy as np
from multiprocessing import Pool
sys.argv_saved = list(sys.argv); sys.argv = [sys.argv[0]]
import id_scan_video as v
T = dict(v.T)["mf-avatar"]
def chunk(a):
    path, s, e = a
    cap = cv2.VideoCapture(path); cap.set(cv2.CAP_PROP_POS_FRAMES, s); out = []
    for i in range(s, e):
        ok, im = cap.read()
        if not ok: break
        g = v.half(im); b = (0, 0, (0, 0), (0, 0))
        for sc in v.SCALES:
            tt = cv2.resize(T, None, fx=sc, fy=sc, interpolation=cv2.INTER_CUBIC)
            if tt.shape[0] >= g.shape[0] or tt.shape[0] < 6: continue
            _, mx, _, loc = cv2.minMaxLoc(cv2.matchTemplate(g, tt, cv2.TM_CCOEFF_NORMED))
            if mx > b[0]: b = (mx, sc, loc, tt.shape)
        if b[0] >= 0.80: out.append((i, round(float(b[0]), 3), round(float(b[1]), 2), b[2][0]*2, b[2][1]*2, b[3][1]*2))
    return out
if __name__ == "__main__":
    path = sys.argv_saved[1]; n = int(cv2.VideoCapture(path).get(cv2.CAP_PROP_FRAME_COUNT))
    with Pool(8) as p: parts = p.map(chunk, [(path, a, min(n, a + 160)) for a in range(0, n, 160)])
    hits = [h for q in parts for h in q]
    json.dump(hits, open("mf_hits_v11b.json", "w"))
    print("hits", len(hits))
    runs = []
    for h in hits:
        if runs and h[0] - runs[-1][-1][0] <= 2 and abs(h[3]-runs[-1][-1][3]) < 40 and abs(h[4]-runs[-1][-1][4]) < 40: runs[-1].append(h)
        else: runs.append([h])
    cap = cv2.VideoCapture(path)
    for r in runs:
        xs = [h[3] for h in r]; ys = [h[4] for h in r]
        m = max(r, key=lambda h: h[1])
        print(f"{r[0][0]/30:7.2f}-{r[-1][0]/30:7.2f}s frames={len(r):3d} max={m[1]:.3f} x={min(xs)}-{max(xs)} y={min(ys)}-{max(ys)} size={m[5]}")
        for tag, h in (("first", r[0]), ("max", m), ("last", r[-1])):
            cap.set(cv2.CAP_PROP_POS_FRAMES, h[0]); ok, im = cap.read(); x, y, w = h[3], h[4], h[5]
            cv2.imwrite(f"mfb_{r[0][0]}_{tag}_{h[0]}.png", im[max(0, y-60):y+w+60, max(0, x-60):x+w+420])
