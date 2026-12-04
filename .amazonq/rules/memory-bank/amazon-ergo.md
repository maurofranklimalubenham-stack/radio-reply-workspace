# Amazon Ergo — Reference

Announced at AWS re:Invent, December 1 2026.
Source: https://www.aboutamazon.com/amazon-ergo

## What it is

Amazon Ergo is a frontier open-weights agentic reasoning model built for software engineering and enterprise agentic workflows. It is Amazon's first model released under the Frontier Model Research (FMR) label.

- **Architecture:** Mixture-of-experts (MoE) transformer
- **Total parameters:** 1.1 trillion
- **Active per token:** 55 billion
- **Context window:** 1 million tokens
- **Max output:** 128 K tokens
- **License:** Amazon Ergo Open-Weights License (free, commercial use allowed with acceptable-use policy)

## Availability

| Channel | Details |
|---|---|
| Amazon Bedrock | GA; served on AWS Trainium3; zero data retention, zero operator access (Nitro System) |
| Open weights | Hugging Face download; run with SGLang or vLLM (supported day one) |
| Amazon SageMaker AI | Fine-tune and host |
| Kiro IDE | Available from launch day |
| Claude Code, Codex, OpenCode | Works with open-weights deployment |
| Turbo mode | Trainium3SR (SRAM chip); 2 200 tokens/s; limited preview, pricing TBA |

## Pricing (Bedrock)

| Token type | Price |
|---|---|
| Input | $1 / million tokens |
| Cached input | $0.03 / million tokens |
| Output | $3 / million tokens |

## Performance highlights

- **Output speed:** 400+ tokens/s on Bedrock (standard); 2 200 tokens/s in Turbo mode
- **AI SWE (FMR-Bench, internal held-out):** 65.4 — best open-weights, between GPT-5.5 (55.3) and GPT-6 Astra (80.8)
- **DeepSWE:** 74.2% (#2 overall, #1 U.S. open-weights)
- **AutomationBench-AA:** 70.0 (#2 overall)
- **Terminal-Bench 4.0:** 46.2% (#1 U.S. open-weights)
- **FrontierSWE v2:** 31.5% (#1 open-weights)
- **Speed vs Kimi K3.1 Pro on AI SWE:** 14.3 min/task vs 21.7 min (50% faster), $1.41 vs $1.58 (10% cheaper)

## Compute efficiency (base model)

Ergo base is **19.6× more compute-efficient than Kimi K2 Base** on held-out code, and **5.9× more efficient** on held-out documents. It achieves lower code loss (0.1559 NPB) than every other base model scored, including post-trained Kimi K3.1 Pro (0.1564).

## Training infrastructure

- Pretrained on large GPU clusters on AWS; post-trained on a mix including Trainium
- Fault-tolerant, bitwise-deterministic pretraining infrastructure
- **96% goodput** throughout pretraining; no loss spikes from start to finish
- Scaling laws predicted final loss almost exactly over two orders of magnitude of compute

## Safety

Evaluated before release on:
- Harmful content (including role-play / fiction / authority disguises)
- Agentic behavior (stops and asks before dangerous actions; resistant to prompt injection in read content)
- Privacy (avoids outputting private information)
- Offensive Cyberoperations, CBRN, Loss of Control, Harmful Manipulation (via specialized firms under Amazon's Frontier Model Safety Framework)

Full details: Ergo AI Service Card and upcoming Frontier Model Safety Report.

## Relevance to this project

- **Potential future AI backend:** Ergo could replace or supplement Claude Haiku in the Forge LLMs API if Atlassian adds support, or in a self-hosted / Bedrock-backed variant of SupportPilot.
- **Cost:** At $1/$3 per million tokens with 400+ tokens/s, it is significantly cheaper and faster than current frontier closed models for agentic reply drafting.
- **Open weights:** Enables self-hosted deployment with full data control — relevant if a customer requires data residency outside Atlassian cloud.
- **Agentic strengths:** Long-horizon task completion and multi-step reasoning align well with the SupportPilot analysis + draft + triage pipeline.
