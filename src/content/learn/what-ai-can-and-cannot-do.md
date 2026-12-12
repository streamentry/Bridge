---
title: "What AI can and cannot do"
description: "Try a useful first task, spot a believable mistake, and decide which work needs a person rather than an AI-generated answer."
locale: en
translationKey: what-ai-can-and-cannot-do
author: Bridge contributors
reviewStatus: needs-human-review
lastVerified: 2026-12-12
published: 2026-12-12
version: "0.1.0"
draft: false
order: 1
duration: 15
objectives:
  - Choose one low-risk task with a checkable result.
  - Separate a useful draft from a verified fact.
  - Explain when to stop and ask a person.
prerequisites: []
phase: Start
---

Use AI to make a first draft of something you can check: a short invitation, a list of ideas, or a summary of text you already have. Keep the original nearby. Treat the result as a proposal, and check every important fact before sharing it with another person.

## What is a chatbot actually doing?

A language model produces text from patterns learned during training and from the context supplied to it. A fluent answer can still contain mistakes. NIST's [generative AI risk profile](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf) describes this risk as confabulation: confidently presented content that is false or incorrect. Confidence of tone is therefore a poor test of truth.

For this lesson, you need a browser or a sheet of paper. If you already have access to an AI assistant that your organization permits, you may use it. No paid account or API is needed. If access asks you to pay or register, choose the paper route below. Bridge does not provide a chatbot or receive your prompts.

## What is a good first task?

Choose work with three properties: the information is safe to share, a mistake is easy to notice, and you can reverse the result before anyone relies on it. Rewriting a fictional workshop invitation fits. Deciding whether someone qualifies for aid does not.

Here is our **fictional practice notice**, created for this lesson:

> A free repair café will run at Maple Community Hall on Saturday, 14 March, from 10:00 to 12:00. Bring one small broken household item. Repairs are not guaranteed. No booking is needed. Tea is available, but food is not provided.

Before using AI, underline the details a reader needs: place, date, time, cost, what to bring, booking, and the repair limitation. This becomes your answer key. The example has no year; do not invent one or attempt to verify its weekday against a calendar.

## How do I ask for a useful draft?

Copy the prompt and practice notice into an approved assistant, or give them to a partner:

```text
Rewrite the notice below as a friendly invitation of 60 words or fewer.
Use only the facts in the notice. Keep every practical instruction
and limitation. Do not add a year, contact details, promises, or services.
If a detail is missing, leave it missing.

NOTICE:
[Paste the fictional repair café notice here.]
```

Compare the output against your underlined facts. A shorter answer is not automatically a better answer. If it drops “repairs are not guaranteed,” it changes what the organizer promises. If it adds “expert repairs for every item,” it invents a service.

## Can I recognize a believable mistake?

Read this **deliberately flawed sample**, written for the exercise:

> Join our free repair café at Maple Community Hall on 14 March, 10:00–12:00. Book your place and bring your broken appliances. Our experts will fix them while you enjoy lunch.

Find at least four problems before reading on. “Book your place” contradicts the notice. “Appliances” expands the permitted item description. “Will fix them” promises a result. “Lunch” invents food. This is a deliberately constructed teaching example, not an observed response from a tested model.

## What should I finish in 15 minutes?

Spend three minutes reading, five minutes drafting, four minutes checking, and three minutes explaining your decision to a partner. Keep either a corrected invitation or a marked-up copy of the flawed sample.

Your result passes when:

- Every practical fact matches the source.
- No invented promise, person, price, or contact appears.
- You can point to one detail you checked yourself.
- You can name one task you would keep with a qualified person.

**Paper alternative:** cross out the four errors in the flawed sample and write an improved version. You practice the same judgment without a model, account, or internet connection.

## What should facilitators watch for?

Ask “Which sentence supports that?” instead of “Do you trust AI?” Demonstrate one correction without taking over the learner's device. Do not ask participants to paste real complaints, patient notes, client records, or private messages. Invite someone who finishes early to check a partner's draft rather than generate more drafts.

## Questions people ask

**Can AI do this perfectly next time?** A good result in one trial does not establish reliability. Keep the checking step.

**Must I use AI for everything?** No. If writing and checking the prompt takes longer than writing the invitation, do it yourself.

**What comes next?** Learn to specify the task, source, limits, and output in [prompting for real work](../prompting-for-real-work/).
