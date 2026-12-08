"""Every-frame identifier scan of a rendered MP4 (half resolution, multi-scale template match).
Templates come from unredacted source frames of the 3 Dec recordings: the customer's first name
(summary, reply, portal), the test email row, the 'MF' avatar and the owner's full name."""
import cv2, sys, os, json, numpy as np
from multiprocessing import Pool
S = os.path.dirname(os.path.abspath(__file__))
def tpl(f, y0, y1, x0, x1, tight=True):
    g = cv2.imread(os.path.join(S, "v11frames", f), 0)[y0:y1, x0:x1]
    if tight:
        ys, xs = np.where(g < 150); g = g[max(0, ys.min()-3):ys.max()+4, max(0, xs.min()-3):xs.max()+4]
    return cv2.resize(g, None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA)
T = [("name-summary", tpl("A_386.png", 850, 892, 660, 722)), ("name-reply", tpl("A_517.png", 474, 512, 822, 886)),
     ("name-portal", tpl("A_584.5.png", 842, 882, 278, 342)), ("email", tpl("A_366.png", 392, 425, 770, 1165)),
     ("mf-avatar", tpl("A_517.png", 184, 230, 678, 724, tight=False)), ("full-name", tpl("B_6.png", 338, 372, 772, 905))]
SCALES = np.linspace(0.8, 2.3, 22)
def best(g):
    out = {}
    for name, t in T:
        b = (0.0, 0)
        for s in SCALES:
            tt = cv2.resize(t, None, fx=s, fy=s, interpolation=cv2.INTER_CUBIC)
            if tt.shape[0] >= g.shape[0] or tt.shape[1] >= g.shape[1] or tt.shape[0] < 6: continue
            mx = cv2.minMaxLoc(cv2.matchTemplate(g, tt, cv2.TM_CCOEFF_NORMED))[1]
            if mx > b[0]: b = (mx, round(float(s), 2))
        out[name] = b
    return out
def half(img): return cv2.resize(cv2.cvtColor(img, cv2.COLOR_BGR2GRAY), None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA)
def chunk(args):
    path, a, z = args
    cap = cv2.VideoCapture(path); cap.set(cv2.CAP_PROP_POS_FRAMES, a); res = []
    for i in range(a, z):
        ok, im = cap.read()
        if not ok: break
        res.append((i, best(half(im))))
    return res
if __name__ == "__main__":
    path = sys.argv[1]; n = int(cv2.VideoCapture(path).get(cv2.CAP_PROP_FRAME_COUNT))
    ctrl = {f: best(half(cv2.imread(os.path.join(S, "v11frames", f)))) for f in ("A_386.png", "A_517.png", "A_584.5.png", "A_366.png", "B_6.png")}
    print("POSITIVE CONTROLS (source frames, unredacted):")
    for f, r in ctrl.items(): print("  ", f, {k: round(v[0], 3) for k, v in r.items() if v[0] > 0.8})
    step = 160
    with Pool(8) as pool: parts = pool.map(chunk, [(path, a, min(n, a + step)) for a in range(0, n, step)])
    rows = [r for p in parts for r in p]
    print("frames scanned:", len(rows), "of", n)
    summary = {}
    for name, _ in T:
        top = sorted(rows, key=lambda r: -r[1][name][0])[:5]
        summary[name] = {"max": round(top[0][1][name][0], 3), "frames_ge_0.80": sum(r[1][name][0] >= 0.80 for r in rows),
                         "top": [(r[0], round(r[0] / 30, 2), round(r[1][name][0], 3), r[1][name][1]) for r in top]}
        print(name, summary[name])
    json.dump({"file": path, "frames": len(rows), "summary": summary}, open(os.path.join(S, "id_scan_v11.json"), "w"), indent=1)
