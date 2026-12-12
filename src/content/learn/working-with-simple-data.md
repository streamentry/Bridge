---
title: "Work with simple data and check the numbers"
description: "Use a small fictional attendance table to ask a precise question, separate missing values from zero, and verify totals with a calculator."
locale: en
translationKey: working-with-simple-data
author: Bridge contributors
reviewStatus: needs-human-review
lastVerified: 2026-12-12
published: 2026-12-12
version: "0.1.0"
draft: false
order: 9
duration: 18
objectives:
  - Define a question and its numerator and denominator.
  - Keep missing values separate from zero.
  - Verify a calculation outside the generated explanation.
prerequisites:
  - checking-ai-answers
  - protecting-private-information
phase: Practice
---

Use AI to help describe a small table or suggest a calculation, then verify the arithmetic with a calculator or spreadsheet. State exactly which rows and values the question includes. Keep missing data distinct from zero. A precise-looking percentage is misleading when its denominator or missing information is hidden.

## What question can this table answer?

Use this **fictional workshop table**, created for practice. It contains aggregate counts and no real participant records.

| Session | Booked places | People attending |
|---|---:|---:|
| Monday | 12 | 9 |
| Tuesday | 10 | 8 |
| Wednesday | 8 | Not recorded |

There are 30 booked places across all three sessions. Attendance is known for only Monday and Tuesday. The table cannot tell you how many unique people attended because the same person may have visited more than once. It also cannot explain why someone was absent.

A useful question is: “What share of booked places were attended in the sessions with recorded attendance?” An unsuitable conclusion is: “Our community engagement improved,” because there is no comparison period or measure of engagement here.

## How do I ask for a careful analysis?

```text
Use only this fictional table. Do not fill missing values.
1. Add all booked places.
2. For sessions with recorded attendance, show the attendance total,
   the corresponding booked-place total, and their ratio as a percentage.
3. List conclusions the table cannot support.
Show the arithmetic expression so I can verify it separately.
Do not infer individual people, reasons for absence, or trends.

TABLE
Monday: 12 booked, 9 attending.
Tuesday: 10 booked, 8 attending.
Wednesday: 8 booked, attendance not recorded.
```

An approved assistant is optional. Write down your own calculation before looking at its answer. This gives you an independent starting point rather than an anchor supplied by the model.

## What is the checkable answer?

For the two recorded sessions, the attendance total is 9 + 8 = 17, and the corresponding booked-place total is 12 + 10 = 22. The rate is 17 ÷ 22 × 100, approximately **77.3%**. Label it “attendance per booked place in the two recorded sessions.”

Do not divide 17 by 30 and call it the overall attendance rate. That calculation effectively treats Wednesday's unknown attendance as zero. Do not average 75% and 80% without considering the different booking totals; the combined rate comes from the combined counts.

These are arithmetic results from the fictional table, not observed Bridge participation figures or model-performance measurements.

## How should I report the result?

Write a short sentence that includes the scope and limitation:

> Across Monday and Tuesday, there were 17 attendances against 22 booked places, or about 77.3%. Wednesday attendance was not recorded, so we cannot calculate the overall rate for all three sessions.

Use “attendances” rather than “unique people” because someone could attend both days. The table cannot tell those cases apart. The choice of label is part of accuracy, not a cosmetic edit.

## What is the 18-minute exercise?

Spend four minutes identifying what each column means. Use four minutes to calculate the totals independently. Spend five minutes checking an AI or partner's answer. Use the last five minutes to write the scoped result and two unsupported conclusions.

Your result passes when:

- All bookings total 30.
- Recorded attendance totals 17 against 22 corresponding bookings.
- The reported rate is about 77.3% with its scope stated.
- Wednesday remains missing rather than zero.
- No count of unique people, cause, or trend is invented.

**Paper/no-account alternative:** add the columns on paper and use a basic calculator for division. Have a partner check the denominator before checking the arithmetic.

## What is the privacy boundary?

Do not upload participant lists, demographic profiles, or small sensitive groups to practice a calculation. Aggregate data can still reveal people in a small community, depending on the context. Use the fictional table here; keep real records within approved tools and permissions.

## What should facilitators watch for?

Ask “What exactly does 77.3% describe?” A learner who explains the denominator understands more than someone who merely repeats the number. Avoid implying that percentages are inherently more useful than counts. Offer a calculator and enough time to anyone uncomfortable with arithmetic.

## Questions people ask

**Can a polished explanation prove a calculation is right?** No. Recalculate independently and check the inputs.

**What should I do next?** Decide whether the whole task is worth using AI for in [choosing a safe workflow](../choosing-a-safe-workflow/).
