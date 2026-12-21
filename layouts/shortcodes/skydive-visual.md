{{ $kind := .Get "kind" | default "" }}
{{ if eq $kind "paper-bar" }}
Download the compiled LaTeX PDF (8 pages): https://arda-akgul.com/papers/openai-skydive-decision-models-workforce.pdf
{{ else if eq $kind "arch" }}
*Figure 1 (Interactive in web version):* Compares autoregressive copilots (sequential token generation, parsing, retries, manual copy-paste), OpenAI's Decisions API (single-pass calibrated probabilities over fixed spaces, up to 400 parallel queries at ~150 ms), and OpenAI Skydive (live WebRTC desktop stream with native audio tokens, cutting OSWorld 2.1 task time from ~11 min to ~2 min).
{{ else if eq $kind "osworld" }}
*Figure 2 (Interactive in web version):* OSWorld 1.0/Verified (369 tasks; human baseline 72.36%): GPT-4V 12.24% (Apr 2024), Claude 3.5 Sonnet 22.0% (Oct 2024), OpenAI Operator 38.1% (Jan 2025), Claude Opus 4.5 66.3% (late 2025*), Claude Opus 4.6 72.7% and GPT-5.4 75.0% (early 2026*), Claude Fable 5 86.0% (Jul 2026). OSWorld 2.0/2.1 (108 workflows; human median 96 min): GPT-5.6 Sol 65.7% (Aug 2026), GPT-6 Astra 72.6% on 2.0 / 79.5% on 2.1 offline (~40 min), GPT-6.1 Terra 74.2% (~11 min loop, ~2 min on Skydive), Claude Opus 5.5 87.2% and Claude Fable 5.2 89.3% partial credit (by Nov 2026), and undated Claude Opus 5 at 77.67% partial vs. 44.33% strict (-33.34 pp gap).
{{ else if eq $kind "race" }}
*Figure 3 (Interactive in web version):* OSWorld 2.0/2.1 runtime comparison: OpenAI Skydive (GPT-6.1 Terra) ~2 min, GPT-6.1 Terra screenshot loop ~11 min, GPT-6 Astra ~40 min, Human median 96 min.
{{ else if eq $kind "thresholds" }}
*Figure 4 (Interactive simulation in web version):* Illustrative confidence threshold explorer defaulting to auto-close below 0.05, human review between 0.40 and 0.95, and auto-run at or above 0.95.
{{ end }}
