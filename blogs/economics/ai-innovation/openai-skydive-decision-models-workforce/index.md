# The Rise of OpenAI Skydive and the Impact of Decision Models on the Workforce

Source: https://arda-akgul.com/blogs/economics/ai-innovation/openai-skydive-decision-models-workforce/
Author: Arda Akgül
Language: en
Published: 2026-12-21

Updated: 2026-12-21

How OpenAI&#39;s Decisions API (~150 ms probability routing) and Skydive (live WebRTC desktop control) move enterprise AI past chat sidebars, what OSWorld 2024 to 2026 benchmarks show, and how tasks, supervision, and junior training shift.


## 1. Introduction

Large language models (LLMs) entered knowledge work faster than almost any software tool in history. Eloundou et al. (2024) found that LLMs behave like a general purpose technology, affecting a large share of tasks in cognitively demanding jobs. Inside most companies, though, the first three years kept them stuck in copilot mode. Employees typed prompts into a chat window, checked drafts, pasted results into coding IDEs, documents, or spreadsheets, and handled the handoff between systems themselves.

The problem was mostly architectural, not a lack of model intelligence. Early AI agents already used frontier language models, but two practical bottlenecks held them back on everyday operational work. First, asking a text generation model to route tickets, approve claims, or pick backend actions is slow and brittle. It generates tokens one at a time, needs output parsers and retry loops, and still does not tell the calling software how sure it is. Second, early computer use agents worked through screenshot loops, which made them slow, expensive, and blind to whatever changed on screen between clicks.

In late 2026, OpenAI shipped two products aimed at those exact issues. At DevDay on September 29, 2026, followed by a general beta on October 6, it launched the Decisions API so teams can run dedicated decision models in production pipelines (OpenAI, 2026a, 2026b). Two months later, on December 14 for macOS and December 18 for Windows, it released OpenAI Skydive, a desktop interface that streams live video and native audio to GPT-6.1 Terra (OpenAI, 2026e). On the surface, one is a backend developer API and the other is a desktop assistant. In practice, they sit inside the same decision execution stack and change how knowledge work is divided between software and people. They do run on very different autonomy models, though: the Decisions API works in the background without live attention, while Skydive works alongside a person watching the screen and guiding it by voice or text.



*Figure 1 (Interactive in web version):* Compares autoregressive copilots (sequential token generation, parse error, retry, manual handoff), OpenAI's Decisions API (single-pass calibrated probabilities over fixed spaces, up to 400 parallel queries at ~150 ms), and OpenAI Skydive (live WebRTC frame sampling vs. sparse screenshot loops over a 2.0 s loading spinner).


## 2. Decision Models and the Decisions API

Standard LLMs are built to produce open ended token sequences. When teams try to use them for structured routing, such as sorting customer disputes, checking invoice compliance, or picking an agent’s next tool, the pipeline turns into a long chain of prompting, sequential token generation, JSON or text parsing, schema checks, format retries, and downstream triggers. In busy production setups, that leads to awful tail latency and way too many surprises when things break.

Decision models skip free form text generation completely. Powered by GPT-6 Luna, the efficient tier of the GPT-6 family, OpenAI’s Decisions API outputs a probability distribution over a fixed, developer defined option space in one pass (OpenAI, 2026a, 2026b). Instead of prose, developers get three built-in primitives. A predicate checks whether a rule or condition holds given the evidence and returns a calibrated probability between 0 and 1. A choice returns a probability distribution across an unordered set of categories for routing and triage. A score produces probability weighted ratings along an ordered scale for risk grading, ranking, or compliance checks.

Three design choices make this usable at scale. First, context ingestion is natively multimodal, so one call can take raw text, structured JSON payloads, screenshots, document images, and prior tool call histories together (OpenAI, 2026a). Second, shared evidence batching runs up to 400 separate decision queries in parallel against the same piece of context inside a single request. Third, latency drops to about 150 milliseconds per decision, roughly an order of magnitude faster than standard GPT-6 Luna text completions (OpenAI, 2026a).

For operations teams, the main change is probability gated automation. Normal LLM outputs rarely say how confident the model is. Because decision models return calibrated distributions directly, teams can put confidence thresholds straight into code: routine cases scoring at least 0.95 run automatically, clear rejections below 0.05 close right away, and ambiguous cases between 0.40 and 0.95 go to a human review queue.



*Figure 4 (Interactive simulation in web version):* Illustrative confidence threshold explorer defaulting to auto-close below 0.05, human review between 0.40 and 0.95, and auto-run at or above 0.95.


## 3. OpenAI Skydive: Streaming Execution

While the Decisions API speeds up backend routing, OpenAI Skydive changes how models use software that has no good API. Earlier computer use agents, including OpenAI’s January 2025 Computer-Using Agent (OpenAI, 2025), worked in a slow cycle: take a static screenshot, wait for inference, send one click or keystroke, and take another screenshot to check the result. Every turn added delay and left the model blind between frames.

It is natural to assume Skydive gets its speed from GPT-6 Astra, OpenAI’s September 2026 frontier reasoning model (OpenAI, 2026c). It actually runs on GPT-6.1 Terra, a smaller office model released on October 26, 2026 at $1 per million input tokens and $5 per million output tokens, well below Astra’s $8 to $10 input and $40 to $50 output pricing (OpenAI, 2026c, 2026d). The speedup comes from fixing the transport layer, not from using a bigger reasoning model.

Instead of static screenshots, Skydive watches the desktop over a live WebRTC video stream and processes spoken instructions as native audio tokens without speech-to-text middleware (OpenAI, 2026e). Live video lets the model see whether a loading spinner has been stuck for two seconds or twenty, so it avoids misclicks and broken retry loops. On OSWorld 2.1, that keeps GPT-6.1 Terra’s accuracy steady while cutting average task time from about 11 minutes to 2 minutes, which is over 5x faster overall with 17x to 26x quicker interactive responses (OpenAI, 2026e). Skydive also does not hide inside a headless sandbox. Users watch it work live, redirect the cursor by voice or text, change mouse speed, and approve irreversible actions like deleting files or sending messages before they go through (OpenAI, 2026e). That is what separates it from the Decisions API’s background setup: people stay in the live loop instead of getting pinged only for exceptions.

Table 1 compares all three approaches using the four stages of automation from Parasuraman et al. (2000). Autoregressive copilots mostly assist with gathering and analyzing information, leaving employees to edit text and copy data between apps. The Decisions API handles stage three (decision and action selection) in parallel over fixed option sets, pushing human work toward policy rules, thresholds, and exception queues. Skydive brings stage four (action implementation) into real time on legacy GUIs, so the operator watches, steers, and approves risky steps.

  
      
          Architecture
          Primary Stage
          Mechanism & Speed
          Key Constraint
          Human Role
      
  
  
      
          Autoregressive copilots
          Stages 1 to 2: gathering and analysis
          Sequential token generation across multi-second chat turns; variable latency.
          Parsing/schema drift, hallucinations, copy-paste friction.
          Prompt writing, editing prose, manual transfer across apps.
      
      
          Decisions API (GPT-6 Luna)
          Stage 3: decision and action selection
          Single-pass probabilities (predicate, choice, score); ~150 ms (~10x faster), up to 400 parallel queries.
          Closed option space; no open ended strategic judgment.
          Policy design, threshold tuning, low-confidence exceptions.
      
      
          OpenAI Skydive (GPT-6.1 Terra)
          Stage 4: action implementation
          Live WebRTC desktop stream and native audio tokens; OSWorld 2.1 time cut from ~11 to ~2 min (17x to 26x faster responses).
          Residual accuracy ceilings, third-party UI lag, external rate limits.
          Live monitoring, real time steering, approving irreversible steps.
      
  

Table 1. Comparison of enterprise AI architectures adapted from the four stages of automation in Parasuraman et al. (2000) using specifications from OpenAI (2026a, 2026b, 2026d, 2026e).

## 4. The Evolution of Computer Use Capabilities (OSWorld)

Skydive changes the economics of enterprise deployment without setting a new accuracy record. You can see why across the two OSWorld benchmark suites (Xie et al., 2024). Instead of synthetic web clicks, OSWorld runs agents inside live virtual machines with Chrome, LibreOffice, VS Code, GIMP, Thunderbird, and cross-app workflows, grading them on final system state. Figure 2 plots the two suites separately because their task sets are very different.



*Figure 2 (Interactive in web version):* OSWorld 1.0/Verified (369 tasks; human baseline 72.36%): GPT-4V 12.24% (Apr 2024), Claude 3.5 Sonnet 22.0% (Oct 2024), OpenAI Operator 38.1% (Jan 2025), Claude Opus 4.5 66.3% (late 2025*), Claude Opus 4.6 72.7% and GPT-5.4 75.0% (early 2026*), Claude Fable 5 86.0% (Jul 2026). OSWorld 2.0/2.1 (108 workflows; human median 96 min): GPT-5.6 Sol 65.7% (Aug 2026), GPT-6 Astra 72.6% on 2.0 / 79.5% on 2.1 offline (~40 min), GPT-6.1 Terra 74.2% (~11 min loop, ~2 min on Skydive), Claude Opus 5.5 87.2% and Claude Fable 5.2 89.3% partial credit (by Nov 2026), and undated Claude Opus 5 at 77.67% partial vs. 44.33% strict (-33.34 pp gap).


On the first suite (OSWorld 1.0 and OSWorld-Verified, 369 tasks), scores rose fast after GPT-4V started at 12.24% in April 2024 against a 72.36% human baseline (Xie et al., 2024). Turn-by-turn agents reached 22.0% with Claude 3.5 Sonnet in October 2024, 38.1% with OpenAI’s Operator in January 2025 (OpenAI, 2025), and 66.3% with Claude Opus 4.5 by late 2025. In early 2026, Claude Opus 4.6 (72.7%) and GPT-5.4 (75.0%) passed the human baseline, and Claude Fable 5 reached 86.0% in July 2026, leaving little headroom on the original benchmark.

Mid-2026 brought OSWorld 2.0 and 2.1, a harder set of 108 workflows across multiple apps that take humans a median of 96 minutes. After GPT-5.6 Sol opened at 65.7% in August 2026, frontier partial credit scores climbed to 87.2% for Claude Opus 5.5 and 89.3% for Claude Fable 5.2 by November 2026 (Anthropic, 2026). Two problems remained, though. First, strict completion stayed far behind partial credit: Claude Opus 5 hit 77.67% partial credit on OSWorld 2.0 v2.1 but only 44.33% strict, a gap of 33.34 percentage points. Second, runs were still slow. GPT-6 Astra scored 72.6% on OSWorld 2.0 (79.5% on OSWorld 2.1 offline) at about 40 minutes per task (OpenAI, 2026c), while GPT-6.1 Terra in a screenshot loop scored 74.2% in roughly 11 minutes (OpenAI, 2026d). Keeping Terra’s ~74.2% score while cutting runtime to about 2 minutes removes the worst of that delay, turning slow background jobs into live runs roughly 48x faster than the human median.



*Figure 3 (Interactive in web version):* OSWorld 2.0/2.1 runtime comparison: OpenAI Skydive (GPT-6.1 Terra) ~2 min, GPT-6.1 Terra screenshot loop ~11 min, GPT-6 Astra ~40 min, Human median 96 min.


## 5. Effects of the Decision Model Stack on the Workforce

Putting millisecond routing next to two-minute desktop execution affects office work in more ways than faster drafting. As Autor (2015) argued, automation usually hits individual tasks long before it replaces whole jobs. In white-collar roles, a big part of the week goes into moving data between systems that do not connect well: ERPs, CRMs, ticket queues, spreadsheets, email, and older desktop apps. Classic robotic process automation (RPA) only covered the most rigid versions of that work because small UI changes broke the scripts. The Decisions API and Skydive cover both ends of the problem. Routine triage, document checks, and policy routing can run on the Decisions API in 150 milliseconds, while spreadsheet reconciliation, reporting, and legacy GUI work go to Skydive. Most companies will not combine them into one unattended pipeline. Background decision models handle high-volume work by exception, while Skydive takes on messier desktop tasks with someone watching. In Acemoglu and Restrepo’s (2019) framework, that produces a direct displacement effect. Job titles may stay the same, but cutting a 96-minute workflow down to two minutes of supervised execution still trims the hours required to get it done.

Many IT teams are already moving that direction. In a late-2026 Futurum Group (2026) survey of 833 IT leaders, 42.7% favored autonomous agents over standard copilots at 31.2%. Still, firms cannot turn agents loose on core systems with no supervision. The gap between partial and strict completion on OSWorld 2.1, plus liability rules, keeps deployment split between threshold-based routing on the backend and live oversight on the desktop. Skydive fits what Futurum Group (2026) call supervised autonomy: the software runs on its own while someone watches, intervenes if it drifts, and signs off on sensitive actions. This matches the distinction Agrawal et al. (2022) make between prediction and judgment. A decision model can flag a transaction with a 0.82 probability of breaking policy, but a person still decides whether false positives or false negatives cost more. Picking those thresholds, setting task goals, and auditing agent output create new tasks (what Acemoglu and Restrepo, 2019 call the reinstatement effect) around policy design, calibration checks, and agent oversight.

There is a catch. Parasuraman et al. (2000) showed that automating selection and execution pushes human monitors out of the loop and causes vigilance fatigue. Watching a cursor jump across screens at machine speed while trying to catch a subtle error is exhausting. The fact that Skydive lets users slow down the mouse and pauses before destructive steps shows that agent speed is already past comfortable human attention. That bottleneck hits live execution hardest: background decision models scale horizontally on their own, while desktop agents stay limited by the attention span of the person supervising them.

Using these tools only to cut headcount also carries a real risk. Brynjolfsson (2022) warned of the Turing Trap, where companies build AI to imitate and replace workers instead of expanding what people can do. Because Skydive copies human screen work and decision models copy fast triage, cutting junior and mid-level staff can look tempting. Over time, that creates two problems. First, it breaks the training pipeline. Senior analysts catch a wrong formula in a two-minute run, or pick sensible risk thresholds, because they learned the basics doing routine work early in their careers. Take those tasks out of entry-level jobs, and companies eventually run short of people who actually know how to supervise the agents. Second, it widens gaps inside knowledge work, matching earlier labor market patterns noted by Autor (2015): a small group that writes policies and runs agent fleets gains leverage and pay, while workers stuck clicking through low autonomy approval queues risk deskilling and flat wages. None of this will happen overnight. OpenAI (2026e) notes that Skydive’s real speed depends on third-party page loads, rendering lag, and app rate limits. Its initial lack of Pro access in the EEA, the UK, and Switzerland also points to regulatory pushback around continuous screen and audio streaming. In practice, adoption will follow corporate IT upgrades and compliance reviews more closely than benchmark scores. Table 2 lays out how tasks, controls, and risks change across four common workflows.

  
      
          Workflow
          Legacy Manual Task
          Stack Role
          Reinstated Human Task
          Primary Risk
      
  
  
      
          Operational triage and support
          Reading inbound tickets, judging urgency, routing to queues.
          Decisions API (choice, predicate) routing text and images in ~150 ms.
          Confidence-threshold calibration and low-probability exception handling.
          Silent misrouting from uncalibrated probability drift.
      
      
          Finance, audit, and compliance
          Checking invoices, contracts, and screenshots against checklists.
          Decisions API scoring up to 400 compliance rules in parallel (score).
          Type I / Type II error cost policy design and periodic model audits.
          Novel edge-case risks outside closed option sets.
      
      
          Legacy desktop and ERP ops
          Manual data entry across non-API ERP and desktop tools.
          OpenAI Skydive driving GUIs over live WebRTC video and voice.
          Goal framing, live redirection, confirming irreversible steps.
          Vigilance fatigue, third-party rate limits, privacy compliance.
      
      
          Analysis and reporting
          Pulling multi-app data, updating models, assembling decks.
          Decision model filtering paired with Skydive desktop execution.
          Problem framing, strategic judgment, final accountability.
          Loss of junior practice and tacit domain knowledge.
      
  

Table 2. Task reallocation and governance matrix across enterprise workflows, synthesized from Acemoglu and Restrepo (2019), Agrawal et al. (2022), and Parasuraman et al. (2000) applied to OpenAI (2026a, 2026e).

## 6. Governance of Decision Models and Workforce Policy Implications

Once teams put the decision execution stack into daily operations, adoption becomes an organizational problem as much as a technical one. Avoiding the Turing Trap (Brynjolfsson, 2022) means rethinking workflows instead of swapping out single tasks one by one. As Agrawal et al. (2022) point out, adding predictive or agentic tools on top of old processes just to save hours usually yields brittle, limited gains. Companies get far more out of fast probability routing and live GUI control when they redesign work around them and use the freed time for deeper analysis, better judgment, and client work.

Safe deployment also depends on clear probability rules and reasonable pacing. Teams using the Decisions API and Skydive-style tools need written policies covering which confidence bands run on their own, which steps require human approval, and how review queues are paced so staff do not hit vigilance limits (Parasuraman et al., 2000). Background decision models and live desktop agents should not share the same rules. Backend models need regular audits and recalibration checks on exception queues, while live tools need session pacing limits and explicit voice or click checkpoints. Without those checks, fast streaming runs push reviewers toward rubber stamping and let small mistakes slip straight into production.

Early-career training also has to change. As manual software work shrinks, universities and company onboarding can no longer train juniors mainly to operate menus and forms. Training needs to introduce error cost analysis, decision policy design, live agent debugging, and adversarial auditing much earlier so the path to senior judgment stays open. In the long run, the economic impact of post-2026 AI will depend less on 150-millisecond latencies or two-minute OSWorld scores than on how organizations use them. Treating human judgment as a layer to route around produces very different results from treating it as the part that sets direction and accountability.

## References

- Acemoglu, D. and Restrepo, P. (2019). Automation and new tasks: How technology displaces and reinstates labor. Journal of Economic Perspectives, 33(2):3-30. 


[https://doi.org/10.1257/jep.33.2.3](https://doi.org/10.1257/jep.33.2.3)

- Agrawal, A., Gans, J., and Goldfarb, A. (2022). Power and prediction: The disruptive economics of artificial intelligence. Harvard Business Review Press.

- Anthropic (2026). Introducing Claude Fable 5.2 and Claude Mythos 5.2. November 9, 2026. 


[https://www.anthropic.com/claude-fable-and-mythos-5-2](https://www.anthropic.com/claude-fable-and-mythos-5-2)

- Autor, D. H. (2015). Why are there still so many jobs? The history and future of workplace automation. Journal of Economic Perspectives, 29(3):3-30. 


[https://doi.org/10.1257/jep.29.3.3](https://doi.org/10.1257/jep.29.3.3)

- Brynjolfsson, E. (2022). The Turing trap: The promise and peril of human-like artificial intelligence. Daedalus, 151(2):272-287. 


[https://doi.org/10.1162/daed_a_01915](https://doi.org/10.1162/daed_a_01915)

- Eloundou, T., Manning, S., Mishkin, P., and Rock, D. (2024). GPTs are GPTs: Labor market impact potential of LLMs. Science, 384(6702):1306-1308. 


[https://doi.org/10.1126/science.adj0998](https://doi.org/10.1126/science.adj0998)

- Futurum Group (2026). Is OpenAI Skydive ready for the enterprise desktop? December 17, 2026. 


[https://futurumgroup.com/insights/is-openai-skydive-ready-for-the-enterprise-desktop/](https://futurumgroup.com/insights/is-openai-skydive-ready-for-the-enterprise-desktop/)

- OpenAI (2025). Computer-Using Agent. January 23, 2025. 


[https://openai.com/index/computer-using-agent/](https://openai.com/index/computer-using-agent/)

- OpenAI (2026a). Decisions [API documentation]. OpenAI Developers. 


[https://developers.openai.com/api/docs/decisions](https://developers.openai.com/api/docs/decisions)

- OpenAI (2026b). DevDay 2026 recap. September 29, 2026. 


[https://openai.com/index/devday-2026-recap/](https://openai.com/index/devday-2026-recap/)

- OpenAI (2026c). GPT-6 Astra: A new generation of intelligence. September 3, 2026. 


[https://openai.com/index/gpt-6-astra/](https://openai.com/index/gpt-6-astra/)

- OpenAI (2026d). Introducing GPT-6.1 Terra. October 26, 2026. 


[https://openai.com/index/introducing-gpt-6-1-terra/](https://openai.com/index/introducing-gpt-6-1-terra/)

- OpenAI (2026e). Meet Skydive. December 14, 2026. 


[https://openai.com/index/meet-skydive/](https://openai.com/index/meet-skydive/)

- Parasuraman, R., Sheridan, T. B., and Wickens, C. D. (2000). A model for types and levels of human interaction with automation. IEEE Transactions on Systems, Man, and Cybernetics: Part A: Systems and Humans, 30(3):286-297. 


[https://doi.org/10.1109/3468.844354](https://doi.org/10.1109/3468.844354)

- Xie, T., Zhang, D., Chen, J., Li, X., Zhao, S., Cao, R., Hua, T. J., Cheng, Z., Shin, D., Lei, F., Liu, Y., Xu, Y., Zhou, S., Savarese, S., Xiong, C., Zhong, V., and Yu, T. (2024). OSWorld: Benchmarking multimodal agents for open-ended tasks in real computer environments. Advances in Neural Information Processing Systems, 37. 


[https://arxiv.org/abs/2404.07972](https://arxiv.org/abs/2404.07972)



