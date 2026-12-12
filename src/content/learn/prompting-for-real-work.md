---
title: "Write a prompt for real work"
description: "Turn a vague request into a clear task with source material, boundaries, and a useful output format, using a fictional community notice."
locale: en
translationKey: prompting-for-real-work
author: Bridge contributors
reviewStatus: needs-human-review
lastVerified: 2026-12-12
published: 2026-12-12
version: "0.1.0"
draft: false
order: 2
duration: 15
objectives:
  - State the audience and useful outcome.
  - Give a model the facts and limits it needs.
  - Improve a prompt by inspecting a specific failure.
prerequisites:
  - what-ai-can-and-cannot-do
phase: Start
---

A useful prompt says what you need, who it is for, which information to use, and what a good answer looks like. Start with a small task. Include its facts directly. Ask the assistant to flag missing information instead of filling gaps, then inspect whether it followed those instructions.

## What belongs in a prompt?

Use four parts: **task, source, boundaries, and format**. This is a practical template for Bridge exercises, not a guaranteed formula for reliable AI. You still check the result.

The task gives the desired outcome and audience. The source supplies relevant facts. Boundaries name what must stay unchanged and what must not be invented. The format describes the result you can use: perhaps four bullets or a short message.

“Make our event better” is hard to assess. “Write an invitation that lets a first-time visitor know when to arrive and what to bring” gives you an observable result. You can ask a reader to repeat those instructions back.

## How do I turn that into a real request?

Use these **fictional facts**, created for practice:

> River Room hosts a free seed-swap table on 8 April, from 15:00 to 17:00. Anyone can visit. Bringing seeds is optional. Children must come with an adult. Organizers have not supplied an address or a contact number.

Here is a complete prompt:

```text
TASK
Write a welcoming invitation for a first-time seed-swap visitor.

SOURCE
River Room hosts a free seed-swap table on 8 April, 15:00–17:00.
Anyone can visit. Bringing seeds is optional.
Children must come with an adult.
The address and contact number have not been supplied.

BOUNDARIES
Use only the source facts. Keep the conditions about seeds and children.
Do not invent an address, phone number, year, or booking requirement.
List missing information separately for the organizer to confirm.

FORMAT
One invitation of 50–70 words, followed by a short "To confirm" list.
Use everyday words and a friendly tone without exaggerated promises.
```

The “To confirm” list matters because a draft can be correct yet unusable. People still need to find the venue. A good workflow reveals the gap before you publish, instead of disguising it with polished prose.

## What if the first answer is wrong?

Change the smallest instruction that addresses the observed problem. If the output makes seeds compulsory, say: “The source says bringing seeds is optional. Correct that sentence and leave the other facts unchanged.” Then recheck the whole draft; a local edit can introduce another mistake elsewhere.

Do not repeatedly add more personality instructions while ignoring factual errors. Do not accept a citation or an explanation merely because the assistant supplied one. The [NIST generative AI profile](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf) identifies inaccurate content as a risk; detailed prompting does not remove the need to verify.

When the source itself is unclear, stop drafting and ask the organizer. The assistant cannot resolve a missing fact just because you request certainty.

## What is the 15-minute exercise?

Spend three minutes turning “Tell people about our seed swap” into a prompt. Spend four minutes drafting with an approved assistant, or ask a partner to act as the writer. Use five minutes to compare the draft with the source. Use the last three minutes to improve one instruction and explain why.

Your result passes when:

- The task names the audience and intended action.
- The prompt includes all supplied facts.
- Optional seeds and adult accompaniment remain clear.
- Missing address and contact details are flagged, not invented.
- Your revision fixes a named problem you actually observed.

**No-account alternative:** give your prompt to a partner and have them draft the invitation on paper. If working alone, mark any part of your prompt that a reader could interpret in two ways. Rewrite only that part.

## Where is the privacy boundary?

Use the fictional source here. A better prompt does not make private material safe to upload. Before adapting this to real work, remove information the task does not need and follow your organization's approved process. Learn the fuller checklist in [protecting private information](../protecting-private-information/).

## What should facilitators ask?

Ask each learner to point to one instruction and show its effect on the output. Avoid ranking prompts by length or sophistication. Pair people with different reading confidence, and offer to read the source aloud. A short clear prompt that yields a checkable draft is a successful exercise.

## Questions people ask

**Does pretending the model is an expert make the answer true?** No. Evaluate the answer against evidence and the actual task.

**Should I keep a prompt that works?** Yes, together with a safe example, the expected checks, the date, and any limitations. A prompt alone is an incomplete workflow.

**What next?** Practice [checking AI answers](../checking-ai-answers/) before using a draft outside the exercise.
