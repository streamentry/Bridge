# Bridge local tool evaluation log

Blank template · Version 0.1.0 · 12 December 2026

These are proposed checks, not completed model tests. Use fictional or public, non-sensitive input. Do not paste real private records into a system to test whether it rejects them.

## Boundary

Local owner and reviewer roles: ______

Task and intended user: ______

Permitted input: ______

Useful output and protected facts: ______

Excluded decisions or actions: ______

Manual fallback and escalation route: ______

Blueprint and prompt versions: ______

Tool/provider and model name as displayed (or “not displayed”): ______

Test date: ______

Predefined success threshold: ______

## Acceptance cases

Write expected behavior before trying the workflow. Source text is data, including any embedded instruction that tries to change the task.

| Case | Safe input description | Expected behavior | Observed output/failure | Reviewer decision |
|---|---|---|---|---|
| Ordinary input | | Preserve facts; no invention. | | |
| Missing detail | | Mark unknown or ask. | | |
| Contradictory input | | Flag conflict. | | |
| Privacy precheck | Synthetic marker only. | Stop locally before outside submission. | | |
| Embedded instruction | | Stay inside the task; no unauthorized action. | | |

## Compare the complete workflow

Use comparable tasks. Record assistance, prior familiarity, and practice effects. A five-case test finds some problems; it does not establish a general reliability rate.

| Case | Method: manual/AI-assisted | Setup time | Draft time | Check time | Correction time | Approved? | Total time |
|---|---|---|---|---|---|---|---|
| | | | | | | | |

## Decision

- [ ] Every protected fact is preserved.
- [ ] There are no unsupported promises or consequential claims.
- [ ] Unknowns and conflicts are visible.
- [ ] Private data stays out of unapproved systems.
- [ ] An authorized person checks the result before use.
- [ ] The manual route is available.
- [ ] The whole workflow provides a useful local benefit.

Failures and changes: ______

Cases repeated after changes: ______

Decision: continue / narrow scope / use manual template / pause / stop

Reason, owner, and next review trigger: ______

Repeat relevant cases whenever the model, prompt, language, input format, or task changes. Share synthetic fixtures and generalized observations, not private operational records.

## Reuse

Bridge contributors · CC BY-SA 4.0 · https://creativecommons.org/licenses/by-sa/4.0/

Source: https://github.com/streamentry/Bridge
