---
title: "Protect private information before using AI"
description: "Practice removing unnecessary identifying details, recognize why replacing names is not enough, and choose a safe route for sensitive work."
locale: en
translationKey: protecting-private-information
author: Bridge contributors
reviewStatus: needs-human-review
lastVerified: 2026-12-12
published: 2026-12-12
version: "0.1.0"
draft: false
order: 4
duration: 18
objectives:
  - Remove details a task does not need.
  - Recognize indirect identifiers and sensitive information.
  - Keep confidential work within an approved process.
prerequisites:
  - checking-ai-answers
phase: Start
---

Before putting information into an AI tool, ask whether the task needs real personal data at all. Use a fictional example whenever possible. Remove unnecessary details before copying, and keep confidential material inside your organization's approved process. Replacing a name with “Person A” does not prove that a person cannot be identified.

## Why is deleting a name not enough?

A combination of details can identify someone: a rare job, small village, exact appointment time, and unusual event may be enough for a local reader. The UK Information Commissioner's Office explains that [pseudonymised data can still be linked to a person using additional information](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/data-sharing/anonymisation/pseudonymisation/). This is a useful distinction, not a claim that UK law is the applicable law everywhere.

Removing details reduces what you disclose; it is not a certification of anonymity. Do not upload a real confidential document to an unapproved assistant to ask it to redact that same document. The upload has already disclosed it.

For another primary reference, [NIST's de-identification guidance](https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-188.pdf) explains that tools which merely mask personal information may not adequately reduce identification risk. This lesson's checklist is a teaching aid, not a formal de-identification assessment.

## What does a safer practice example look like?

Start with this **entirely fictional note**, written for this lesson:

> Maya Rao, the only bicycle mechanic in Pine Village, called from 07000 111222 after her Tuesday hospital visit. Her reference is PV-4981. She wants to know whether the community room has step-free access and whether she can attend an evening session.

The task is to draft two questions for the room coordinator. You do not need a name, phone number, job, village, hospital reference, or explanation of someone's circumstances.

A reduced practice input is:

> A visitor wants to know whether the room has step-free access and whether an evening session is available. Draft two neutral questions for the coordinator. Do not infer a medical condition or answer the questions yourself.

Even this reduced text should be assessed under local policy before use with real information. The learning point is that the task works with less data, not that this transformation guarantees anonymity.

## Which checklist should I use before copying?

1. **Purpose:** what exact output do I need, and could I use invented data?
2. **Permission:** is this tool and this category of information approved for the task?
3. **Minimum:** remove names, contacts, identifiers, secrets, and irrelevant personal history.
4. **Combinations:** consider whether remaining details identify someone together.
5. **Destination:** check the approved tool and account before pasting.
6. **Review:** read the exact text that will leave your device.

If a checklist item is unresolved, stop and ask the person responsible for information handling. Do not treat a participant's agreement as a substitute for organizational approval or applicable obligations. A training exercise should always offer a route that uses no personal data.

## What is the 18-minute exercise?

Spend four minutes reading the fictional note. Spend five minutes crossing out details the task does not require. Use five minutes to write the reduced input and two questions. Spend the last four minutes explaining one indirect identifier and one situation where you would stop.

Your result passes when:

- No name, phone number, reference, or hospital detail remains.
- The rare job and small location have also been removed.
- Both access and evening availability questions are preserved.
- You have not inferred a disability, diagnosis, or answer.
- You can explain why this practice does not certify anonymity.

**Paper/no-account alternative:** use a printed copy and cover removed text with a pen. Then rewrite only the minimum input on a clean sheet. Never photograph a real private record as a shortcut for this exercise.

## What if I already pasted something sensitive?

Stop further sharing and follow the organization's incident process promptly. Tell the responsible person what tool received the material and what was disclosed, using an approved channel. Avoid copying the same information into additional chats while seeking help. Deleting a visible conversation does not establish that every copy has been removed; the responsible team must assess the service and situation.

## What should facilitators prepare?

Print fictional notes in advance so no one needs a personal example. Say explicitly that participants may skip any activity. Do not collect their redacted real documents for “proof.” If someone starts disclosing a private story, gently redirect to the fictional exercise and avoid recording it in feedback notes.

## Questions people ask

**Is a local AI tool automatically safe?** No. Device access, logs, storage, sharing, and organizational approval still matter.

**May I paste passwords to troubleshoot?** Do not put passwords, access tokens, or recovery codes into prompts.

**Where is a reusable checklist?** See the [privacy and consent playbook](../../playbook/privacy-and-consent/) before adapting a workflow for real participants.
