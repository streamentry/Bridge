---
title: "Summarize without losing important facts"
description: "Create a short source-bound summary, preserve conditions and uncertainty, and check every useful point against a fictional meeting note."
locale: en
translationKey: summarizing-without-losing-facts
author: Bridge contributors
reviewStatus: needs-human-review
lastVerified: 2026-12-12
published: 2026-12-12
version: "0.1.0"
draft: false
order: 5
duration: 16
objectives:
  - Separate decisions, proposals, and unresolved questions.
  - Preserve important conditions while shortening a source.
  - Check a summary for omissions and invented facts.
prerequisites:
  - checking-ai-answers
  - protecting-private-information
phase: Practice
---

Make a reliable summary by deciding what the reader needs, keeping the source beside the draft, and checking for both invented facts and missing conditions. Ask for decisions, proposals, and unresolved questions separately. A shorter version is useful only if it preserves the meaning that affects what people will do next.

## What must a summary preserve?

Keep the facts needed for the next action: who is responsible, what was agreed, when it is due, and what remains uncertain. A proposal must remain a proposal. “Could” must not silently become “will.” Do not turn a person's concern into a confirmed event.

For this exercise, the source is a **fictional planning note**:

> The garden group agreed to hold a seed-swap table on 8 April, 15:00–17:00, in River Room. Jo will ask the venue whether an accessible entrance is available by 2 April. The room booking is confirmed, but access information is not. Sam suggested a children's planting activity; no one agreed to lead it, so it is not on the programme. Two volunteers offered to welcome visitors. Bringing seeds is optional. The group will decide whether to provide refreshments after checking the budget.

A reader organizing the event needs more than “The group planned a seed swap.” They need the outstanding access question, unapproved activity, and pending refreshments decision.

## How do I write a source-bound prompt?

```text
Summarize the fictional planning note below for the event organizer.
Use only the note. Return three sections:
1. Confirmed decisions.
2. Actions, with owner and deadline when stated.
3. Unresolved questions and suggestions that are not agreed.

Keep optional conditions and uncertainty. Do not add missing owners,
dates, contact details, services, or promises. Use "not stated" if needed.
Keep the summary under 130 words.

NOTE:
[Paste the fictional planning note here.]
```

An approved assistant can create the draft, or you can write it yourself. The prompt is a starting template, not an observed performance result. No specific model has been validated for this lesson.

## How do I check the result?

Use two passes. First, trace every statement in the summary back to the note. Second, read the note again and ask whether an important condition vanished. The first pass catches additions; the second catches omissions.

For example, “The venue has an accessible entrance” is an unsupported addition. “Jo will check access” omits the 2 April deadline. “Children's activity confirmed” promotes a suggestion into a decision. “Refreshments provided” turns an unresolved budget question into a promise.

A helpful summary can explicitly say that a fact is unknown. Do not penalize the draft for preserving uncertainty. That uncertainty tells the organizer which work remains.

## What is the 16-minute exercise?

Spend three minutes marking the source's decisions, actions, and unknowns with three different symbols. Use five minutes to draft the summary. Spend five minutes doing both checking passes. Use three minutes to explain which detail would cause the most trouble if omitted.

Your result passes when:

- The event's date, time, and room remain correct.
- Jo's access check and 2 April deadline are included.
- The children's activity stays unapproved.
- Optional seeds and undecided refreshments remain clear.
- Every sentence has support in the source.

**Paper/no-account alternative:** divide a sheet into the three requested sections and copy only the essential facts. Swap it with a partner for the two-pass check. The same source and checklist work without internet access.

## When should I avoid this workflow?

Do not use this classroom exercise as authorization to upload client, patient, or legal intake notes. Such records need an approved information-handling process and qualified responsibility for the outcome. Summaries can also remove context that changes a consequential decision. Keep the original available to the authorized reviewer.

For a reusable administrative practice workflow, open the [intake summarizer blueprint](../../build/intake-summarizer/). It uses fictional fixtures and keeps decisions with people.

## What should facilitators ask?

Have one participant inspect additions and another inspect omissions. Then switch roles. Ask whether a beautifully written summary could still fail the checklist. Keep any correction focused on the text, rather than describing a learner as careless. Reading the source aloud can make the task accessible without lowering the verification standard.

## Questions people ask

**Can I delete the original after summarizing?** Follow your organization's retention policy. A summary is not automatically an adequate replacement for the source.

**Why not ask for the shortest possible summary?** Extreme compression may remove the condition that matters most. Specify the reader's purpose first.

**Where do these writing principles come from?** [Digital.gov's plain-language principles](https://digital.gov/guides/plain-language/principles) recommend audience-focused writing and clear organization; the exercise and checking method here are Bridge teaching materials.
