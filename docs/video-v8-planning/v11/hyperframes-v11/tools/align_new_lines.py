"""Word timings for N1 and N2 from measured pauses (ffmpeg silencedetect -35 dB / 0.18 s).
Each line has one internal pause, at its first comma. Phrase edges are measured; words inside
a phrase are spread by letter count. Words are the approved text, not a speech-recognition result."""
import json, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_v8 as b
PROJECT = Path(__file__).resolve().parents[1]
LINES = {
    "n1-portal": ("ElevenLabs_2026-12-07T19_32_54_Frank_ivc_s50_sim81_v4.mp3",
                  [("Here,", 0.00, 0.4998), ("a customer asks for help through the team's service portal.", 0.7461, 4.0088)]),
    "n2-jira": ("ElevenLabs_2026-12-07T19_36_11_Frank_ivc_s50_sim81_v4.mp3",
                [("In Jira,", 0.00, 0.7386), ("the agent opens the request, and SupportPilot analyses it in the panel.", 0.9633, 5.5073)]),
}
approved = [l.strip() for l in (PROJECT.parents[1] / "narration-blocks" / "v11-new-lines.txt").read_text(encoding="utf-8").splitlines() if l.strip()]
for (block, (src, phrases)), text in zip(LINES.items(), approved):
    assert " ".join(p[0] for p in phrases) == text, block
    words = []
    for phrase, a, z in phrases:
        toks = re.findall(r"[A-Za-z0-9]+(?:'[A-Za-z0-9]+)*", phrase)
        weights = [len(t) + 2 for t in toks]; t = a
        for tok, w in zip(toks, weights):
            d = (z - a) * w / sum(weights)
            words.append({"text": tok, "start": round(t, 3), "end": round(t + d - 0.02, 3)}); t += d
    assert [re.sub(r"[^a-z0-9]", "", w["text"].lower()) for w in words] == b.normalized_words(text)
    out = {"block": block, "audio": src, "duration_seconds": b.audio_duration(PROJECT / "assets" / "audio" / f"{block}.mp3"),
           "model": "pause-anchored timing (ffmpeg silencedetect -35 dB / 0.18 s); words = approved text, not ASR",
           "language": "en", "exact_word_match_rate": 1.0, "transcript": text, "words": words}
    (PROJECT / "assets" / "audio" / "alignment" / f"{block}.json").write_text(json.dumps(out, indent=2) + "\n", encoding="utf-8")
    print(block, len(words), "words", out["duration_seconds"])
