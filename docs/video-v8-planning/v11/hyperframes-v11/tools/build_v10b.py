"""Build the SupportPilot v10 review composition.

v10 reuses the approved v9 narration MP3s without re-generating, re-voicing or
speed-changing them. It keeps whole sentences only: every cut sits inside a
measured pause of at least 0.4 s between two sentences, at the midpoint of
that pause. Sentence order inside the opening scene is changed once (see
SCENES). Word timings come from local faster-whisper alignments; block 05
uses the fresh 2026-12-07 alignment of the mounted MP3.

The rendering helpers (CSS, cards, shot markup, captions) are imported from
the copied v9 builder in this folder (tools/build_v8.py); v9 itself is never
read or written by this script.
"""
from __future__ import annotations

import html
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_v8 as b  # noqa: E402  (copied helper module, local to v10)

PROJECT = Path(__file__).resolve().parents[1]
PLAN = PROJECT.parents[1]
AUDIO = PROJECT / "assets" / "audio"
ALIGNMENT = AUDIO / "alignment"
COMPOSITIONS = PROJECT / "compositions"
CAPTIONS = PROJECT / "captions"

BLOCKS = [
    "01-intro-install", "02-portal-request", "03-analysis-sources", "04-triage-and-audience", "04b-internal-note",
    "05-mcp-rovo", "06-security-privacy", "07-close",
]
MIN_CUT_PAUSE = 0.4
VOICE_FADE = 0.03
# 04b measures -20.8 LUFS against about -23.0 for the other blocks: -2.2 dB on the clip, file untouched
VOICE_VOLUME = {"04b-internal-note": 0.776}
QR_SILENCE = b.QR_SILENCE  # 12.5 s silent QR hold
QR_LEAD_IN = 8.4           # QR card enters at "Scan the QR code" in block 07

# Each scene: (id, title, [(block, first_sentence, last_sentence)], [(anchor, shot key)])
SCENES = [
    ("scene-01", "01  /  A REAL REQUEST IN JIRA",
     [("01-intro-install", 0, 1), ("02-portal-request", 6, 6), ("01-intro-install", 2, 2), ("03-analysis-sources", 0, 2)],
     [("Every support request starts with a person", "live-jira-request"),
      ("An agent must understand the issue", "request-detail-closeup"),
      ("The agent opens SupportPilot Copilot from the app icon", "live-jira-analysis"),
      ("The panel suggests likely intent", "analysis-redacted"),
      ("The app's configured model", "privacy-in-jira")]),
    ("scene-02", "02  /  WHY THIS DRAFT",
     [("03-analysis-sources", 4, 8)],
     [("Here's why this draft includes a source", "live-jira-source"),
      ("It is a past request, not a knowledge-base article", "source-kind"),
      ("An eligible public answer may come from another customer's request", "source-caution")]),
    ("scene-03", "03  /  TRIAGE, UNDO AND AUDIENCE",
     [("04-triage-and-audience", 0, 6), ("04b-internal-note", 0, 3)],
     [("SupportPilot can suggest a priority and category", "analysis-panel-closeup"),
      ("Jira fields change only when the agent selects Apply triage", "live-jira-triage-applied"),
      ("Undo restores the previous priority", "live-jira-triage-undone"),
      ("The agent can edit the draft", "draft-start"),
      ("An internal note is visible to agents", "draft-actions"),
      ("In this example, the agent approves a public reply", "live-jira-approved"),
      ("and the customer can see it in the portal", "live-portal-public-reply"),
      ("Internal notes stay internal", "draft-actions-internal"),
      ("In Jira, agents see it", "internal-agent-view"),
      ("In the customer portal", "internal-portal-view")]),
    ("scene-04", "04  /  ROVO · SEPARATE INTEGRATION",
     [("05-mcp-rovo", 4, 5)],
     [("Rovo is a separate integration", "rovo-step1"),
      ("then make a second call", "rovo-step2"),
      ("together with the approval token", "rovo-success")]),
    ("scene-05", "05  /  SECURITY AND PRIVACY",
     [("06-security-privacy", 0, 2), ("06-security-privacy", 4, 5)],
     [("A separate test request demonstrates the Security notice", "live-jira-security"),
      ("If Atlassian content moderation blocks a request", "manual-review"),
      ("With an external MCP client", "privacy-external"),
      ("Forge temporarily stores the exact MCP reply", "privacy-retention")]),
    ("scene-06", "06  /  TRY SUPPORTPILOT",
     [("07-close", 0, 3)],
     [("SupportPilot brings a customer request and useful context", "closing-flow"),
      ("The agent stays in control", "human-control-close"),
      ("Scan the QR code for the Devpost project", "outro-qr")]),
]

ROVO_LABEL = "ROVO AGENT · SEPARATE INTEGRATION · REDACTED TEST SITE"
b.LIVE_IMAGE_FILES.update({
    "live-portal-public-reply": ("screen-portal-reply-v10-redacted.png", "CUSTOMER PORTAL · TEST SITE · REDACTED"),
    "live-jira-triage-undone": ("screen-jira-triage-undone-v10-redacted.png", "UNDO · GENUINE JIRA CAPTURE"),
    "live-jira-approved": ("screen-jira-approved-v10-redacted.png", "APPROVED REPLY · GENUINE JIRA CAPTURE"),
    "draft-start": ("draft-start-v10-nocursor-redacted.png", "DRAFT REPLY · GENUINE JIRA CAPTURE · 4 DEC RUN · NAME REDACTED"),
    "draft-actions": ("draft-actions-v10.png", "DRAFT REPLY AND AUDIENCE · GENUINE JIRA CAPTURE · 4 DEC RUN"),
    "live-jira-security": ("live-jira-security-v10-redacted.png", "SECURITY NOTICE · SEPARATE TEST REQUEST · REQUEST TEXT BLURRED"),
    "rovo-step1": ("screen-rovo-step1.png", ROVO_LABEL),
    "rovo-step2": ("screen-rovo-step2.png", ROVO_LABEL),
    "rovo-success": ("screen-rovo-success.png", ROVO_LABEL),
    "draft-actions-internal": ("draft-actions-internal-v10b.png", "AUDIENCE CHOICE · GENUINE JIRA CAPTURE · 4 DEC RUN"),
    "internal-agent-view": ("internal-agent-view-it16-v10b-recrop.png", "AGENT VIEW · JIRA · IT-16 SYNTHETIC TEST REQUEST · 7 DEC · INTERNAL NOTE"),
    "internal-portal-view": ("internal-portal-view-it16-v10b-recrop.png", "CUSTOMER PORTAL · SAME REQUEST IT-16 · NO NOTE IN ACTIVITY"),
})

_v8_diagram_for = b.diagram_for


def diagram_for(key: str) -> str:
    if key == "privacy-external":
        return b.paragraph_markup(
            "External MCP has a different data boundary", "DATA-PATH EXPLANATION · NO MCP RUN SHOWN",
            [("Atlassian Forge", "Returns request-derived tool results to the authorized client."),
             ("External MCP client", "Receives analysis and any proposed reply."),
             ("Client AI provider", "May process that content under its own terms.")],
            "This video does not demonstrate an external MCP run.",
        )
    return _v8_diagram_for(key)


b.diagram_for = diagram_for

TOKEN_RE = re.compile(r"[A-Za-z0-9]+(?:['’][A-Za-z0-9]+)*")

# v10 caption grouping: keeps hyphenated words intact (knowledge-base, two-step),
# breaks at clause punctuation first, and splits a long clause into balanced
# chunks instead of a greedy 7 + orphan split.
CUE_TOKEN_RE = re.compile(r"\d+(?:\.\d+)+(?:[.,;:!?])?|[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*(?:[.,;:!?])?")
CUE_MAX_WORDS = 10
CUE_MAX_CHARS = 58


def _chunk_clause(tokens: list[tuple[str, int]]) -> list[list[tuple[str, int]]]:
    words = sum(n for _, n in tokens)
    chars = len(" ".join(t for t, _ in tokens))
    if words <= CUE_MAX_WORDS and chars <= CUE_MAX_CHARS:
        return [tokens]
    parts = max(-(-words // CUE_MAX_WORDS), -(-chars // CUE_MAX_CHARS))
    while True:
        target = words / parts
        chunks, current, count = [], [], 0
        for token in tokens:
            if current and count + token[1] > target + 0.5 and len(chunks) < parts - 1:
                chunks.append(current)
                current, count = [], 0
            current.append(token)
            count += token[1]
        chunks.append(current)
        if all(_fits(c) for c in chunks):
            return _rebalance(chunks)
        parts += 1


WEAK_END = {"a", "an", "and", "by", "can", "first", "for", "from", "in", "its", "may", "of", "on", "or",
            "previous", "resolved", "the", "to", "up", "when"}


def _fits(chunk: list[tuple[str, int]]) -> bool:
    return sum(n for _, n in chunk) <= CUE_MAX_WORDS and len(" ".join(t for t, _ in chunk)) <= CUE_MAX_CHARS


def _rebalance(chunks: list[list[tuple[str, int]]]) -> list[list[tuple[str, int]]]:
    # Never end a caption line on a function word: carry it to the next line when that line still fits.
    for i in range(len(chunks) - 1):
        while len(chunks[i]) > 1 and chunks[i][-1][0].lower() in WEAK_END and _fits([chunks[i][-1]] + chunks[i + 1]):
            chunks[i + 1].insert(0, chunks[i].pop())
    return chunks


def caption_cues(text: str, words: list[dict], offset: float, limit: float) -> list[dict]:
    tokens = [(tok, len(b.normalized_words(tok))) for tok in CUE_TOKEN_RE.findall(text)]
    tokens = [t for t in tokens if t[1]]
    if sum(n for _, n in tokens) != len(words):
        raise ValueError("Caption tokens do not match aligned words")
    clauses, current = [], []
    for token in tokens:
        current.append(token)
        if re.search(r"[.,;:!?]$", token[0]):
            clauses.append(current)
            current = []
    if current:
        clauses.append(current)
    groups, pending = [], []
    for clause in clauses:
        for chunk in _chunk_clause(clause):
            merged = pending + chunk
            short_lead = pending and sum(n for _, n in pending) <= 2
            fits = sum(n for _, n in merged) <= CUE_MAX_WORDS + (2 if short_lead else 0) and len(" ".join(t for t, _ in merged)) <= CUE_MAX_CHARS
            if pending and fits:
                pending = merged
            else:
                if pending:
                    groups.append(pending)
                pending = chunk
        # a sentence end closes the cue
        if re.search(r"[.!?;:]$", clause[-1][0]) and pending:
            groups.append(pending)
            pending = []
    if pending:
        groups.append(pending)
    cues, cursor = [], 0
    for group in groups:
        n = sum(c for _, c in group)
        first, last = cursor, cursor + n - 1
        cursor += n
        start = max(0.0, offset + float(words[first]["start"]) - 0.025)
        end = min(limit, offset + float(words[last]["end"]) + 0.055)
        cues.append({"text": " ".join(t for t, _ in group), "start": start, "end": end})
    return cues


def sentences(text: str) -> list[str]:
    return re.split(r"(?<=[.;:])\s+(?=[A-Z])", text.strip())


def load_block(block_id: str) -> dict:
    text = (PLAN / "narration-blocks" / f"{block_id}.txt").read_text(encoding="utf-8").strip()
    duration = b.audio_duration(AUDIO / f"{block_id}.mp3")
    payload = json.loads((ALIGNMENT / f"{block_id}.json").read_text(encoding="utf-8"))
    words = payload["words"]
    expected = b.normalized_words(text)
    actual = [re.sub(r"[^a-z0-9]", "", str(w["text"]).lower().replace("’", "'")) for w in words]
    if actual != expected or float(payload["exact_word_match_rate"]) < 0.95:
        raise ValueError(f"Alignment does not match the narration text: {block_id}")
    if abs(float(payload["duration_seconds"]) - duration) > 0.08:
        raise ValueError(f"Alignment duration differs from the mounted MP3: {block_id}")
    spans, cursor = [], 0
    for sentence in sentences(text):
        count = len(TOKEN_RE.findall(sentence))
        spans.append((sentence, cursor, cursor + count - 1))
        cursor += count
    if cursor != len(words):
        raise ValueError(f"Sentence split does not cover every word: {block_id}")
    return {"text": text, "duration": duration, "words": words, "spans": spans,
            "match_rate": float(payload["exact_word_match_rate"]), "alignment_audio": payload.get("audio")}


def segment(block: dict, block_id: str, first: int, last: int) -> dict:
    spans, words = block["spans"], block["words"]
    w0, w1 = spans[first][1], spans[last][2]
    if first == 0:
        a = 0.0
    else:
        pause = words[w0]["start"] - words[w0 - 1]["end"]
        if pause < MIN_CUT_PAUSE:
            raise ValueError(f"No clean pause before sentence {first} in {block_id} ({pause:.3f}s)")
        a = words[w0 - 1]["end"] + pause / 2
    if last == len(spans) - 1:
        z = block["duration"]
    else:
        pause = words[w1 + 1]["start"] - words[w1]["end"]
        if pause < MIN_CUT_PAUSE:
            raise ValueError(f"No clean pause after sentence {last} in {block_id} ({pause:.3f}s)")
        z = words[w1]["end"] + pause / 2
    return {"block": block_id, "first": first, "last": last, "media_start": a, "media_end": z,
            "duration": z - a, "text": " ".join(s for s, _, _ in spans[first:last + 1]),
            "words": [dict(w) for w in words[w0:w1 + 1]]}


def root_html(scenes: list[dict], segments: list[dict], voice_end: float, total: float) -> str:
    audio_tags, hosts = [], []
    for index, seg in enumerate(segments, start=1):
        audio_tags.append(
            f'<audio id="voice-{index:02d}" class="clip" src="assets/audio/{seg["block"]}.mp3" '
            f'data-start="{seg["global_start"]:.6f}" data-duration="{seg["duration"]:.6f}" '
            f'data-media-start="{seg["media_start"]:.6f}" data-track-index="1" data-audio-group="voiceover" '
            f'data-volume="{VOICE_VOLUME.get(seg["block"], 1)}" data-fade-in="{VOICE_FADE}" data-fade-out="{VOICE_FADE}"></audio>'
        )
    for scene in scenes:
        hosts.append(
            f'<div id="{scene["id"]}" class="clip scene-host" data-composition-id="{scene["id"]}" '
            f'data-composition-src="compositions/{scene["id"]}.html" data-start="{scene["start"]:.6f}" '
            f'data-duration="{scene["duration"]:.6f}" data-track-index="0" data-track-kind="graphics" data-width="1920" data-height="1080"></div>'
        )
    outro_at = scenes[-1]["start"] + QR_LEAD_IN
    hosts.append(
        f'<img id="outro-qr" class="clip" src="assets/images/outro-qr-card.png" '
        f'data-start="{outro_at:.6f}" data-duration="{total - outro_at:.6f}" data-track-index="0" '
        f'data-track-kind="graphics" data-width="1920" data-height="1080" data-hold '
        'alt="SupportPilot AI Devpost project QR end card" style="z-index:25;object-fit:fill" />'
    )
    audio_tags.append(
        f'<audio id="music-arcade" class="clip" src="assets/audio/{b.MUSIC_NAME}" data-start="0" '
        f'data-duration="{voice_end:.6f}" data-track-index="2" data-audio-group="music" data-volume="0.1" data-fade-in="3" data-fade-out="5"></audio>'
    )
    hosts.append(
        f'<div id="captions-en-aligned" class="clip" data-composition-id="captions-en-aligned" '
        f'data-composition-src="compositions/captions-en-aligned.html" data-start="0" data-duration="{total:.6f}" '
        'data-track-index="3" data-track-kind="captions" data-width="1920" data-height="1080"></div>'
    )
    js = [f'tl.set("#{scenes[0]["id"]}", {{opacity:1}}, 0);']
    for scene in scenes[1:]:
        js.append(f'tl.fromTo("#{scene["id"]}", {{xPercent:100}}, {{xPercent:0,duration:{b.SCENE_TRANSITION_DURATION:.2f},ease:"power1.inOut"}}, {scene["start"]:.6f});')
    js.append(f'tl.fromTo("#outro-qr", {{xPercent:100}}, {{xPercent:0,duration:{b.SHOT_TRANSITION_DURATION:.2f},ease:"power1.inOut"}}, {outro_at:.6f});')
    return (
        '<!doctype html>\n<html lang="en" data-resolution="landscape">\n<head>\n'
        '<meta charset="UTF-8" /><meta name="viewport" content="width=1920, height=1080" />\n'
        '<title>SupportPilot AI · v10b review preview</title>\n'
        '<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>\n'
        f'<style>{b.MAIN_CSS}</style>\n</head>\n<body>\n'
        f'<div id="root" data-composition-id="main" data-start="0" data-duration="{total:.6f}" data-width="1920" data-height="1080">'
        + "\n".join(audio_tags + hosts) + "</div>\n<script>\n"
        + 'window.__timelines = window.__timelines || {};\n'
        + 'const tl = gsap.timeline({ paused:true });\n' + "\n".join(js) + "\n"
        + 'window.__timelines["main"] = tl;\n</script>\n</body>\n</html>\n'
    )


def main() -> None:
    blocks = {block_id: load_block(block_id) for block_id in BLOCKS}
    scenes, segments, cues = [], [], []
    cursor = 0.0
    for index, (scene_id, title, seg_specs, beats) in enumerate(SCENES):
        scene_start, scene_words, scene_segments = cursor, [], []
        for block_id, first, last in seg_specs:
            seg = segment(blocks[block_id], block_id, first, last)
            seg["global_start"] = cursor
            seg["global_end"] = cursor + seg["duration"]
            seg["scene"] = scene_id
            local = cursor - scene_start - seg["media_start"]
            scene_words.extend({**w, "start": w["start"] + local, "end": w["end"] + local} for w in seg["words"])
            cues.extend(caption_cues(seg["text"], seg["words"], cursor - seg["media_start"], seg["global_end"]))
            cursor = seg["global_end"]
            scene_segments.append(seg)
            segments.append(seg)
        speech = cursor - scene_start
        last_scene = index == len(SCENES) - 1
        duration = speech + (QR_SILENCE if last_scene else b.SCENE_OVERLAP)
        b.SHOT_BEATS[scene_id] = beats
        shots = b.make_shots(scene_id, scene_words, duration)
        (COMPOSITIONS / f"{scene_id}.html").write_text(b.scene_html(scene_id, title, shots, duration), encoding="utf-8")
        for shot in shots:
            shot["global_start"] = round(scene_start + shot["start"], 6)
            shot["global_end"] = round(scene_start + shot["start"] + shot["duration"], 6)
        scenes.append({"id": scene_id, "title": title, "start": scene_start, "speech_end": cursor,
                       "duration": duration, "shots": shots,
                       "segments": [{k: s[k] for k in ("block", "first", "last", "media_start", "media_end", "duration", "global_start", "global_end", "text")} for s in scene_segments]})
    voice_end = cursor
    total = voice_end + QR_SILENCE
    if total > 297:
        raise ValueError("v10b preview exceeds 4:57")
    b.resolve_caption_overlaps(cues)
    (COMPOSITIONS / "captions-en-aligned.html").write_text(b.caption_composition(cues, total), encoding="utf-8")
    srt = "\n".join(
        line for i, cue in enumerate(cues, start=1)
        for line in (str(i), f"{b.timecode(cue['start'], True)} --> {b.timecode(cue['end'], True)}", cue["text"], "")
    ).strip() + "\n"
    (CAPTIONS / "v10b-en-aligned.srt").write_text(srt, encoding="utf-8")
    (PROJECT / "index.html").write_text(root_html(scenes, segments, voice_end, total), encoding="utf-8")
    timeline = {
        "resolution": [1920, 1080], "fps": 30,
        "duration_seconds": round(total, 6), "voice_end_seconds": round(voice_end, 6),
        "qr_silent_hold_seconds": QR_SILENCE,
        "qr_card_on_screen_seconds": round(total - (scenes[-1]["start"] + QR_LEAD_IN), 6),
        "narration_edit": "whole-sentence cuts of the approved MP3s at measured pause midpoints; no speed change; block 04b newly generated by the owner on 2026-12-07 (approved text), played at 0.776 volume to match the other blocks",
        "alignment": {
            "method": "local faster-whisper-small word timestamps; block 05 freshly aligned on 2026-12-07 (94/94 words); block 04b pause-anchored (8 measured phrases), words = approved text, not ASR-verified",
            "match_rates": {k: v["match_rate"] for k, v in blocks.items()},
            "human_listening_reviewed": False, "external_audio_upload": False,
        },
        "music": {"file": b.MUSIC_NAME, "gain": 0.1, "fade_in_seconds": 3, "fade_out_seconds": 5,
                  "ends_at_voice_end": round(voice_end, 6), "audition_status": "not listened to by an agent"},
        "mcp_evidence": "No MCP run is shown or claimed. External MCP appears only as a data-path explanation card labelled 'no MCP run shown'.",
        "scenes": [{**s, "start": round(s["start"], 6), "speech_end": round(s["speech_end"], 6), "duration": round(s["duration"], 6)} for s in scenes],
    }
    (PROJECT / "TIMELINE.json").write_text(json.dumps(timeline, indent=2, default=float) + "\n", encoding="utf-8")
    rows = ["| Scene | Start | Speech end | Shots |", "|---|---:|---:|---|"]
    for s in scenes:
        rows.append(f"| {s['title']} | {b.timecode(s['start'])} | {b.timecode(s['speech_end'])} | "
                    + " → ".join(f"{sh['key']} ({b.timecode(sh['global_start'])})" for sh in s["shots"]) + " |")
    seg_rows = ["| # | Block | Sentences | Media in | Media out | Timeline start | Duration |", "|---:|---|---|---:|---:|---:|---:|"]
    for i, seg in enumerate(segments, start=1):
        seg_rows.append(f"| {i} | {seg['block']} | {seg['first'] + 1}–{seg['last'] + 1} | {seg['media_start']:.3f} | {seg['media_end']:.3f} | {b.timecode(seg['global_start'])} | {seg['duration']:.3f} |")
    (PROJECT / "STORYBOARD.md").write_text(
        "# v10b storyboard (generated by tools/build_v10b.py)\n\n" + "\n".join(rows)
        + "\n\n## Narration segments\n\n" + "\n".join(seg_rows)
        + f"\n\nVoice ends at {b.timecode(voice_end)}; silent QR hold {QR_SILENCE:.1f} s; preview ends at {b.timecode(total)}.\n",
        encoding="utf-8")
    print(f"v10b: {len(scenes)} scenes, {sum(len(s['shots']) for s in scenes)} shots, {len(segments)} voice segments, {len(cues)} cues")
    print(f"voice {voice_end:.3f}s, total {total:.3f}s, QR card on screen {timeline['qr_card_on_screen_seconds']:.3f}s")


if __name__ == "__main__":
    main()
