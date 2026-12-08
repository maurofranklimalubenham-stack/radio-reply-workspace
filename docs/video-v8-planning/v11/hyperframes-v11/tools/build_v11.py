"""Build the SupportPilot v11 demo-led review composition.

Picture: genuine 3 Dec Jira/portal recordings (working copies cut by tools/cut_clips.py,
privacy-framed and redacted), the 7 Dec IT-16 stills and the existing redacted Rovo captures.
Narration: approved sentence ranges of the v9/v10b MP3s (whole sentences, cut at measured pause
midpoints, no speed change) plus the approved new lines N1 and N2. Timeline: V11-TIMELINE.md.
"""
from __future__ import annotations

import html
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_v8 as b  # noqa: E402
import build_v10b as c  # noqa: E402

PROJECT = Path(__file__).resolve().parents[1]
PLAN = PROJECT.parents[1]
AUDIO = PROJECT / "assets" / "audio"
COMPOSITIONS = PROJECT / "compositions"
CAPTIONS = PROJECT / "captions"
c.PLAN, c.AUDIO, c.ALIGNMENT = PLAN, AUDIO, AUDIO / "alignment"

VOLUME = {"04b-internal-note": 0.776, "n1-portal": 0.74, "n2-jira": 0.71}
FADE = 0.4          # crossfade where the source changes
END_PAD, QR_HOLD = 1.0, 12.0
BG = "#eef2f7"
PUNCH_MAX = 1.07

# (block, first sentence, last sentence, start: absolute seconds or ("gap", s) after the previous segment)
NARRATION = [
    ("01-intro-install", 0, 0, 0.5),
    ("n1-portal", 0, 0, ("gap", 0.1)),
    ("n2-jira", 0, 0, ("gap", 0.8)),
    ("01-intro-install", 2, 2, ("gap", 0.3)),
    ("03-analysis-sources", 0, 2, ("gap", 0.3)),
    ("03-analysis-sources", 4, 5, ("gap", 0.3)),
    ("03-analysis-sources", 8, 8, ("gap", 0.0)),
    ("04-triage-and-audience", 0, 2, ("gap", 0.4)),
    ("04-triage-and-audience", 3, 6, ("gap", 0.0)),
    ("04b-internal-note", 0, 3, ("gap", 1.6)),
    ("06-security-privacy", 0, 1, ("gap", 0.6)),
    ("05-mcp-rovo", 4, 5, ("gap", 0.6)),
    ("07-close", 0, 1, ("gap", 0.6)),
    ("07-close", 2, 3, ("gap", 0.0)),
]

CLIPS = {x["id"]: x for x in json.loads((PROJECT / "assets" / "video" / "CLIPS.json").read_text(encoding="utf-8"))}
CLIP_LEN = {k: round(v["out"] - v["in"], 3) for k, v in CLIPS.items()}

TAG_PORTAL = "Customer portal · test site · 3 Dec recording"
TAG_IT17 = "IT-17 · synthetic test request · Jira · 3 Dec recording"
TAG_IT16 = "IT-16 · synthetic test request · 7 Dec captures"
TAG_IT11 = "IT-11 · separate test request · Jira · 3 Dec recording"
TAG_ROVO = "Rovo agent · separate integration · redacted test-site captures"


def load_new_line(block_id: str) -> dict:
    payload = json.loads((AUDIO / "alignment" / f"{block_id}.json").read_text(encoding="utf-8"))
    text, words = payload["transcript"], payload["words"]
    return {"text": text, "duration": b.audio_duration(AUDIO / f"{block_id}.mp3"), "words": words,
            "spans": [(text, 0, len(words) - 1)], "match_rate": 1.0}


def build_narration() -> tuple[list[dict], list[dict]]:
    blocks, segs, cues, cursor = {}, [], [], 0.0
    for block_id, first, last, when in NARRATION:
        if block_id not in blocks:
            blocks[block_id] = load_new_line(block_id) if block_id.startswith("n") else c.load_block(block_id)
        seg = c.segment(blocks[block_id], block_id, first, last)
        start = when if isinstance(when, float) else cursor + when[1]
        if start < cursor - 1e-6:
            raise ValueError(f"segment {block_id} {first}-{last} overlaps the previous one")
        seg["global_start"], seg["global_end"] = start, start + seg["duration"]
        seg["offset"] = start - seg["media_start"]
        cues.extend(c.caption_cues(seg["text"], seg["words"], seg["offset"], seg["global_end"]))
        segs.append(seg)
        cursor = seg["global_end"]
    b.resolve_caption_overlaps(cues)
    return segs, cues


def at(seg: dict, phrase: str) -> float:
    """Global time of the first word of `phrase` inside a narration segment."""
    want = b.normalized_words(phrase)
    got = [re.sub(r"[^a-z0-9]", "", str(w["text"]).lower().replace("’", "'")) for w in seg["words"]]
    for i in range(len(got) - len(want) + 1):
        if got[i:i + len(want)] == want:
            return seg["offset"] + float(seg["words"][i]["start"])
    raise ValueError(f"phrase not found: {phrase!r} in {seg['block']}")


def to_out(clip: str, sx: float, sy: float) -> tuple[float, float]:
    """Map a source-frame pixel to its position on the 1920x1080 clip frame."""
    m = CLIPS[clip]
    x, y = m["crop"][:2]
    return m["content_box"][0] + (sx - x) * m["scale"], m["content_box"][1] + (sy - y) * m["scale"]


SCENE_CSS = f"""
#root {{ position:absolute; inset:0; overflow:hidden; background:transparent; font-family:Inter,Arial,sans-serif; }}
.clip {{ position:absolute; inset:0; width:100%; height:100%; }}
.cam {{ position:absolute; inset:0; width:1920px; height:1080px; transform-origin:960px 540px; }}
video.clip, img.clip {{ object-fit:contain; background:{BG}; }}
.tag {{ position:absolute; left:42px; top:30px; padding:9px 16px; border-radius:10px; background:rgba(7,25,44,.86); color:#fff;
       font-size:24px; font-weight:600; letter-spacing:.01em; z-index:60; }}
.brand {{ position:absolute; left:42px; top:30px; padding:12px 20px; border-radius:12px; background:#07192c; color:#fff;
         font-size:26px; font-weight:700; z-index:61; }}
.brand em {{ font-style:normal; font-weight:500; opacity:.8; }}
.panel-head {{ font-size:28px; font-weight:700; color:#07192c; margin:0 0 14px 4px; letter-spacing:.02em; }}
.split {{ position:absolute; top:150px; width:880px; }}
.split .frame {{ width:880px; overflow:hidden; border-radius:14px; background:#fff; box-shadow:0 14px 34px rgba(7,25,44,.16); }}
.split img {{ display:block; width:100%; }}
.qr-panel {{ position:absolute; right:40px; top:70px; width:680px; padding:28px 40px 26px; border-radius:22px; background:#fff;
            box-shadow:0 18px 44px rgba(7,25,44,.22); text-align:center; z-index:40; color:#07192c; }}
.qr-panel img {{ display:block; width:600px; height:600px; margin:6px auto 18px; image-rendering:pixelated; }}
.qr-panel h2 {{ margin:0 0 4px; font-size:34px; font-weight:800; }}
.qr-panel p {{ margin:4px 0; font-size:25px; line-height:1.35; }}
.qr-panel small {{ display:block; margin-top:10px; font-size:22px; color:#34506b; }}
.still-stage {{ position:absolute; inset:0; display:flex; align-items:center; justify-content:center; padding-bottom:120px; }}
"""


class Scene:
    def __init__(self, sid: str, start: float, end: float):
        self.id, self.start, self.end = sid, start, end
        self.items: list[str] = []
        self.js: list[str] = []
        self.n = 0

    def rel(self, t: float) -> float:
        return t - self.start

    def video(self, clip: str, t0: float, t1: float, media_in: float = 0.0, fade_in: bool = False,
              punches: list[tuple[float, float, float, float, float]] | None = None) -> str:
        """punches: (global time, scale, focus x, focus y, duration) on the 1920x1080 clip frame."""
        if media_in < -1e-6 or media_in + (t1 - t0) > CLIP_LEN[clip] + 0.02:
            raise ValueError(f"{clip}: media {media_in:.2f}+{t1 - t0:.2f} outside {CLIP_LEN[clip]}")
        self.n += 1
        cam = f"{self.id}-cam{self.n}"
        vid = f"{self.id}-v{self.n}"
        self.items.append(
            f'<div id="{cam}" class="cam" style="z-index:{self.n}">'
            f'<video id="{vid}" class="clip" src="assets/video/{clip}.mp4" data-start="{self.rel(t0):.6f}" '
            f'data-duration="{t1 - t0:.6f}" data-media-start="{max(0.0, media_in):.6f}" data-track-index="0" '
            f'muted playsinline preload="auto"></video></div>')
        if fade_in:
            self.js.append(f'tl.fromTo("#{cam}", {{opacity:0}}, {{opacity:1,duration:{FADE},ease:"power1.inOut"}}, {self.rel(t0):.6f});')
        for t, s, fx, fy, d in punches or []:
            # gentle push only: wide UI crops lose their edges above ~1.07, so focus stays centred horizontally
            s, fx = (min(s, PUNCH_MAX) if s > 1 else s), 960.0
            x, y = (fx - 960) * (1 - s), (fy - 540) * (1 - s)
            self.js.append(f'tl.to("#{cam}", {{scale:{s},x:{x:.1f},y:{y:.1f},duration:{d},ease:"power2.inOut"}}, {self.rel(t):.6f});')
        return cam

    def tag(self, text: str, t0: float, t1: float, cls: str = "tag", raw: bool = False) -> None:
        self.n += 1
        tid = f"{self.id}-tag{self.n}"
        body = text if raw else html.escape(text)
        self.items.append(f'<div id="{tid}-clip" class="clip" data-start="{self.rel(t0):.6f}" data-duration="{t1 - t0:.6f}" '
                          f'data-track-index="1" style="z-index:70"><div id="{tid}" class="{cls}">{body}</div></div>')
        self.js.append(f'tl.fromTo("#{tid}", {{opacity:0,y:-6}}, {{opacity:1,y:0,duration:0.3,ease:"power2.out"}}, {self.rel(t0):.6f});')

    def block(self, inner: str, t0: float, t1: float, fade_in: bool = False, motion: str = "") -> str:
        self.n += 1
        bid = f"{self.id}-b{self.n}"
        self.items.append(f'<div id="{bid}-clip" class="clip" data-start="{self.rel(t0):.6f}" data-duration="{t1 - t0:.6f}" '
                          f'data-track-index="0" style="z-index:{self.n}"><div id="{bid}" class="cam" style="background:{BG}">{inner}</div></div>')
        if fade_in:
            self.js.append(f'tl.fromTo("#{bid}", {{opacity:0}}, {{opacity:1,duration:{FADE},ease:"power1.inOut"}}, {self.rel(t0):.6f});')
        if motion:
            self.js.append(motion.replace("#ID", f"#{bid}").replace("T0", f"{self.rel(t0):.6f}"))
        return bid

    def html(self) -> str:
        dur = self.end - self.start
        return ("<template>\n<style>" + SCENE_CSS + "</style>\n"
                f'<div id="root" data-composition-id="{self.id}" data-duration="{dur:.6f}" data-width="1920" data-height="1080">\n'
                + "\n".join(self.items) + "\n</div>\n<script>\nwindow.__timelines = window.__timelines || {};\n"
                "const tl = gsap.timeline({ paused:true });\n" + "\n".join(self.js) + "\n"
                f'window.__timelines["{self.id}"] = tl;\n</script>\n</template>\n')


def main() -> None:
    S, cues = build_narration()
    voice_end = S[-1]["global_end"]
    total = voice_end + END_PAD + QR_HOLD
    scenes: list[Scene] = []

    # 1 Portal ---------------------------------------------------------------
    t_jira = S[2]["global_start"] - 0.1
    sc = Scene("s01-portal", 0.0, t_jira + FADE); scenes.append(sc)
    sc.video("c01-portal-form", 0.0, 5.0, media_in=2.0)
    sc.video("c02-portal-sent", 5.0, sc.end, media_in=0.0)
    sc.tag('SupportPilot AI <em>· for Jira Service Management</em>', 0.0, 3.0, cls="brand", raw=True)
    sc.tag(TAG_PORTAL, 3.1, sc.end)

    # 2 Into Jira + 3 Analysis (one continuous IT-17 scene) ------------------
    t_why = at(S[5], "Here's") - 0.45
    sc = Scene("s02-jira", t_jira, t_why); scenes.append(sc)
    t_c04 = t_jira + 3.8
    sc.video("c03-jira-open", t_jira, t_c04, media_in=0.2, fade_in=True)
    t_c05 = t_c04 + 8.7
    sc.video("c04-analysing", t_c04, t_c05, media_in=0.3)
    seg = S[4]
    t_model, t_treat = at(seg, "The app's") - 0.25, at(seg, "Treat") - 0.25
    p_chips = to_out("c05-analysis", 900, 649)
    p_sum = to_out("c05-analysis", 900, 866)
    sc.video("c05-analysis", t_c05, t_model, media_in=0.0,
             punches=[(at(seg, "intent") - 0.3, 1.3, p_chips[0], p_chips[1], 1.0),
                      (at(seg, "and a concise summary") - 0.3, 1.3, p_sum[0], p_sum[1], 1.0)])
    sc.video("c07-analysis-mode", t_model, t_treat, media_in=0.0,
             punches=[(t_model + 0.6, 1.25, *to_out("c07-analysis-mode", 900, 830), 1.2)])
    m_in = t_treat - t_c05
    sc.video("c05-analysis", t_treat, t_why, media_in=min(m_in, CLIP_LEN["c05-analysis"] - (t_why - t_treat)))
    sc.tag(TAG_IT17, t_jira + 0.5, t_why)

    # 4 Why this draft --------------------------------------------------------
    t_triage = S[7]["global_start"] - 0.2
    sc = Scene("s03-why", t_why, t_triage); scenes.append(sc)
    span = t_triage - t_why
    p_link = to_out("c06-why-draft", 900, 634)
    p_src = to_out("c06-why-draft", 900, 740)
    sc.video("c06-why-draft", t_why, t_triage, media_in=max(0.0, CLIP_LEN["c06-why-draft"] - span - 0.05),
             punches=[(at(S[5], "SupportPilot cites") - 0.2, 1.3, p_link[0], p_link[1], 1.1),
                      (at(S[6], "An eligible") - 0.2, 1.0, 960, 540, 1.0),
                      (at(S[6], "so the agent should check") - 0.2, 1.3, p_src[0], p_src[1], 1.1)])
    sc.tag(TAG_IT17, t_why, t_triage)

    # 5 Triage and undo -------------------------------------------------------
    seg = S[7]
    t_reply = S[8]["global_start"] - 0.7
    sc = Scene("s04-triage", t_triage, t_reply); scenes.append(sc)
    click_apply, click_undo = 3.1, 2.0     # media seconds of the two clicks in c08 / c09
    m08 = max(0.0, click_apply - (at(seg, "Apply triage") + 0.2 - t_triage))
    t_c09 = t_triage + (CLIP_LEN["c08-triage-apply"] - m08)
    m09 = max(0.0, click_undo - (at(seg, "Undo restores") - 0.2 - t_c09))
    if t_reply - t_c09 > CLIP_LEN["c09-triage-undo"] - m09:
        m09 = max(0.0, CLIP_LEN["c09-triage-undo"] - (t_reply - t_c09))
    p_top = to_out("c08-triage-apply", 900, 150)
    sc.video("c08-triage-apply", t_triage, t_c09, media_in=m08,
             punches=[(t_triage + 0.2, 1.15, p_top[0], p_top[1], 1.0)])
    sc.video("c09-triage-undo", t_c09, t_reply, media_in=m09,
             punches=[(t_c09, 1.15, p_top[0], p_top[1], 0.01)])
    sc.tag(TAG_IT17 + " · undo shown", t_triage, t_reply)

    # 6a Public reply ---------------------------------------------------------
    seg = S[8]
    t_note = S[9]["global_start"] - 0.2
    sc = Scene("s05-reply", t_reply, t_note + FADE); scenes.append(sc)
    click_approve = 16.5                    # media second of "Approve and reply" in c10
    t_click = at(seg, "approves") + 0.3
    m10 = click_approve - (t_click - t_reply)
    t_c11 = t_click + 0.4                   # "Sending..." then the posted reply
    if m10 < 0:
        raise ValueError("approve clip too short for the reply beat")
    p_btn = to_out("c10-approve", 900, 732)
    sc.video("c10-approve", t_reply, t_c11, media_in=m10,
             punches=[(at(seg, "then choose its audience") - 0.3, 1.3, p_btn[0], p_btn[1], 1.1),
                      (at(seg, "Nothing is posted") - 0.1, 1.15, p_btn[0], p_btn[1], 0.8)])
    t_c12 = at(seg, "and the customer") - 0.2
    sc.video("c11-reply-posted", t_c11, t_c12 + FADE, media_in=0.0)
    sc.video("c12-portal-reply", t_c12, sc.end, media_in=0.0, fade_in=True)
    sc.tag(TAG_IT17, t_reply, t_c12)
    sc.tag(TAG_PORTAL + " · same request", t_c12, sc.end)

    # 6b Internal note (IT-16 stills) -----------------------------------------
    seg = S[9]
    t_inj = S[10]["global_start"] - 0.3
    sc = Scene("s06-internal", t_note, t_inj + FADE); scenes.append(sc)
    t_split = at(seg, "In Jira") - 0.3
    sc.block('<img class="clip" src="assets/images/draft-actions-internal-v10b.png" alt="SupportPilot draft actions with Post as internal note highlighted" />',
             t_note, t_split + FADE, fade_in=True,
             motion='tl.fromTo("#ID", {scale:1.0}, {scale:1.12,x:-60,y:-70,duration:3.6,ease:"power1.inOut"}, T0);')
    t_portal_lit = at(seg, "In the customer portal") - 0.2
    split = (
        '<div class="split" style="left:60px"><div class="panel-head">AGENT VIEW · JIRA</div><div class="frame">'
        '<img src="assets/images/internal-agent-view-it16-v10b-recrop.png" alt="Agent view: internal note visible, marked internal" '
        'style="width:1080px;margin:-140px 0 -128px -108px;max-width:none" /></div></div>'
        '<div id="SPLITR" class="split" style="left:980px"><div class="panel-head">CUSTOMER PORTAL · SAME REQUEST</div><div class="frame">'
        '<img src="assets/images/internal-portal-view-it16-v10b-recrop.png" alt="Customer portal: no note in Activity" '
        'style="width:1050px;margin:-90px 0 -64px -120px;max-width:none" /></div></div>')
    bid = sc.block(split, t_split, sc.end, fade_in=True)
    sc.js.append(f'tl.fromTo("#{bid} .split:last-child", {{opacity:0.25}}, {{opacity:1,duration:0.5,ease:"power1.out"}}, {sc.rel(t_portal_lit):.6f});')
    sc.items[-1] = sc.items[-1].replace('id="SPLITR" ', '')
    sc.tag(TAG_IT16, t_note, sc.end)

    # 7 Injection (IT-11) -----------------------------------------------------
    seg = S[10]
    t_rovo = S[11]["global_start"] - 0.3
    sc = Scene("s07-injection", t_inj, t_rovo + FADE); scenes.append(sc)
    t_sec = at(seg, "SupportPilot treats") - 0.3
    sc.video("c13-injection", t_inj, t_sec, media_in=0.0, fade_in=True,
             punches=[(t_inj + 0.5, 1.22, *to_out("c13-injection", 1105, 568), 1.1)])
    sc.video("c14-security", t_sec, sc.end, media_in=0.0,
             punches=[(t_sec + 0.3, 1.25, *to_out("c14-security", 1100, 735), 1.1)])
    sc.tag(TAG_IT11, t_inj, sc.end)

    # 8 Rovo (stills) -----------------------------------------------------------
    seg = S[11]
    t_close = S[12]["global_start"] - 0.3
    sc = Scene("s08-rovo", t_rovo, t_close + FADE); scenes.append(sc)
    t2, t3 = at(seg, "then make a second call") - 0.3, at(seg, "together with the approval token") - 0.3
    for i, (img, a, z) in enumerate([("screen-rovo-step1.png", t_rovo, t2 + 0.3), ("screen-rovo-step2.png", t2, t3 + 0.3),
                                     ("screen-rovo-success.png", t3, sc.end)]):
        sc.block(f'<div class="still-stage"><img src="assets/images/{img}" alt="Redacted Rovo capture" '
                 'style="max-width:1400px;max-height:800px;width:auto;height:auto;min-width:1000px;object-fit:contain;border-radius:12px;box-shadow:0 14px 34px rgba(7,25,44,.18)" /></div>',
                 a, z, fade_in=True,
                 motion=f'tl.fromTo("#ID", {{scale:1.0}}, {{scale:1.05,duration:{z - a:.3f},ease:"none"}}, T0);')
    sc.tag(TAG_ROVO, t_rovo, sc.end)

    # 9 Close + 10 QR -------------------------------------------------------------
    t_qr = S[13]["global_start"]
    sc = Scene("s09-close", t_close, total); scenes.append(sc)
    media = max(0.0, CLIP_LEN["c15-close"] - (t_qr - t_close) - 0.05)
    sc.video("c15-close", t_close, t_qr + 0.05, media_in=media, fade_in=True,
             punches=[])
    # genuine last frame of the close clip, held under the QR panel (static)
    sc.block('<img class="clip" src="assets/images/c15-close-last.png" alt="IT-17 SupportPilot panel at rest" />', t_qr, total,
             motion='tl.fromTo("#ID", {x:0}, {x:-355,duration:0.6,ease:"power2.inOut"}, T0);')
    qr = ('<div class="qr-panel"><h2>Try SupportPilot AI</h2>'
          '<img src="assets/images/devpost-qr.png" alt="QR code for the SupportPilot AI Devpost project page" />'
          '<p>Devpost project · install link · testing instructions</p>'
          '<small>devpost.com/software/supportpilot-ai-w4mz2d<br/>Opens the project page, not a customer support portal.</small></div>')
    sc.n += 1
    sc.items.append(f'<div id="qr-clip" class="clip" data-start="{sc.rel(t_qr):.6f}" data-duration="{total - t_qr:.6f}" '
                    f'data-track-index="1" data-hold style="z-index:80"><div id="qr-wrap" class="clip">{qr}</div></div>')
    sc.js.append(f'tl.fromTo("#qr-wrap", {{opacity:0,x:40}}, {{opacity:1,x:0,duration:0.6,ease:"power2.out"}}, {sc.rel(t_qr):.6f});')
    sc.tag(TAG_IT17, t_close, t_qr)

    # write compositions, root, captions ------------------------------------------------
    for s in scenes:
        (COMPOSITIONS / f"{s.id}.html").write_text(s.html(), encoding="utf-8")
    hosts, audio, js = [], [], []
    for i, s in enumerate(scenes):
        hosts.append(f'<div id="{s.id}" class="clip scene-host" data-composition-id="{s.id}" data-composition-src="compositions/{s.id}.html" '
                     f'data-start="{s.start:.6f}" data-duration="{s.end - s.start:.6f}" data-track-index="0" data-track-kind="graphics" '
                     f'data-width="1920" data-height="1080" style="z-index:{i + 1}"></div>')
    for i, g in enumerate(S, start=1):
        audio.append(f'<audio id="voice-{i:02d}" class="clip" src="assets/audio/{g["block"]}.mp3" data-start="{g["global_start"]:.6f}" '
                     f'data-duration="{g["duration"]:.6f}" data-media-start="{g["media_start"]:.6f}" data-track-index="{1 + (i % 2)}" '
                     f'data-audio-group="voiceover" data-volume="{VOLUME.get(g["block"], 1)}" data-fade-in="0.03" data-fade-out="0.03"></audio>')
    audio.append(f'<audio id="music-arcade" class="clip" src="assets/audio/{b.MUSIC_NAME}" data-start="0" data-duration="{voice_end:.6f}" '
                 'data-track-index="3" data-audio-group="music" data-volume="0.1" data-fade-in="3" data-fade-out="5"></audio>')
    hosts.append(f'<div id="captions-en-aligned" class="clip" data-composition-id="captions-en-aligned" data-composition-src="compositions/captions-en-aligned.html" '
                 f'data-start="0" data-duration="{voice_end + 0.2:.6f}" data-track-index="4" data-track-kind="captions" data-width="1920" data-height="1080" style="z-index:50"></div>')
    root = ('<!doctype html>\n<html lang="en" data-resolution="landscape">\n<head>\n<meta charset="UTF-8" /><meta name="viewport" content="width=1920, height=1080" />\n'
            '<title>SupportPilot AI · v11 review preview</title>\n<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>\n'
            f'<style>{b.MAIN_CSS}\n#root {{ background:{BG}; }}</style>\n</head>\n<body>\n'
            f'<div id="root" data-composition-id="main" data-start="0" data-duration="{total:.6f}" data-width="1920" data-height="1080">\n'
            + "\n".join(audio + hosts) + "\n</div>\n<script>\nwindow.__timelines = window.__timelines || {};\n"
            'const tl = gsap.timeline({ paused:true });\ntl.set("#s01-portal", {opacity:1}, 0);\n'
            + "\n".join(js) + '\nwindow.__timelines["main"] = tl;\n</script>\n</body>\n</html>\n')
    (PROJECT / "index.html").write_text(root, encoding="utf-8")
    (COMPOSITIONS / "captions-en-aligned.html").write_text(b.caption_composition(cues, voice_end + 0.2), encoding="utf-8")
    srt = "\n".join(line for i, q in enumerate(cues, start=1)
                    for line in (str(i), f"{b.timecode(q['start'], True)} --> {b.timecode(q['end'], True)}", q["text"], "")).strip() + "\n"
    (CAPTIONS / "v11-en-aligned.srt").write_text(srt, encoding="utf-8")
    timeline = {
        "resolution": [1920, 1080], "fps": 30, "duration_seconds": round(total, 3), "voice_end_seconds": round(voice_end, 3),
        "qr_on_screen_from": round(t_qr, 3), "qr_silent_hold_seconds": QR_HOLD + END_PAD,
        "narration": [{k: (round(g[k], 3) if isinstance(g[k], float) else g[k]) for k in ("block", "first", "last", "media_start", "media_end", "global_start", "global_end", "text")} for g in S],
        "scenes": [{"id": s.id, "start": round(s.start, 3), "end": round(s.end, 3)} for s in scenes],
        "alignment": "v9 blocks: local faster-whisper word timestamps; 04b, N1, N2: pause-anchored, words = approved text, not ASR",
        "human_listening_reviewed": False,
    }
    (PROJECT / "TIMELINE.json").write_text(json.dumps(timeline, indent=2) + "\n", encoding="utf-8")
    print(f"v11: {len(scenes)} scenes, {len(S)} voice segments, {len(cues)} cues; voice ends {voice_end:.2f}s, QR from {t_qr:.2f}s, total {total:.2f}s")
    for s in scenes:
        print(f"  {s.id:14s} {b.timecode(s.start)} - {b.timecode(s.end)}")


if __name__ == "__main__":
    main()
