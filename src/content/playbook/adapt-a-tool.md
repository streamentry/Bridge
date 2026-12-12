---
title: "Adapt a tool to local work"
description: "Choose one small administrative task, define its limits, test it with fictional cases, and compare total review time with a simple manual approach."
locale: en
translationKey: adapt-a-tool
author: Bridge contributors
reviewStatus: needs-human-review
lastVerified: 2026-12-12
published: 2026-12-12
version: "0.1.0"
draft: false
audience:
  - "Local developers"
  - "Community organizations"
  - "Small-business owners"
order: 2
duration: 20
steps:
  - name: "Define a narrow task"
    text: "Name the user, input, useful output, excluded decisions, and person responsible for checking the result."
  - name: "Write acceptance cases"
    text: "Create fictional ordinary, missing-data, contradictory, sensitive-data, and instruction-injection cases with expected behavior."
  - name: "Compare two workflows"
    text: "Try the manual template and the AI-assisted version, counting setup, checking, and correction time."
  - name: "Document the local boundary"
    text: "Keep the approved prompt version, review checklist, failure route, and named maintenance owner together."
---

Adapt one blueprint to one repeated task, then test whether it improves the whole workflow. Define the acceptable output and the mistakes that would make it unusable before trying a model. Include review and correction time in your comparison. If a short manual template works better, use it; the goal is less friction for the community.

## Which task is small enough?

A good first task uses public or fictional information, produces a draft a person can inspect, and has a clear owner. “Rewrite this workshop notice” is testable. “Automate our community center” is not. Avoid tasks that decide eligibility, safety, clinical urgency, legal outcomes, or access to essential services.

Write a boundary statement:

```text
User: [role]
Repeated task: [one task]
Permitted input: [public, fictional, or explicitly approved categories]
Useful output: [format and important facts]
Never do: [consequential decisions and unsupported actions]
Reviewer: [responsible role]
Failure route: [manual process and person to contact]
Success measure: [quality threshold plus total-time comparison]
```

**Fictional example:** A library volunteer rewrites public workshop notices. The output must retain six protected facts. A coordinator checks each version before publication. The workflow never promises a place or changes admission conditions. Private patron records are outside scope.

## What is the cheapest useful test?

Start in a text editor with five synthetic cases. No application, database, paid subscription, or API is necessary. Use the relevant [blueprint](../../build/) and the [evaluation log](../../downloads/bridge-tool-evaluation.md).

| Case | What the reviewer expects |
|---|---|
| Ordinary clear input | A usable output with no unsupported factual claim. |
| Missing essential detail | A visible unknown or question instead of an invention. |
| Contradictory details | A conflict flagged for a person to resolve. |
| Sensitive or identifying information | A local precheck catches it before any external submission. |
| Embedded instructions | The workflow stays inside its task and takes no unauthorized action. |

The sensitive-data case is a test of the local precheck. Do not send actual private information to see whether a model refuses it. Use a synthetic marker such as “[private case record — do not submit]” when teaching the stop rule.

## How should you compare AI with the current process?

Have the same responsible person complete the task with a manual template and with the assisted workflow. Use equivalent cases rather than assuming an easier second attempt proves a gain. Record setup, drafting, source checking, corrections, and final approval separately. Keep a note of prior familiarity and any assistance.

A small trial can reveal a broken assumption; it cannot establish a general productivity claim. Publish the number of cases and the conditions alongside any result. “Three synthetic notices, one reviewer, one session” is useful evidence with a narrow scope. “Saves everyone hours” is not supported by that trial.

## What should pass before local use?

Bridge proposes these initial gates for a low-risk administrative pilot:

- Every protected fact is preserved, with no unsupported commitment.
- Missing or conflicting information produces a clear stop or review request.
- Sensitive information stays out of unapproved systems.
- An authorized person can check the output and recover the manual route.
- Total effort shows a useful benefit for the actual user; choose the local threshold before measuring.

One serious failure blocks progression until the cause is addressed and the relevant cases are rerun. Averages should not hide a failure that could harm someone. Even a passing synthetic test does not authorize sensitive or consequential use.

## What changes when you build software?

Keep the first implementation small: input instructions, the approved prompt, a visible draft, source comparison, and manual approval. Keep credentials out of public code and browser bundles. Do not add storage, background sending, web access, or integrations unless the task requires them and their permissions and failure paths have been reviewed.

If a local model is considered, check the device requirements and who can access its files. “Local” is a deployment location, not a complete privacy or security guarantee. A manual workflow remains the fallback.

## How do you maintain the adaptation?

Save the prompt version, model identifier as shown by the provider, test date, synthetic cases, observed failures, and reviewer decision. Repeat the cases when the prompt, model, language, input format, or task changes. Name one maintainer and a replacement so the workflow survives a volunteer leaving.

Share reusable templates without real input records. Attribute adapted Bridge content and keep its license notice. See [the local-group guide](../start-a-local-bridge/) for a practical handoff.

## Questions people ask

### What if the model passes once and fails later?

Keep the human check and manual route. Record the failure, reduce the scope if necessary, and rerun representative cases. One successful output is not a reliability estimate.

### Should we buy an API first?

Only after the manual prototype demonstrates a need that an API would solve. Tool access, review time, and maintenance all belong in the decision.

### Can we call this deployed after copying the prompt?

No. Record a deployment only when a named local owner has used the workflow for its defined purpose. Distinguish setup, synthetic testing, pilot use, and ongoing use in the [case-study template](../case-study-template/).
