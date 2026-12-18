---
title: "Validate Bridge with two local pilots"
description: "Run two small pilots, observe task completion and verification, fix the most important friction, and separate technical readiness from real adoption."
locale: en
translationKey: run-a-pilot
author: Bridge contributors
reviewStatus: needs-human-review
lastVerified: 2026-12-17
published: 2026-12-12
version: "0.1.2"
draft: false
audience:
  - "Pilot hosts"
  - "Facilitators"
  - "Project maintainers"
order: 6
duration: 20
steps:
  - name: "Define the observations"
    text: "Choose a synthetic task, a useful-output checklist, a timing rule, and privacy safeguards before inviting participants."
  - name: "Run the first pilot"
    text: "Watch a small group use the materials, recording friction and verification without collecting private work records."
  - name: "Fix and repeat"
    text: "Address the most consequential failures, then test the revised materials with a second group and another facilitator where possible."
  - name: "Make an evidence-based decision"
    text: "Report counts, unfinished attempts, limits, and remaining blockers. Decide whether to continue, change scope, or pause."
---

Validate Bridge by watching two small groups complete a useful task and check its result. Define success before the session, record where people struggle, fix the important failures, and try again. Passing a software build does not establish that people can use the curriculum. This guide is a plan; no completed pilot or adoption result is claimed.

[Host a 15-minute book swap trial](../../pilot/) with a separate learner sheet, answer key and tally. It tests verification from a direct starting page. Test finding the task from the homepage separately if you need navigation evidence.

## What should the pilots answer?

Choose three questions:

1. Can a new participant find an appropriate first task and produce a checked useful output within ten minutes of opening the starting page?
2. Can they identify an unsupported claim and explain how to check it?
3. Can a local facilitator run the exercise using the kit, with a paper route for anyone who wants it?

Use a fictional task with a simple checklist, such as the repair-workshop notice in the [plain-language blueprint](../../build/plain-language-translator/). Agree what “useful” means before seeing outputs: all protected facts survive, the action is clear, and nothing consequential is invented.

## How many people should you invite?

For an initial usability check, try about five willing participants per pilot if that is practical. This is a planning choice for finding obvious problems, not a statistically representative sample or proof of impact. Include people from the intended audience and offer access support. Record relevant participation barriers without asking for diagnoses or private histories.

Use a second group for the next pilot where possible. Ask another facilitator to lead it using the updated kit. Otherwise, record that the same participants or facilitator returned; familiarity could explain improvement.

## What should you measure without tracking people online?

Use the local [observation sheet](../../downloads/bridge-pilot-observation.md). Explain it before the session and make feedback optional. Use temporary participant codes with no names or contact details attached. Keep raw rows with the host, restrict access, and agree a deletion deadline under the host's policy. Publish only non-identifying aggregate counts and suitably broad ranges, then delete the raw rows by that deadline. Unnamed individual rows are not automatically anonymous.

| Observation | Definition |
|---|---|
| Starters | People who voluntarily begin the task, including those who do not finish. |
| Checked useful output | A draft that a reviewer confirms meets the predefined checklist. |
| Time to first useful output | From first opening the starting page to that checked result; include reading, navigation, drafting, and checking. |
| Independent completion | Completion without the facilitator doing the task; record any hints separately. |
| Verification | Participant correctly identifies an unsupported claim and checks the source. |
| Access route | Paper, partner, or optional chatbot; used to understand barriers, not rank people. |
| Friction | A specific point where progress stopped, needed help, or led to an error. |

Record unfinished attempts as unfinished, not zero minutes and not silently excluded. Count completion with verification only when the same person passes both checks. Time a correct output separately. A participant who declines observation can still take part; exclude their personal results from recorded totals and state the coverage limit.

## What threshold should guide the first decision?

Bridge proposes this provisional community-validation rule for each small pilot: at least 80% of recorded starters complete and verify the task, and at least 80% reach a checked useful result within ten minutes. For each target, use a required count of `ceil(0.8 × recorded starters)`: multiply the starter count by 0.8 and round up. Five starters require four successes; six require five. With zero recorded starters, the pilot is unassessed, never a pass. Choose the rule before testing and treat it as a usability target, not an estimate of success in the wider population.

Any serious privacy incident, consequential unsupported claim that escapes the review process, or inaccessible core task blocks progression until addressed. Averages cannot cancel those failures. Human editorial review remains a separate requirement from participant testing.

If a target is missed, inspect the cause. Poor navigation needs a navigation fix; a complicated prompt may need a smaller task; lack of a fluent reviewer may mean that translation is the wrong first exercise.

## What happens between the two pilots?

List the ten most important observed friction points, or all of them if there are fewer than ten. Rank harm and task failure ahead of cosmetic preferences. For each issue, record the observation, proposed change, owner, and check that would show it is fixed. Do not manufacture ten issues to satisfy a quota.

Within two days, address the highest-impact problems you can responsibly fix. Repeat the affected synthetic exercise before the second session. Keep the material version so the second pilot's results refer to a known change.

## What about the six-month goals?

Keep longer-term adoption separate from a workshop result. The brief's proposed targets include 40% of starters self-reporting completion of three or more lessons, 25 documented local tool deployments, and five independent local groups. They are targets, not current achievements.

For voluntary lesson follow-up, report the number invited, number responding, and number reporting three completed lessons. Nonresponses remain unknown; do not calculate a flattering rate using only successful respondents. Collect contact details only through a separate, explicit local choice. Bridge does not require analytics or a central learner database.

## Questions people ask

### Can a high AI rubric score replace the pilots?

It can help find editorial issues, but it cannot observe whether real participants understand the page or whether local access barriers prevent use. Report automated review and human observations separately.

### What if people like the session but miss the task?

Keep the positive feedback and fix the task. Satisfaction and successful use answer different questions.

### What should we publish after both pilots?

A concise [case study](../case-study-template/) with denominators, methods, failures, changes, uncertainty, and the next decision. If the evidence is weak, say so and narrow the claim. Do not mark validation complete until the planned activities actually happened.
