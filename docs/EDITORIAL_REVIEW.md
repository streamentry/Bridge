# Bridge v0.1 editorial assessment

**Date:** 12 December 2026

**Review type:** AI-assisted source and content inspection

**Scope:** 12 lessons, three tool blueprints, six playbook guides, and their linked workshop templates

**Publication status:** implementation candidate; human editorial review, testing in intended consumer tools, and two local pilots remain pending; workspace-agent smoke evidence is recorded separately

This record describes a second reading of the written material and checks against primary sources. It is not a human review, a professional approval, a model evaluation, or an observation of learners. The AI agent reviewing the lessons also drafted those lessons; this is self-review for that collection. The tools and playbook received a cross-review from an agent other than their drafting agent. Neither arrangement satisfies the project brief's requirement for a human other than the author to read each substantive page.

## Book swap v1 addendum · 18 December 2026

The host and learner sheets, their web equivalents, the observation template, the reporting form and the two-trial guide received an AI-assisted editorial check for the v0.1.3 pilot. These are companion materials for the existing verification exercise. No model call is required. The draft error is deliberately constructed. Human review and community validation remain pending.

- The homepage already demonstrates another invitation. The separate task changes the event, schedule, item to bring and unknown detail. The learner page and sheet contain no solution. The host key preserves every supported detail and leaves the room unconfirmed. An earlier repair promised a later announcement without evidence. That promise was removed.
- Completion with verification counts only people who passed both checks. Timing runs through review. Both targets use everyone who consented and started, including unfinished attempts. Unknowns and zero observations cannot demonstrate success. A serious problem overrides the numbers.
- The host and learner PDFs were rendered and visually inspected as single A4 pages. The host QR code decoded to the original learner URL. The public form requests safe group totals only, with separate consent. The calculator runs locally and paper instructions stand alone.
- A host may introduce delays while checking several answers. Record that friction, hints and prior exposure. Two small sessions cannot isolate a teaching effect. Direct access also bypasses homepage discovery. Reassess both limitations with local hosts before drawing wider conclusions.

## Assessment and scoring limits

The material now supplies concrete fictional tasks, factual checking lists, paper alternatives, failure boundaries, and visible pending-review labels. The main remaining uncertainty is how beginners use these materials in practice. Estimated lesson durations, readability for the intended audience, and the ten-minute first-output goal have not been measured with learners.

Scores below are subjective editorial judgments, not probabilities, measured accuracy, or evidence of impact. Use them to identify review priorities. Do not use an average or a high score to mark missing human reviews, pilots, or live-model tests complete.

Scoring anchors: **0** absent or materially misleading; **1** major defects; **2** substantial gaps; **3** usable after specific corrections; **4** coherent and ready for the required human reading, with stated limitations; **5** no remaining editorial weakness identified within this limited inspection. A score of 5 would still not prove real-world usefulness.

| Dimension | Score / 5 | Evidence from the text | Limitation or next check |
| --- | ---: | --- | --- |
| Clear purpose and useful first answer | 4 | All 21 substantive pages open with a direct answer and a bounded task or procedure. | Some lessons contain 700–900 words. Check actual reading burden with the intended audience. |
| Factual grounding and internal consistency | 4 | Primary-source claims were checked; fictional dates, conditions, examples, and arithmetic were compared within each exercise. | This is a focused source review, not an exhaustive literature review or jurisdiction-specific compliance assessment. |
| Concrete exercises and reusable materials | 4 | Lessons have inputs, an exercise, observable checks, and a no-account route. Blueprints include ordinary and failure cases. | Translation review requires language competence; facilitating and handoff skills require another person to demonstrate learning. Paper preparation is labeled as preparation where appropriate. |
| Privacy and consequential-use boundaries | 4 | Fictional practice is the default; no prompt asks for diagnosis, eligibility decisions, or automatic sending. Sensitive-data prechecks happen before external submission. | The text cannot establish that a host's real process, data handling, or selected service is adequate. Local ownership remains necessary. |
| Provenance and honesty about evidence | 4 | Human review status is pending; model-check status links to bounded workspace evidence; invented examples are separated from observations and case studies. | Recheck generated PDFs and site copy when wording changes. All real-world validation fields must remain unfilled until evidence exists. |

No overall release score is assigned. The required human reading and two pilots are separate evidence requirements with explicit pending states.

## Defects found and corrections checked

| ID | Finding | Correction and status |
| --- | --- | --- |
| E01 | Several examples were labeled “human-written” or “hand-written” even though the initial content was AI-assisted. Those labels could falsely imply human authorship. | Lesson labels now say illustrative or deliberately constructed examples. Blueprints, the session guide, and facilitator source kit now use illustrative reference-answer labels. Site About and orientation copy were also corrected; the final source scan found no residual authorship claim. Closed. |
| E02 | The translator's optional second stage appeared in the same copyable block as simplification, weakening the intended review between stages. | Confirmed two separate prompt blocks with an explicit source-comparison step before translation. |
| E03 | The translator's sample protected-facts list included limited places, although the worked source did not state that fact. | Confirmed the unsupported phrase was removed. |
| E04 | Case-study instructions invited individual “anonymous” observations, which could imply that unnamed rows from a small group are automatically safe to publish. | Confirmed public reports now request non-identifying aggregates and suitably broad ranges. Raw observation rows remain local with restricted access and a deletion deadline. |
| E05 | Scaling the proposed four-of-five pilot target was ambiguous, and zero observed starters had no explicit treatment. | Confirmed the rule is `ceil(0.8 × recorded starters)` for each target. Zero recorded starters is unassessed, never a pass. This remains a proposed usability threshold, not a statistical estimate. |
| E06 | Lesson 10 asked beginners to invent several event notices before starting the comparison. That added work unrelated to the intended skill. | Added three ready-to-use fictional notices. The 20-minute exercise compares one pair of drafts; further trials use the remaining notices. |
| E07 | The simple-data example could describe total attendances as unique people. | The report now says 17 attendances against 22 bookings in the two recorded sessions. It explicitly states that unique people cannot be inferred. |
| E08 | The canonical ICO guidance URL returned a maintenance page during direct retrieval. | The same English guidance was retrieved on the ICO's official `cy.ico.org.uk` site. A direct NIST SP 800-188 reference was added to the privacy lesson as an additional primary source. The canonical ICO link should be checked again after maintenance. |

The corrections above were inspected in source files. A successful content correction is not a claim that a generated PDF, browser rendering, or deployed host was checked by this editorial review. Run the build and publication audits against the final revision and inspect the exported materials separately.

## Exercise and consistency checks

- The curriculum contains exactly 12 ordered lessons, each with an estimated duration of 20 minutes or less. Titles and descriptions fit the content schema; translation keys match lesson identifiers.
- The fictional repair café consistently uses Maple Community Hall, 14 March, 10:00–12:00, one small household item, and no repair guarantee. Some exercises intentionally supply only the details required for that task. A year is not invented.
- The fictional River Room seed swap consistently uses 8 April, 15:00–17:00 and optional seeds. The planning-note lesson keeps proposed children's activities distinct from approved programme items.
- The reading-circle exercise preserves adults-only participation, an optional book, and unconfirmed entrance arrangements.
- The projector rewrite preserves 16:00, two working days, 20 fictional tokens, equipment availability, staffed collection, and the refund condition. It does not invent opening hours or a booking channel.
- The attendance calculation was checked independently: 12 + 10 + 8 = 30 bookings overall; 9 + 8 = 17 recorded attendances; 12 + 10 = 22 corresponding bookings; 17 / 22 × 100 ≈ 77.3%. Missing Wednesday attendance is not zero.
- The 90-minute workshop agenda covers minutes 0–90 without a gap or overlap. Its reading-time estimate is explicitly different from workshop duration.
- Internal links use the intended lesson, blueprint, playbook, and download routes. Source-level path checks supplement the rendered-site link audit; they do not verify a deployed host.
- Every substantive entry remains `needs-human-review`. None names a fictitious reviewer. Subsequent workspace-agent prompt executions are recorded separately in [MODEL_CHECKS.md](MODEL_CHECKS.md); the tool pages distinguish that limited evidence from untested consumer configurations and pending fluent human translation review.

## Primary-source verification record

The sources support the narrow claims listed here. They do not certify Bridge, its prompts, its suggested thresholds, or any local deployment.

| Source | Claim checked | Result and boundary |
| --- | --- | --- |
| [NIST AI 600-1, Generative AI Profile](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf), sections 2.2, 2.4, and 2.7 | Generated answers may contain confidently stated false content, misleading citations, privacy risks, and over-reliance. | Directly supported. The exercises and acceptance checks are Bridge's proposed practices; they are not NIST test results or certification requirements. |
| [NIST AI 100-1, AI RMF 1.0](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.100-1.pdf), section 3.6 | AI-related privacy risks include inference about people; data-minimizing methods can support privacy. | Directly supported. This is general risk-management context, not a finding that a particular upload or system is safe. |
| [NIST SP 800-188](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-188.pdf), abstract and de-identification guidance | Merely masking personal information does not necessarily provide adequate de-identification. | Directly supported. Bridge's teaching checklist is not a formal disclosure-risk assessment. |
| [ICO pseudonymisation guidance](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/data-sharing/anonymisation/pseudonymisation/), verified through its [official alternate site](https://cy.ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/data-sharing/anonymisation/pseudonymisation/) | Pseudonymised information can be linked back to someone using additional information. | Supported by the retrieved guidance. The canonical site was under maintenance. The lesson does not generalize UK legal duties to all countries. |
| [Digital.gov plain-language principles](https://digital.gov/guides/plain-language/principles) | Writing should address the actual audience, be clearly organized, and be checked for comprehension. | Directly supported. No claim is made that Bridge's wording has already passed audience testing. |
| [W3C clear instructions](https://www.w3.org/WAI/WCAG2/supplemental/patterns/o4p07-step-instructions/) and [clear content](https://www.w3.org/WAI/WCAG2/supplemental/objectives/o3-clear-content/) | Explicit instructions, examples, understandable wording, and clear formatting can support accessibility. | Supported as supplemental guidance. Citing these pages does not establish WCAG conformance. |
| [W3C accessible events checklist](https://www.w3.org/WAI/teach-advocate/accessible-presentations/) | Organizers should plan accessible venues, materials, formats, and participation support. | Directly supported. Each host still needs to inspect its actual setting and ask about participants' needs. |
| [Creative Commons BY-SA 4.0 deed](https://creativecommons.org/licenses/by-sa/4.0/) | The license permits sharing and adaptation subject to attribution, license notice, change indication, and ShareAlike requirements. | The summary is consistent with the deed. Full license terms and other applicable rights still govern reuse. |

No provider price, free-tier quota, age rule, retention setting, current model capability, or specific model identifier is asserted. The exercises have paper routes, so a learner does not need a paid service or a new provider account to complete the learning activity.

## Evidence still required

| Requirement | Current state | Evidence needed to change it |
| --- | --- | --- |
| Human editorial reading | Pending for all 21 substantive pages | An identified human other than the author records the page revision, date, checks, and required corrections. |
| Prompt execution | 34 recorded workspace-agent case responses; 32 accepted, two initial failures retained | See [MODEL_CHECKS.md](MODEL_CHECKS.md). Still needed: intended-tool/model identification, repeated local cases, and fluent human translation review; Vietnamese synthetic checks do not establish field validation. |
| Pilot 1 | Not conducted | Voluntary observations with starters, unfinished cases, checked results, timing, access barriers, and material revision. |
| Pilot 2 | Not conducted | The same observations after fixes, preferably with a different group and facilitator; any repeated participants disclosed. |
| Ten-minute first useful output | Not measured | Timing from opening the starting page through a checked result, including navigation, reading, drafting, and correction. |
| Six-month outcomes | Not measured | Real follow-up evidence for lesson completion, local deployments, and independent groups, with denominators and missingness reported. |

Use [VALIDATION.md](VALIDATION.md), the [pilot guide](../src/content/playbook/run-a-pilot.md), and the [blank observation sheet](../public/downloads/bridge-pilot-observation.md) to collect those records. Do not fill them with inferred or invented outcomes to close the project checklist.

## Next editorial action

Have a human reviewer unfamiliar with the draft attempt lesson one and one blueprint using only the page and paper materials. Ask them to mark the exact place they hesitate, then apply the same review record to the remaining pages. The two local pilots test a separate question: whether the intended participants and another facilitator can use the material in their actual setting.
