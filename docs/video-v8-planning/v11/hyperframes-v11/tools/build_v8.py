from __future__ import annotations

import html
import json
import re
import shutil
import subprocess
from pathlib import Path

PROJECT = Path(__file__).resolve().parents[1]
PLAN = PROJECT.parents[1]
REPO = PROJECT.parents[3]
ASSETS = PROJECT / "assets"
IMAGES = ASSETS / "images"
VIDEO = ASSETS / "video"
AUDIO = ASSETS / "audio"
ALIGNMENT = AUDIO / "alignment"
COMPOSITIONS = PROJECT / "compositions"
CAPTIONS = PROJECT / "captions"

NARRATION = [
    ("01-intro-install", "ElevenLabs_2026-12-05T18_57_45_Frank_ivc_s50_sim81_v4.mp3"),
    ("02-portal-request", "narration-blocks/revisions/2026-12-06/02-portal-request_ElevenLabs_2026-12-06T21_24_59_Frank_ivc_s50_sim81_v4.mp3"),
    ("03-analysis-sources", "ElevenLabs_2026-12-05T19_02_23_Frank_ivc_s50_sim81_v4.mp3"),
    ("04-triage-and-audience", "ElevenLabs_2026-12-05T19_04_58_Frank_ivc_s50_sim81_v4.mp3"),
    ("05-mcp-rovo", "v9/ElevenLabs_2026-12-06T23_52_36_Frank_ivc_s50_sim81_v4.mp3"),
    ("06-security-privacy", "ElevenLabs_2026-12-05T19_08_29_Frank_ivc_s50_sim81_v4.mp3"),
    ("07-close", "ElevenLabs_2026-12-05T19_11_03_Frank_ivc_s50_sim81_v4.mp3"),
]
BLOCK_TEXTS = [f"{block_id}.txt" for block_id, _ in NARRATION]
MUSIC_NAME = "instrumental_arcade_esportivo_4m45.mp3"
QR_SILENCE = 12.5
SHOT_OVERLAP = 0.55
SHOT_TRANSITION_DURATION = 0.50
SCENE_OVERLAP = 0.68
SCENE_TRANSITION_DURATION = 0.62

SHOT_BEATS = {
    "01-intro-install": [
        ("Every support request starts with a person", "person-first"),
        ("An agent must understand the issue", "request-detail-closeup"),
        ("SupportPilot helps with that first pass", "human-first-pass"),
        ("A Jira site admin installs SupportPilot once", "admin-install-link"),
        ("Customers use the team's existing service portal", "link-types"),
    ],
    "02-portal-request": [
        ("The support team shares its own service portal link", "link-illustration"),
        ("This handoff is illustrative", "portal-handoff"),
        ("The portal footage shows a customer entering the form", "portal-form-video"),
        ("A separate graphic explains the usual route into a Jira queue", "jira-queue-handoff"),
        ("Next, we switch to an existing Jira test request", "live-jira-request"),
        ("The agent opens SupportPilot Copilot from the app icon", "live-jira-analysis"),
    ],
    "03-analysis-sources": [
        ("The panel suggests likely intent", "live-jira-analysis"),
        ("The app's configured model", "architecture-in-jira"),
        ("Treat the analysis as guidance", "analysis-guidance"),
        ("If the AI result cannot be used", "rules-fallback"),
        ("Here's why this draft includes a source", "live-jira-source"),
        ("In this example, SupportPilot cites a similar resolved request", "source-relevance"),
        ("It is a past request, not a knowledge-base article", "source-kind"),
        ("Internal notes are excluded", "source-internal-notes"),
        ("An eligible public answer may come from another customer's request", "source-caution"),
        ("Matching site articles may appear too", "source-articles"),
    ],
    "04-triage-and-audience": [
        ("SupportPilot can suggest a priority and category", "triage-intro"),
        ("Jira fields change only when the agent selects Apply triage", "live-jira-triage-applied"),
        ("The panel confirms the change", "live-jira-triage-undone"),
        ("The agent can edit the draft", "live-jira-audience"),
        ("Nothing is posted until an agent chooses an action", "human-approval-gate"),
        ("In this example, the agent approves a public reply", "live-jira-approved"),
        ("and the customer can see it in the portal", "live-portal-public-reply"),
    ],
    "05-mcp-rovo": [
        ("External MCP is separate", "mcp-separation"),
        ("A connected client can request read-only analysis", "mcp-proposal"),
        ("A Jira agent reviews the exact text and audience", "mcp-approval"),
        ("Rovo is a separate integration", "rovo-step1"),
        ("then make a second call", "rovo-step2"),
        ("approval token", "rovo-success"),
    ],
    "06-security-privacy": [
        ("A separate test request demonstrates the Security notice", "live-jira-security"),
        ("SupportPilot treats instructions inside customer text as data", "security-data"),
        ("If Atlassian content moderation blocks a request", "manual-review"),
        ("Inside Jira, analysis uses Claude Haiku", "privacy-in-jira"),
        ("With an external MCP client", "privacy-external"),
        ("Forge temporarily stores the exact MCP reply", "privacy-retention"),
    ],
    "07-close": [
        ("SupportPilot brings a customer request and useful context", "closing-flow"),
        ("The agent stays in control", "human-control-close"),
        ("Scan the QR code for the Devpost project", "outro-qr"),
    ],
}

SECTION_TITLES = [
    "01  /  START WITH A PERSON",
    "02  /  PORTAL TO JIRA",
    "03  /  ANALYSIS AND SOURCES",
    "04  /  TRIAGE AND AUDIENCE",
    "05  /  MCP AND ROVO",
    "06  /  SECURITY AND PRIVACY",
    "07  /  TRY SUPPORTPILOT",
]

IMAGE_FILES = {
    "analysis-redacted": "analysis-redacted.png",
    "request-detail-closeup": "request-detail-closeup.png",
    "analysis-panel-closeup": "analysis-panel-closeup.png",
    "install-step-1": "install-step-1.png",
    "handoff-illustration": "handoff-illustration.png",
    "link-illustration": "link-illustration.png",
    "request-safe": "request-safe.png",
    "apply-redacted": "apply-redacted.png",
    "undo-redacted": "undo-redacted.png",
    "approved-redacted": "approved-redacted.png",
    "portal-redacted": "portal-redacted.png",
    "source-redacted": "source-redacted.png",
    "architecture-in-jira": "architecture-in-jira.png",
    "security-notice": "security-notice.png",
    "rovo-step1": "rovo-step1.png",
    "rovo-step2": "rovo-step2.png",
    "outro-qr": "devpost-qr.png",
}
LIVE_IMAGE_FILES = {
    "live-jira-request": ("live-jira-request.png", "JIRA SERVICE MANAGEMENT · TEST REQUEST"),
    "live-jira-analysis": ("screen-jira-analysis.png", "SUPPORTPILOT COPILOT · GENUINE JIRA CAPTURE"),
    "live-jira-source": ("screen-jira-source.png", "WHY THIS DRAFT · GENUINE JIRA CAPTURE"),
    "live-jira-triage-applied": ("screen-jira-triage-applied.png", "APPLY TRIAGE · GENUINE JIRA CAPTURE"),
    "live-jira-triage-undone": ("screen-jira-triage-undone.png", "UNDO · GENUINE JIRA CAPTURE"),
    "live-jira-audience": ("live-jira-audience.png", "REPLY AUDIENCE · JIRA CAPTURE"),
    "live-jira-approved": ("screen-jira-approved.png", "APPROVED REPLY · GENUINE JIRA CAPTURE"),
    "live-portal-public-reply": ("screen-portal-reply.png", "CUSTOMER PORTAL · GENUINE TEST-SITE CAPTURE"),
    "live-jira-security": ("live-jira-security.png", "SECURITY NOTICE · SEPARATE TEST REQUEST"),
    "rovo-step1": ("screen-rovo-step1.png", "ROVO · SEPARATE FROM MCP"),
    "rovo-step2": ("screen-rovo-step2.png", "ROVO · SEPARATE FROM MCP"),
    "rovo-success": ("screen-rovo-success.png", "ROVO · SEPARATE FROM MCP"),
}
VIDEO_FILES = {
    "portal-form-video": ("portal-submit-safe.mp4", "REAL TEST PORTAL · SAMPLE REQUEST FORM", 6.0),
}
DIAGRAMS = {
    "human-first-pass", "admin-install-link", "link-types", "rules-fallback",
    "source-relevance", "source-kind", "source-internal-notes", "source-caution", "source-articles",
    "person-first", "jira-queue-handoff", "analysis-guidance",
    "triage-intro", "draft-before-send", "audience-definition", "human-approval-gate",
    "portal-handoff", "mcp-separation", "mcp-proposal", "mcp-approval",
    "security-data", "manual-review", "privacy-in-jira", "privacy-external",
    "privacy-retention", "closing-flow", "human-control-close",
}

SCENE_CSS = """
#root { position:absolute; inset:0; overflow:hidden; background:#07192c; color:#10243c; font-family:Inter,Arial,sans-serif; }
.clip { position:absolute; inset:0; width:100%; height:100%; overflow:hidden; }
.scene-host,.shot { background:#07192c; }
.stage-position { position:absolute; left:50%; top:76px; width:1580px; height:888.75px; transform:translateX(-50%); }
.stage { position:relative; width:100%; height:100%; overflow:hidden; transform-origin:center center; border:1px solid rgba(198,215,233,.8); border-radius:12px; background:#eff4f9; box-shadow:0 24px 70px rgba(0,0,0,.3); }
.screen { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; background:#eef3f9; }
.live-shot { background:#eef3f9; }
.live-screen { position:absolute; inset:0; display:block; width:100%; height:100%; object-fit:contain; background:#eef3f9; }
.live-capture-label { position:absolute; left:34px; top:30px; z-index:5; padding:10px 16px; border:1px solid rgba(255,255,255,.2); border-radius:99px; background:rgba(7,25,44,.9); color:#fff; font-size:28px; font-weight:800; letter-spacing:.05em; box-shadow:0 4px 18px rgba(0,0,0,.2); }
.source-summary { position:absolute; top:25%; right:4.2%; width:35%; min-height:42%; padding:32px 38px; display:flex; flex-direction:column; align-items:flex-start; justify-content:center; border:2px solid #ed704a; border-radius:22px; background:rgba(255,255,255,.98); box-shadow:0 18px 48px rgba(13,35,59,.18); color:#10243c; }
.source-summary span { color:#b64a2e; font-size:18px; font-weight:850; letter-spacing:.12em; }
.source-summary strong { margin-top:12px; color:#1769e0; font-size:90px; line-height:.95; letter-spacing:-.06em; }
.source-summary b { margin-top:2px; font-size:28px; }
.source-summary p { margin:16px 0 6px; font-size:28px; font-weight:750; }
.source-summary small { color:#526b84; font-size:28px; }
.proof-label { position:absolute; right:24px; top:22px; z-index:4; padding:10px 16px; border-radius:99px; background:#092344; color:#fff; font-size:28px; font-weight:850; letter-spacing:.06em; box-shadow:0 5px 20px rgba(0,0,0,.2); }
.diagram-board { position:absolute; inset:0; display:flex; flex-direction:column; justify-content:center; padding:56px 76px 44px; background:radial-gradient(ellipse at 88% 5%,#dbeaff 0,transparent 35%),#f1f5fa; }
.diagram-top { display:flex; align-items:center; justify-content:space-between; gap:24px; }
.diagram-brand { color:#1769e0; font-size:28px; font-weight:850; letter-spacing:.12em; }
.diagram-badge { max-width:760px; padding:8px 12px; border:1px solid #f1b49f; border-radius:99px; background:#fff3ee; color:#a54227; text-align:center; font-size:28px; font-weight:850; letter-spacing:.02em; }
.diagram-board h1 { margin:24px 0 27px; color:#10243c; font-size:49px; line-height:1.04; letter-spacing:-.04em; }
.diagram-steps { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:18px; }
.diagram-step { position:relative; min-height:340px; padding:24px 23px; border:2px solid #c8d7e8; border-radius:18px; background:#fff; box-shadow:0 14px 34px rgba(27,58,88,.08); }
.diagram-step:not(:last-child):after { content:"→"; position:absolute; top:43%; right:-27px; z-index:2; color:#ed704a; font-size:30px; font-weight:850; }
.step-number { display:grid; place-items:center; width:44px; height:44px; border-radius:50%; background:#1769e0; color:#fff; font-size:28px; font-weight:850; }
.diagram-step strong { display:block; margin-top:18px; color:#10243c; font-size:32px; line-height:1.08; }
.diagram-step p { margin-top:10px; color:#526b84; font-size:28px; line-height:1.2; }
.diagram-note { margin:20px 0 0; padding:12px 18px; border-left:4px solid #ed704a; background:#e8eef6; color:#354f69; font-size:28px; line-height:1.2; }
.diagram-board.cards-2 .diagram-steps { grid-template-columns:repeat(2,minmax(0,1fr)); }
.diagram-board.cards-3 .diagram-steps { grid-template-columns:repeat(3,minmax(0,1fr)); }
.diagram-board.cards-2 .diagram-step,.diagram-board.cards-3 .diagram-step { min-height:300px; }
.outro-board { position:absolute; inset:0; display:grid; grid-template-columns:1fr 380px; align-items:center; gap:45px; padding:64px 76px; background:radial-gradient(ellipse at 85% 8%,#dbeaff 0,transparent 34%),linear-gradient(135deg,#f3f7fc,#eaf1f9); }
.outro-copy { color:#10243c; }
.outro-brand { color:#1769e0; font-size:28px; font-weight:850; letter-spacing:.14em; }
.outro-copy h1 { margin:22px 0 14px; font-size:58px; line-height:1; letter-spacing:-.045em; }
.outro-copy p { margin:0; color:#334f6d; font-size:30px; line-height:1.3; }
.outro-resources { margin-top:24px; color:#10243c; font-size:28px; font-weight:750; }
.outro-resources i { padding:0 7px; color:#b74a30; font-style:normal; }
.outro-copy small { display:block; margin-top:20px; color:#526b84; font-size:28px; }
.outro-note { margin-top:24px; padding:14px 18px; border-left:4px solid #ed704a; background:#e2eaf4; color:#354f69; font-size:28px; line-height:1.25; }
.qr-card { display:grid; place-items:center; width:340px; height:340px; padding:20px; border:2px solid #cfdaea; border-radius:24px; background:white; box-shadow:0 20px 60px rgba(22,54,88,.15); }
.qr-card img { width:100%; height:100%; object-fit:contain; image-rendering:pixelated; }
.audience-board { background:radial-gradient(ellipse at 50% 12%,#173b62 0,transparent 60%),#07192c; color:#f4f8fd; }
.audience-inner { position:absolute; inset:0; padding:148px 140px 100px; text-align:center; }
.audience-kicker { color:#9bb5d1; font-size:28px; font-weight:800; letter-spacing:.12em; }
.audience-heading { margin:18px 0 10px; color:#fff; font-size:54px; line-height:1.05; letter-spacing:-.04em; }
.audience-subtitle { color:#c4d4e5; font-size:25px; }
.audience-outcomes { position:absolute; left:250px; right:250px; bottom:150px; display:grid; grid-template-columns:1fr 1fr; gap:40px; }
.audience-outcome { padding:16px 20px; border:1px solid #496785; border-radius:14px; background:#102b48; color:#fff; font-size:28px; font-weight:800; }
.audience-outcome em { display:block; margin-top:6px; color:#b8cbe0; font-size:28px; font-style:normal; font-weight:600; }
.footage { opacity:0; background:#07192c; }
.portal-footage { box-sizing:border-box; inset:6%; width:88%; height:88%; object-fit:contain; border:2px solid rgba(198,215,233,.82); border-radius:18px; box-shadow:0 22px 64px rgba(0,0,0,.32); }
.footage-label-clip { background:transparent; pointer-events:none; }
.footage-label { position:absolute; right:132px; top:90px; left:auto; display:block; width:max-content; max-width:720px; padding:10px 16px; border:1px solid rgba(255,255,255,.28); border-radius:99px; background:rgba(7,25,44,.92); color:#fff; font-size:28px; font-weight:850; letter-spacing:.04em; }
.audience-board { position:absolute; inset:0; background:radial-gradient(ellipse at 50% 12%,#173b62 0,transparent 60%),#07192c; color:#f4f8fd; }
.audience-inner { position:absolute; inset:0; padding:102px 140px 70px; text-align:center; }
.audience-kicker { color:#9bb5d1; font-size:28px; font-weight:800; letter-spacing:.1em; }
.audience-heading { margin:16px 0 8px; color:#fff; font-size:54px; line-height:1.05; letter-spacing:-.04em; }
.audience-subtitle { color:#c4d4e5; font-size:28px; }
.audience-controls-frame { position:absolute; left:130px; right:130px; top:410px; padding:16px 24px; border:2px solid #ed704a; border-radius:14px; background:#fff; box-shadow:0 16px 42px rgba(0,0,0,.35); }
.audience-controls-frame img { display:block; width:100%; height:auto; object-fit:contain; }
.audience-outcomes { position:absolute; left:250px; right:250px; bottom:95px; display:grid; grid-template-columns:1fr 1fr; gap:40px; }
.audience-outcome { padding:16px 20px; border:1px solid #496785; border-radius:14px; background:#102b48; color:#fff; font-size:28px; font-weight:800; }
.audience-outcome em { display:block; margin-top:6px; color:#b8cbe0; font-size:28px; font-style:normal; font-weight:600; }
.caption-wrap { position:absolute; left:50%; bottom:25px; z-index:55; display:flex; width:1500px; min-height:60px; align-items:center; justify-content:center; transform:translateX(-50%); pointer-events:none; }
.caption-card { max-width:100%; padding:11px 22px; border:1px solid rgba(255,255,255,.24); border-radius:14px; background:rgba(5,20,37,.94); color:#fff; text-align:center; font-size:29px; font-weight:650; line-height:1.18; letter-spacing:.005em; box-shadow:0 10px 26px rgba(0,0,0,.2); }
"""
MAIN_CSS = """
html,body { width:1920px; height:1080px; margin:0; overflow:hidden; background:#07192c; }
#root { position:relative; width:100%; height:100%; overflow:hidden; background:#07192c; }
.clip { position:absolute; inset:0; width:100%; height:100%; overflow:hidden; }
"""


def normalized_words(text: str) -> list[str]:
    return [re.sub(r"[^a-z0-9]", "", word.lower().replace("’", "'")) for word in re.findall(r"[A-Za-z0-9]+(?:['’][A-Za-z0-9]+)*", text)]


def audio_duration(path: Path) -> float:
    result = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
        check=True, capture_output=True, text=True,
    )
    return float(result.stdout.strip())


def read_blocks() -> list[str]:
    return [(PLAN / "narration-blocks" / name).read_text(encoding="utf-8").strip() for name in BLOCK_TEXTS]


def read_alignments(blocks: list[str], durations: list[float]) -> list[list[dict]]:
    result = []
    for (block_id, _filename), text, measured_duration in zip(NARRATION, blocks, durations):
        path = ALIGNMENT / f"{block_id}.json"
        if not path.is_file():
            raise FileNotFoundError(f"Local word alignment is required before building: {path}")
        payload = json.loads(path.read_text(encoding="utf-8"))
        words = payload.get("words", [])
        expected = normalized_words(text)
        actual = [re.sub(r"[^a-z0-9]", "", str(item["text"]).lower().replace("’", "'")) for item in words]
        match_rate = float(payload.get("exact_word_match_rate", 0))
        if len(words) != len(expected) or actual != expected or match_rate < 0.95:
            raise ValueError(f"Alignment for {block_id} does not reliably match the narration text.")
        if abs(float(payload["duration_seconds"]) - measured_duration) > 0.08:
            raise ValueError(f"Alignment duration changed for {block_id}; rebuild timing from current audio.")
        for word in words:
            word["start"] = max(0.0, min(measured_duration, float(word["start"])))
            word["end"] = max(word["start"] + 0.015, min(measured_duration, float(word["end"])))
        result.append(words)
    return result


def find_anchor_time(words: list[dict], phrase: str, block_id: str) -> float:
    target = normalized_words(phrase)
    source = [re.sub(r"[^a-z0-9]", "", str(item["text"]).lower().replace("’", "'")) for item in words]
    for index in range(len(source) - len(target) + 1):
        if source[index:index + len(target)] == target:
            return float(words[index]["start"])
    raise ValueError(f"Could not find shot anchor in {block_id}: {phrase}")


def paragraph_markup(title: str, badge: str, items: list[tuple[str, str]], note: str = "") -> str:
    cards = "".join(
        '<div class="diagram-step"><span class="step-number">{}</span><strong>{}</strong><p>{}</p></div>'.format(
            index + 1, html.escape(label), html.escape(detail)
        )
        for index, (label, detail) in enumerate(items)
    )
    note_html = '<p class="diagram-note">{}</p>'.format(html.escape(note)) if note else ""
    return (
        f'<div class="diagram-board cards-{len(items)}"><div class="diagram-top">'
        f'<span class="diagram-brand">SUPPORTPILOT AI</span><span class="diagram-badge">{html.escape(badge)}</span></div>'
        f'<h1>{html.escape(title)}</h1><div class="diagram-steps">{cards}</div>{note_html}</div>'
    )


def diagram_for(key: str) -> str:
    diagrams = {
        "human-first-pass": (
            "A first pass for the agent", "EDITORIAL EXPLANATION · NOT A CAPTURE",
            [("Customer request", "The issue and its context enter Jira Service Management."),
             ("Useful first pass", "SupportPilot suggests a summary, source and reply."),
             ("Agent decides", "The person reviews, edits and chooses what happens next.")],
            "Analysis is guidance; SupportPilot does not make the agent's decision.",
        ),
        "person-first": (
            "Support starts with a person", "THE SUPPORT MOMENT · EDITORIAL OPENING",
            [("A customer needs help", "A real issue arrives through the service team."),
             ("An agent needs context", "The agent must understand what is happening." )],
            "SupportPilot helps prepare a first pass; the agent makes the decision.",
        ),
        "jira-queue-handoff": (
            "From portal request to the Jira queue", "REQUEST ROUTING · EDITORIAL EXPLANATION",
            [("Customer submits", "The request enters the team's existing service portal."),
             ("Jira Service Management", "Routes it into the service team's queue."),
             ("Agent opens the issue", "SupportPilot is available in the Jira agent view.")],
            "Routing is illustrated, not a Jira automation capture.",
        ),
        "analysis-guidance": (
            "Analysis is a starting point for the agent", "AGENT REVIEW · EDITORIAL EXPLANATION",
            [("Intent", "A suggested issue type."),
             ("Urgency and sentiment", "Signals the agent can check against the request."),
             ("Summary", "A concise starting point for review.")],
            "Suggestions do not make decisions or send a reply.",
        ),
        "admin-install-link": (
            "Install SupportPilot for the team", "ADMIN INSTALL PATH · EDITORIAL EXPLANATION",
            [("Devpost project page", "The admin opens the SupportPilot app-install link."),
             ("Jira Cloud site", "The admin chooses the team's site."),
             ("One team install", "SupportPilot is installed for the support team.")],
            "This link is for the Jira site admin. It is not the customer's support portal.",
        ),
        "link-types": (
            "Two different links serve two different people", "CUSTOMER JOURNEY · EDITORIAL EXPLANATION",
            [("App-install link", "Devpost project page → Jira site admin installs once."),
             ("Service-portal link", "The support team shares its own JSM portal with customers.")],
            "SupportPilot does not send the customer portal link; customers do not install the app.",
        ),
        "portal-handoff": (
            "The customer uses the team's existing portal", "CUSTOMER JOURNEY · EDITORIAL ILLUSTRATION",
            [("Team shares its portal URL", "Support sends its existing service link to the customer."),
             ("Customer submits a request", "The customer describes the issue in that portal."),
             ("Jira receives the request", "The service team handles it in its queue.")],
            "The handoff is illustrative. SupportPilot does not send the link.",
        ),
        "rules-fallback": (
            "AI is the configured first path", "WORKFLOW EXPLANATION · NOT A CAPTURE",
            [("Jira request", "The issue panel sends the analysis request through Forge."),
             ("Claude Haiku", "Atlassian-hosted model returns the first-pass analysis."),
             ("Rules fallback", "If the AI result cannot be used, the panel labels the fallback.")],
            "Both paths give suggestions for an agent to review.",
        ),
        "source-kind": (
            "A past request is different from a help article", "SOURCE TYPE · EDITORIAL EXPLANATION",
            [("Past Jira request", "An earlier customer issue and its eligible public answer."),
             ("Knowledge-base article", "A help page published for the support team." )],
            "",
        ),
        "source-relevance": (
            "A similar resolved request provides context", "SOURCE DETAIL · EDITORIAL EXPLANATION",
            [("95% relevance", "The cited item is a similar resolved request in this project."),
             ("Not a knowledge-base article", "This example comes from an earlier Jira request."),
             ("Agent checks the match", "A score supports review; it does not guarantee a fit.")],
            "",
        ),
        "source-internal-notes": (
            "Internal notes do not become source answers", "SOURCE FILTER · EDITORIAL EXPLANATION",
            [("Eligible public answer", "May be considered as past-request context."),
             ("Internal note", "Excluded from the past-request source filter."),
             ("Agent review", "Check relevance and personal details before reuse.")],
            "The filter and source review preserve the agent's responsibility.",
        ),
        "source-caution": (
            "Review a cross-request match", "AGENT REVIEW · EDITORIAL EXPLANATION",
            [("Another request", "An eligible public answer may come from another customer."),
             ("Check relevance", "Confirm it addresses the current issue."),
             ("Check personal details", "Avoid details that do not belong in this reply.")],
            "A score helps the agent inspect the match; it is not a privacy guarantee.",
        ),
        "source-articles": (
            "Other source types may appear", "SOURCE DETAIL · EDITORIAL EXPLANATION",
            [("Site help articles", "Matching articles may appear when available."),
             ("Built-in samples", "Used only when no real site source is available."),
             ("Clearly labelled", "Sample articles are identified as samples.")],
            "",
        ),
        "human-approval-gate": (
            "A human chooses the audience", "JIRA PANEL · WORKFLOW EXPLANATION",
            [("Edit the draft", "Review and change the suggested wording."),
             ("Choose internal", "An internal note is visible to agents."),
             ("Choose public", "An approved reply is visible to the customer.")],
            "Nothing is posted until the agent selects an action.",
        ),
        "triage-intro": (
            "Triage suggestions do not change Jira by themselves", "TRIAGE WORKFLOW · EDITORIAL EXPLANATION",
            [("Suggested priority", "SupportPilot recommends a starting point."),
             ("Suggested category", "The agent can review the likely intent."),
             ("Agent applies the change", "Jira changes only after Apply triage.")],
            "The agent can inspect the result and use Undo.",
        ),
        "draft-before-send": (
            "The response remains editable", "AGENT WORKFLOW · EDITORIAL EXPLANATION",
            [("Review the draft", "Check that the reply fits the request."),
             ("Edit the wording", "The agent can change it before posting."),
             ("Choose the audience", "Select an internal note or public reply.")],
            "The draft is a suggestion. The agent decides whether to use it.",
        ),
        "audience-definition": (
            "Choose who will see the response", "VISIBILITY · EDITORIAL EXPLANATION",
            [("Internal note", "Visible to support agents only."),
             ("Public reply", "Visible to the customer in the service portal.")],
            "Labels match the real Jira controls.",
        ),
        "mcp-separation": (
            "External MCP is a separate route", "ILLUSTRATIVE WORKFLOW · NO RUN CAPTURED",
            [("Jira issue panel", "The standard in-Jira SupportPilot experience."),
             ("External MCP client", "A separate client can call the enabled tools."),
             ("Rovo Agent", "A distinct Atlassian agent integration.")],
            "These are separate integrations. This graphic does not show an MCP execution.",
        ),
        "mcp-proposal": (
            "An MCP client can request a proposal", "ILLUSTRATIVE WORKFLOW · NO RUN CAPTURED",
            [("Read-only analysis", "The connected client requests context for one issue."),
             ("Proposed reply", "The client receives draft wording."),
             ("Intended audience", "The proposal identifies internal or public visibility.")],
            "Conceptual explanation only; no client call or result is pictured.",
        ),
        "mcp-approval": (
            "Publication remains behind agent approval", "ILLUSTRATIVE WORKFLOW · NO RUN CAPTURED",
            [("Show exact text", "The Jira panel presents the proposal and audience."),
             ("Human review", "An agent reviews the exact wording and visibility."),
             ("Approve or stop", "Only a deliberate approval can permit publication.")],
            "No approval, MCP publish result, or API response is shown here.",
        ),
        "security-data": (
            "Instructions in a request stay data", "SECURITY BEHAVIOUR · EDITORIAL EXPLANATION",
            [("Read the request", "SupportPilot analyses the customer's stated issue."),
             ("Ignore embedded commands", "Request text cannot approve a reply or change policy."),
             ("Keep agent control", "The agent reviews the draft and any warning.")],
            "",
        ),
        "manual-review": (
            "A moderation block goes to manual review", "SAFETY PATH · EDITORIAL EXPLANATION",
            [("Atlassian moderation", "May block a request from AI analysis."),
             ("Manual-review status", "The panel explains that the request needs human handling."),
             ("Agent follow-up", "The support team decides the next step.")],
            "Process explanation, not a screenshot of a moderation result.",
        ),
        "privacy-in-jira": (
            "Analysis inside Jira", "ARCHITECTURE EXPLANATION · NOT A CAPTURE",
            [("Jira request", "The request is handled within the Atlassian workflow."),
             ("SupportPilot on Forge", "The issue panel prepares the analysis."),
             ("Claude Haiku", "Accessed through Atlassian Forge language-model service.")],
            "This is the in-Jira path, separate from an external MCP client.",
        ),
        "privacy-external": (
            "External MCP has a different data boundary", "ARCHITECTURE EXPLANATION · NOT A CAPTURE",
            [("Atlassian Forge", "Returns request-derived tool results to the authorized client."),
             ("External MCP client", "Receives analysis and any proposed reply."),
             ("Client AI provider", "May process that content under its own terms.")],
            "The external client and its AI provider are outside the in-Jira path.",
        ),
        "privacy-retention": (
            "A short-lived MCP approval record", "RETENTION EXPLANATION · NOT A CAPTURE",
            [("Exact reply and metadata", "Temporarily stored in Forge for the approval flow."),
             ("15-minute TTL", "The proposal is available during the approval window."),
             ("Up to 48 hours", "Expired records may remain before Forge deletes them.")],
            "The app does not retain ordinary request text or AI output after analysis.",
        ),
        "closing-flow": (
            "Support for people, with context", "EDITORIAL SUMMARY · NOT A CAPTURE",
            [("Customer request", "The service team receives the issue."),
             ("Relevant context", "The agent can inspect suggestions and sources."),
             ("Human-reviewed response", "The agent decides what the customer receives.")],
            "",
        ),
        "human-control-close": (
            "The agent stays in control", "SUPPORTPILOT AI · EDITORIAL SUMMARY",
            [("Inspect", "Understand the request and sources."),
             ("Edit", "Make the draft fit this customer."),
             ("Choose", "Select an internal note or public reply.")],
            "No response is published automatically.",
        ),
    }
    if key not in diagrams:
        raise ValueError(f"Unknown diagram key: {key}")
    return paragraph_markup(*diagrams[key])


def make_shots(block_id: str, words: list[dict], scene_duration: float) -> list[dict]:
    resolved = [
        {"anchor": anchor, "key": key, "start": find_anchor_time(words, anchor, block_id)}
        for anchor, key in SHOT_BEATS[block_id]
    ]
    if not resolved or resolved[0]["start"] > 0.65:
        raise ValueError(f"The first visual in {block_id} begins too late.")
    resolved[0]["start"] = 0.0
    for previous, current in zip(resolved, resolved[1:]):
        gap = current["start"] - previous["start"]
        if gap <= 0 or gap < 1.3:
            raise ValueError(f"Visual transition is too quick or out of order in {block_id}: {current['anchor']} ({gap:.2f}s)")
    shots = []
    for index, beat in enumerate(resolved):
        next_start = resolved[index + 1]["start"] if index + 1 < len(resolved) else scene_duration
        end = min(scene_duration, next_start + SHOT_OVERLAP) if index + 1 < len(resolved) else scene_duration
        shots.append({**beat, "hold_end": next_start, "duration": end - beat["start"]})
    return shots


def timecode(seconds: float, srt: bool = False) -> str:
    millis = round(seconds * 1000)
    hours, millis = divmod(millis, 3_600_000)
    minutes, millis = divmod(millis, 60_000)
    secs, millis = divmod(millis, 1000)
    return f"{hours:02d}:{minutes:02d}:{secs:02d}{',' if srt else '.'}{millis:03d}"


CAPTION_TOKEN_RE = re.compile(r"\d+(?:\.\d+)+(?:[.,;:!?])?|[A-Za-z0-9]+(?:['’][A-Za-z0-9]+)*(?:[.,;:!?])?")


def caption_phrases(text: str, words: list[dict], offset: float, limit: float) -> list[dict]:
    tokens = CAPTION_TOKEN_RE.findall(text)
    spans = []
    word_cursor = 0
    for token in tokens:
        token_word_count = len(normalized_words(token))
        if token_word_count:
            spans.append((token, word_cursor, word_cursor + token_word_count - 1))
            word_cursor += token_word_count
    if word_cursor != len(words):
        raise ValueError("Subtitle tokens do not match aligned narration words.")
    groups: list[list[int]] = []
    current: list[int] = []
    current_chars = 0
    current_word_count = 0
    for index, (token, first_word, last_word) in enumerate(spans):
        token_word_count = last_word - first_word + 1
        if current and (current_word_count + token_word_count > 7 or current_chars + len(token) + 1 > 56):
            groups.append(current)
            current, current_chars, current_word_count = [], 0, 0
        current.append(index)
        current_chars += len(token) + (1 if len(current) > 1 else 0)
        current_word_count += token_word_count
        if current_word_count >= 5 and re.search(r"[.!?]$", token):
            groups.append(current)
            current, current_chars, current_word_count = [], 0, 0
        elif current_word_count >= 5 and re.search(r"[,;:]$", token):
            groups.append(current)
            current, current_chars, current_word_count = [], 0, 0
    if current:
        groups.append(current)
    cues = []
    for group in groups:
        first_word, last_word = spans[group[0]][1], spans[group[-1]][2]
        cue_start = max(0.0, offset + float(words[first_word]["start"]) - 0.025)
        cue_end = min(limit, offset + float(words[last_word]["end"]) + 0.055)
        if cue_end <= cue_start:
            raise ValueError("An aligned subtitle cue has no positive duration.")
        cues.append({"text": " ".join(spans[index][0] for index in group), "start": cue_start, "end": cue_end})
    return cues


def resolve_caption_overlaps(cues: list[dict]) -> None:
    cues.sort(key=lambda cue: cue["start"])
    for current, following in zip(cues, cues[1:]):
        if current["end"] > following["start"]:
            current["end"] = max(current["start"] + 0.08, following["start"] - 0.012)


def caption_composition(cues: list[dict], total: float) -> str:
    groups, js = [], []
    for index, cue in enumerate(cues, start=1):
        cid = f"caption-{index:03d}"
        start = cue["start"]
        duration = cue["end"] - start
        entrance = min(0.12, duration * 0.2)
        exit_duration = min(0.08, duration * 0.18)
        groups.append(
            f'<div id="{cid}" class="clip caption-group" data-start="{start:.6f}" data-duration="{duration:.6f}" data-track-index="0">'
            f'<div id="{cid}-card" class="caption-card">{html.escape(cue["text"])}</div></div>'
        )
        js.extend([
            f'tl.fromTo("#{cid}-card", {{opacity:0,y:8}}, {{opacity:1,y:0,duration:{entrance:.3f},ease:"power2.out"}}, {start:.6f});',
            f'tl.to("#{cid}-card", {{opacity:0,y:-3,duration:{exit_duration:.3f},ease:"power1.in"}}, {max(start + entrance, cue["end"] - exit_duration):.6f});',
        ])
    return (
        "<template>\n<style>\n"
        "#root { position:absolute; inset:0; overflow:hidden; pointer-events:none; font-family:Inter,Arial,sans-serif; z-index:80; }\n"
        ".clip { position:absolute; inset:0; width:100%; height:100%; overflow:visible; }\n"
        ".caption-group { box-sizing:border-box; display:flex; align-items:flex-end; justify-content:center; padding-bottom:25px; }\n"
        ".caption-card { max-width:1500px; padding:11px 22px; border:1px solid rgba(255,255,255,.22); border-radius:14px; background:rgba(5,20,37,.94); color:#fff; text-align:center; font-size:29px; font-weight:650; line-height:1.18; box-shadow:0 10px 26px rgba(0,0,0,.2); }\n"
        "</style>\n"
        f'<div id="root" data-composition-id="captions-en-aligned" data-duration="{total:.6f}" data-width="1920" data-height="1080">'
        + "\n".join(groups)
        + '</div>\n<script>\nwindow.__timelines = window.__timelines || {};\n'
        f'const tl = gsap.timeline({{ paused:true }});\n{"".join(js)}\n'
        'window.__timelines["captions-en-aligned"] = tl;\n</script>\n</template>\n'
    )


def shot_inner(key: str, sid: str, start: float, duration: float) -> str:
    if key == "audience-controls":
        return (
            '<div class="audience-board"><div class="audience-inner">'
            '<div class="audience-kicker">JIRA SERVICE MANAGEMENT · HUMAN APPROVAL</div>'
            '<h1 class="audience-heading">The agent chooses who sees the reply</h1>'
            '<div class="audience-subtitle">These are the two audience options in the real Jira panel.</div>'
            '<div class="audience-controls-frame"><img src="assets/images/audience-controls.png" '
            'alt="Redacted Jira reply actions: Approve and reply to customer, or Post as internal note" /></div>'
            '<div class="audience-outcomes"><div class="audience-outcome">PUBLIC REPLY<em>Customer can see it</em></div>'
            '<div class="audience-outcome">INTERNAL NOTE<em>Agents only</em></div></div>'
            '</div></div>'
        )
    if key == "outro-qr":
        return (
            '<div class="outro-board"><div class="outro-copy">'
            '<span class="outro-brand">SUPPORTPILOT AI</span><h1>Try the project</h1>'
            '<p>Scan this QR to open the SupportPilot AI project on Devpost.</p>'
            '<div class="outro-resources">App-install link <i>·</i> Test instructions <i>·</i> Source code</div>'
            '<small>devpost.com/software/supportpilot-ai-w4mz2d</small>'
            '<div class="outro-note">This QR opens the Devpost project page — not a customer support portal.</div>'
            '</div><div class="qr-card"><img src="assets/images/devpost-qr.png" alt="QR code linking to the SupportPilot AI Devpost project page" /></div></div>'
        )
    if key in IMAGE_FILES:
        inner = (
            f'<img id="{sid}-image" class="clip screen" src="assets/images/{html.escape(IMAGE_FILES[key])}" '
            f'data-start="{start:.6f}" data-duration="{duration:.6f}" data-track-index="0" style="z-index:1" '
            f'alt="{html.escape(key.replace("-", " "))}" />'
        )
        if key.startswith("rovo-"):
            inner += '<div class="proof-label">ROVO AGENT · SEPARATE FROM MCP · TEST SITE</div>'
        return inner
    if key in DIAGRAMS:
        return diagram_for(key)
    if key in VIDEO_FILES:
        return ""
    raise ValueError(f"Unknown shot key: {key}")


def scene_html(composition_id: str, title: str, shots: list[dict], duration: float) -> str:
    clips, js = [], []
    for index, shot in enumerate(shots):
        key = shot["key"]
        if key == "outro-qr":
            # The long silent end card is mounted at the main composition level so
            # its QR and text remain visible throughout the full hold.
            continue
        sid = f"{composition_id}-shot-{index + 1:02d}"
        stage = f"{sid}-stage"
        start, z = shot["start"], 5 + index
        if key in VIDEO_FILES:
            filename, label, max_length = VIDEO_FILES[key]
            video_duration = min(max_length, max(0.1, shot["hold_end"] - start + SHOT_OVERLAP))
            clips.append(
                f'<video id="{sid}-video" class="clip footage portal-footage" src="assets/video/{html.escape(filename)}" '
                f'data-start="{start:.6f}" data-duration="{video_duration:.6f}" data-media-start="0" data-track-index="0" style="z-index:{z}" muted playsinline preload="auto"></video>'
            )
            clips.append(
                f'<div id="{sid}-tag" class="clip footage-label-clip" data-start="{start:.6f}" data-duration="{video_duration:.6f}" data-track-index="0" style="z-index:{z}">'
                f'<span id="{sid}-label" class="footage-label">{html.escape(label)}</span></div>'
            )
            js.extend([
                f'tl.fromTo("#{sid}-video", {{x:1920,scale:1.02,opacity:1}}, {{x:0,scale:1,opacity:1,duration:{SHOT_TRANSITION_DURATION:.2f},ease:"power1.inOut"}}, {start:.6f});',
                f'tl.to("#{sid}-video", {{scale:1.025,duration:{max(0.6, video_duration - SHOT_TRANSITION_DURATION):.3f},ease:"power1.inOut"}}, {start + SHOT_TRANSITION_DURATION:.6f});',
                f'tl.fromTo("#{sid}-label", {{opacity:0,y:8}}, {{opacity:1,y:0,duration:0.32,ease:"power2.out"}}, {start:.6f});',
                f'tl.to("#{sid}-label", {{opacity:0,duration:0.12,ease:"power1.inOut"}}, {shot["hold_end"] - 0.12:.6f});',
            ])
            continue
        if key in LIVE_IMAGE_FILES:
            filename, label = LIVE_IMAGE_FILES[key]
            clips.append(
                f'<div id="{sid}" class="clip shot live-shot" data-start="{start:.6f}" data-duration="{shot["duration"]:.6f}" '
                f'data-track-index="0" data-beat="{html.escape(title)}" data-layout-allow-occlusion style="z-index:{z}">'
                f'<img id="{sid}-live-screen" class="live-screen" src="assets/images/{html.escape(filename)}" alt="{html.escape(label)}" />'
                f'<span class="live-capture-label">{html.escape(label)}</span></div>'
            )
            if index > 0 or composition_id != "scene-01":
                js.append(f'tl.fromTo("#{sid}", {{xPercent:100}}, {{xPercent:0,duration:{SHOT_TRANSITION_DURATION:.2f},ease:"power1.inOut"}}, {start:.6f});')
            motion = max(0.8, shot["duration"] - 0.36)
            js.append(f'tl.fromTo("#{sid}-live-screen", {{scale:1.018}}, {{scale:1.038,duration:{motion:.3f},ease:"power1.inOut"}}, {start:.6f});')
            js.append(f'tl.fromTo("#{sid} .live-capture-label", {{opacity:0,y:8}}, {{opacity:1,y:0,duration:0.28,ease:"power2.out"}}, {start:.6f});')
            continue
        inner = shot_inner(key, sid, start, shot["duration"])
        clips.append(
            f'<div id="{sid}" class="clip shot" data-start="{start:.6f}" data-duration="{shot["duration"]:.6f}" '
            f'data-track-index="0" data-beat="{html.escape(title)}" style="z-index:{z}">'
            f'<div class="stage-position"><div id="{stage}" class="stage">{inner}</div></div></div>'
        )
        needs_fade = not (composition_id == "scene-01" and index == 0)
        direction = -1 if index % 2 else 1
        if needs_fade:
            js.append(f'tl.fromTo("#{sid}", {{xPercent:100}}, {{xPercent:0,duration:{SHOT_TRANSITION_DURATION:.2f},ease:"power1.inOut"}}, {start:.6f});')
        js.append(f'tl.fromTo("#{stage}", {{scale:1.035,x:{direction * 18},y:8}}, {{scale:1.018,x:0,y:0,duration:0.32,ease:"power2.out"}}, {start:.6f});')
        motion_duration = max(0.7, shot["duration"] - 0.68)
        js.append(f'tl.to("#{stage}", {{scale:1.006,x:{-direction * 8},y:-3,duration:{motion_duration:.3f},ease:"power1.inOut"}}, {start + 0.32:.6f});')
    return (
        "<template>\n<style>\n" + SCENE_CSS + "\n</style>\n"
        + f'<div id="root" data-composition-id="{composition_id}" data-duration="{duration:.6f}" data-width="1920" data-height="1080">'
        + "\n".join(clips) + "</div>\n"
        + '<script>\nwindow.__timelines = window.__timelines || {};\n'
        + f'const tl = gsap.timeline({{ paused:true }});\n{"".join(js)}\n'
        + f'window.__timelines["{composition_id}"] = tl;\n</script>\n</template>\n'
    )


def root_html(durations: list[float], voice_end: float, total: float) -> str:
    hosts, audio_tags, starts = [], [], []
    cursor = 0.0
    for index, ((block_id, _filename), duration) in enumerate(zip(NARRATION, durations)):
        starts.append(cursor)
        comp_id = f"scene-{index + 1:02d}"
        scene_duration = duration + (QR_SILENCE if index == len(NARRATION) - 1 else SCENE_OVERLAP)
        hosts.append(
            f'<div id="{comp_id}" class="clip scene-host" data-composition-id="{comp_id}" '
            f'data-composition-src="compositions/{comp_id}.html" data-start="{cursor:.6f}" '
            f'data-duration="{scene_duration:.6f}" data-track-index="0" data-track-kind="graphics" data-width="1920" data-height="1080"></div>'
        )
        audio_tags.append(
            f'<audio id="voice-{index + 1:02d}" class="clip" src="assets/audio/{block_id}.mp3" '
            f'data-start="{cursor:.6f}" data-duration="{duration:.6f}" data-track-index="1" data-audio-group="voiceover" data-volume="1"></audio>'
        )
        cursor += duration
    if abs(cursor - voice_end) > 0.001:
        raise ValueError("Voice track arithmetic does not match the measured duration.")
    outro_start = starts[-1] + 8.4
    outro_duration = total - outro_start
    hosts.append(
        f'<img id="outro-qr" class="clip" src="assets/images/outro-qr-card.png" '
        f'data-start="{outro_start:.6f}" data-duration="{outro_duration:.6f}" data-track-index="0" '
        f'data-track-kind="graphics" data-width="1920" data-height="1080" data-hold '
        'alt="SupportPilot AI Devpost project QR end card" style="z-index:25;object-fit:fill" />'
    )
    audio_tags.append(
        f'<audio id="music-arcade" class="clip" src="assets/audio/{MUSIC_NAME}" data-start="0" '
        f'data-duration="{voice_end:.6f}" data-track-index="2" data-audio-group="music" data-volume="0.1" data-fade-in="3" data-fade-out="5"></audio>'
    )
    hosts.append(
        f'<div id="captions-en-aligned" class="clip" data-composition-id="captions-en-aligned" '
        f'data-composition-src="compositions/captions-en-aligned.html" data-start="0" data-duration="{total:.6f}" '
        'data-track-index="3" data-track-kind="captions" data-width="1920" data-height="1080"></div>'
    )
    transitions = ['tl.set("#scene-01", {opacity:1}, 0);']
    for index in range(1, len(starts)):
        at, incoming, outgoing = starts[index], f"scene-{index + 1:02d}", f"scene-{index:02d}"
        transitions.extend([
            f'tl.fromTo("#{incoming}", {{xPercent:100}}, {{xPercent:0,duration:{SCENE_TRANSITION_DURATION:.2f},ease:"power1.inOut"}}, {at:.6f});',
        ])
    outro_at = starts[-1] + 8.4
    transitions.append(
        f'tl.fromTo("#outro-qr", {{xPercent:100}}, '
        f'{{xPercent:0,duration:{SHOT_TRANSITION_DURATION:.2f},ease:"power1.inOut"}}, {outro_at:.6f});'
    )
    return (
        '<!doctype html>\n<html lang="en" data-resolution="landscape">\n<head>\n'
        '<meta charset="UTF-8" /><meta name="viewport" content="width=1920, height=1080" />\n'
        '<title>SupportPilot AI · v8 review preview</title>\n'
        '<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>\n'
        f'<style>{MAIN_CSS}</style>\n</head>\n<body>\n'
        + f'<div id="root" data-composition-id="main" data-start="0" data-duration="{total:.6f}" data-width="1920" data-height="1080">'
        + "\n".join(audio_tags + hosts) + "</div>\n<script>\n"
        + 'window.__timelines = window.__timelines || {};\n'
        + f'const tl = gsap.timeline({{ paused:true }});\n{"".join(transitions)}\n'
        + 'window.__timelines["main"] = tl;\n</script>\n</body>\n</html>\n'
    )


def outro_composition(duration: float) -> str:
    return (
        "<template>\n<style>\n" + SCENE_CSS + "\n</style>\n"
        + f'<div id="root" data-composition-id="outro-qr" data-duration="{duration:.6f}" data-width="1920" data-height="1080">'
        + f'<div id="outro-qr-card" class="clip" data-start="0" data-duration="{duration:.6f}" data-track-index="0" data-hold>'
        '<div class="stage-position"><div class="stage"><div class="outro-board"><div class="outro-copy">'
        '<span class="outro-brand">SUPPORTPILOT AI</span><h1>Try the project</h1>'
        '<p>Scan this QR to open the SupportPilot AI project on Devpost.</p>'
        '<div class="outro-resources">App-install link <i>·</i> Test instructions <i>·</i> Source code</div>'
        '<small>devpost.com/software/supportpilot-ai-w4mz2d</small>'
        '<div class="outro-note">This QR opens the Devpost project page — not a customer support portal.</div>'
        '</div><div class="qr-card"><img src="assets/images/devpost-qr.png" alt="QR code linking to the SupportPilot AI Devpost project page" /></div></div></div></div></div></div>'
        '<script>window.__timelines=window.__timelines||{};const tl=gsap.timeline({paused:true});window.__timelines["outro-qr"]=tl;</script>\n</template>\n'
    )


def build_storyboard(scenes: list[dict], voice_end: float, total: float) -> str:
    rows = ["| Scene | Time | Narration block | Visual progression |", "|---|---:|---|---|"]
    for index, scene in enumerate(scenes):
        visual = " → ".join(shot["key"].replace("-", " ") for shot in scene["shots"])
        if index == 4:
            visual += " (MCP is explicitly illustrative; Rovo is a separate genuine test-site capture.)"
        rows.append(
            f"| {scene['title']} | {timecode(scene['start'])}–{timecode(scene['end'])} | {scene['block']} | {visual} |"
        )
    all_shots = [(shot["global_start"], shot["key"], shot["anchor"]) for scene in scenes for shot in scene["shots"]]
    beat_list = "\n".join(f'- "{timecode(at)}" — {key.replace("-", " ")}: {anchor}' for at, key, anchor in all_shots)
    return (
        "# v8 storyboard and measured timing\n\n"
        "Shot starts use local word timestamps; block 05 uses provisional scaled timings from the previous recording of the same transcript. "
        f"Each transition starts on the next spoken beat. The next full-frame layer slides in from the right over {SHOT_TRANSITION_DURATION:.2f} seconds, pushing the previous shot within a {SHOT_OVERLAP:.2f}-second overlap. "
        f"Scene seams use the same horizontal push over {SCENE_TRANSITION_DURATION:.2f} seconds within a {SCENE_OVERLAP:.2f}-second overlap. Voiceover remains continuous. Timings are machine-aligned and still need human playback review.\n\n"
        + "\n".join(rows) + "\n\n## Spoken-beat shot starts\n\n" + beat_list
        + f'\n\nVoice ends at "{timecode(voice_end)}". The QR hold is silent for {QR_SILENCE:.3f} seconds; the review preview ends at "{timecode(total)}" ({total / 60:.2f} minutes).\n'
    )


def main() -> None:
    for folder in (COMPOSITIONS, CAPTIONS, AUDIO, ALIGNMENT, VIDEO):
        folder.mkdir(parents=True, exist_ok=True)
    blocks = read_blocks()
    durations = []
    for (block_id, filename) in NARRATION:
        source = PLAN / filename
        if not source.is_file():
            raise FileNotFoundError(source)
        duration = audio_duration(source)
        durations.append(duration)
        shutil.copy2(source, AUDIO / f"{block_id}.mp3")
    voice_end = sum(durations)
    total = voice_end + QR_SILENCE
    if total > 297:
        raise ValueError(f"Review-preview duration {total:.2f}s exceeds the 4:57 limit.")
    music_source = PLAN / MUSIC_NAME
    if music_source.is_file() and music_source.resolve() != (AUDIO / MUSIC_NAME).resolve():
        shutil.copy2(music_source, AUDIO / MUSIC_NAME)
    source_arch = REPO / "public/materials/video-live/v6-preview/assets/clean/architecture-step-2.png"
    if source_arch.is_file():
        shutil.copy2(source_arch, IMAGES / "architecture-in-jira.png")
    for filename, _label in LIVE_IMAGE_FILES.values():
        if not (IMAGES / filename).is_file():
            raise FileNotFoundError(f"Redacted genuine Jira capture is missing: {IMAGES / filename}")
    for key, (filename, _label, _max_length) in VIDEO_FILES.items():
        if not (VIDEO / filename).is_file():
            raise FileNotFoundError(f"Safe derivative for {key} is missing: {VIDEO / filename}")
    alignments = read_alignments(blocks, durations)

    scenes, all_cues = [], []
    global_cursor = 0.0
    for index, ((block_id, _), text, duration, words) in enumerate(zip(NARRATION, blocks, durations, alignments)):
        scene_duration = duration + (QR_SILENCE if index == len(NARRATION) - 1 else SCENE_OVERLAP)
        shots = make_shots(block_id, words, scene_duration)
        comp_id, title = f"scene-{index + 1:02d}", SECTION_TITLES[index]
        (COMPOSITIONS / f"{comp_id}.html").write_text(scene_html(comp_id, title, shots, scene_duration), encoding="utf-8")
        for shot in shots:
            shot["global_start"] = global_cursor + shot["start"]
            shot["global_end"] = global_cursor + shot["start"] + shot["duration"]
        scenes.append({
            "id": comp_id, "title": title, "block": block_id,
            "start": round(global_cursor, 6), "speech_end": round(global_cursor + duration, 6),
            "end": round(global_cursor + scene_duration, 6), "speech_duration": round(duration, 6),
            "duration": round(scene_duration, 6), "shots": shots,
        })
        all_cues.extend(caption_phrases(text, words, global_cursor, min(total, global_cursor + duration)))
        global_cursor += duration
    outro_duration = total - (voice_end - durations[-1] + 8.4)
    (COMPOSITIONS / "outro-qr.html").write_text(outro_composition(outro_duration), encoding="utf-8")
    resolve_caption_overlaps(all_cues)
    (COMPOSITIONS / "captions-en-aligned.html").write_text(caption_composition(all_cues, total), encoding="utf-8")
    (CAPTIONS / "v8-en-aligned.srt").write_text(
        "\n".join(
            line
            for index, cue in enumerate(all_cues, start=1)
            for line in (str(index), f"{timecode(cue['start'], True)} --> {timecode(cue['end'], True)}", cue["text"], "")
        ).strip() + "\n",
        encoding="utf-8",
    )
    (CAPTIONS / "SYNC-STATUS.md").write_text(
        "# Subtitle and audio alignment status\n\n"
        "Local faster-whisper-small word timestamps are retained for the other narration blocks. Block 05 uses provisional timestamps scaled from the prior same-text recording; its new MP3 has not been freshly word-aligned. "
        "The inherited block 05 word sequence matches the approved transcript, but its timing remains an estimate. "
        "No narration audio was uploaded. This timing is provisional and still requires caption review against the new audio and final mix.\n\n"
        f'Measured voice end: "{timecode(voice_end)}". The QR remains visible for a further {QR_SILENCE:.3f} seconds, silently, to "{timecode(total)}".\n',
        encoding="utf-8",
    )
    (PROJECT / "index.html").write_text(root_html(durations, voice_end, total), encoding="utf-8")
    (PROJECT / "TIMELINE.json").write_text(json.dumps({
        "resolution": [1920, 1080],
        "fps": 30,
        "duration_seconds": round(total, 6),
        "voice_end_seconds": round(voice_end, 6),
        "qr_silent_hold_seconds": QR_SILENCE,
        "alignment": {
            "method": "Local ASR alignment for other blocks; block 05 timings are provisional scaled estimates from a previous recording of the same transcript",
            "human_listening_reviewed": False,
            "external_audio_upload": False,
            "source_word_text_match_rates": {
                block_id: json.loads((ALIGNMENT / f"{block_id}.json").read_text(encoding="utf-8"))["exact_word_match_rate"]
                for block_id, _ in NARRATION
            },
        },
        "transitions": {
            "within_scene": {"style": "smooth right-to-left push", "overlap_seconds": SHOT_OVERLAP, "duration_seconds": SHOT_TRANSITION_DURATION},
            "scene_seam": {"style": "smooth right-to-left push", "overlap_seconds": SCENE_OVERLAP, "duration_seconds": SCENE_TRANSITION_DURATION},
            "voiceover": "continuous, no gaps or crossfades",
        },
        "music": {
            "file": MUSIC_NAME, "gain": 0.1, "fade_in_seconds": 3,
            "fade_out_seconds": 5, "ends_at_voice_end": round(voice_end, 6),
            "audition_status": "not listened to by Codex",
        },
        "mcp_evidence": "No genuine MCP client/OAuth/publication/API captures. MCP scenes are explicitly labelled illustrative; no execution is shown.",
        "scenes": scenes,
    }, indent=2), encoding="utf-8")
    (PROJECT / "STORYBOARD.md").write_text(build_storyboard(scenes, voice_end, total), encoding="utf-8")
    print(f"Built {len(scenes)} narration scenes with {sum(len(scene['shots']) for scene in scenes)} spoken-beat shots and {len(all_cues)} aligned caption cues.")
    print(f"Measured voice: {voice_end:.3f}s; silent QR hold: {QR_SILENCE:.3f}s; review composition: {total:.3f}s.")


if __name__ == "__main__":
    main()




