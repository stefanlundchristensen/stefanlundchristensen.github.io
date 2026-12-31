---
title: "Safeguarding Audit Readiness Is a Daily Habit, Not a Quarterly Scramble"
date: 2026-12-29T12:00:00Z
draft: true
tags: ["payments", "safeguarding", "psd3", "audit", "compliance"]
categories: ["FinTech", "Payments"]
description: "You don't prepare for a safeguarding audit the month before the auditor shows up. If you wait until findings land, safeguarding becomes priority zero overnight and somebody else owns your roadmap."
---

Everything in the first three parts of this series, on [what PSD3 changes](/posts/money-behind-the-balance/), [planning](/posts/planning-multi-bank-safeguarding/) and [implementation](/posts/engineering-safeguarding-for-new-payment-flows/), gets tested in one place: supervisory review and audit.

When an audit lands with safeguarding findings, product work stops. Your best engineers get pulled off commercial features for quarters. Getting ready before anyone asks is cheaper than rebuilding under a regulator's clock.

## What is actually audited

PSD3 does not create one EU-wide standalone safeguarding audit, and I would not plan as if it did. Payment institutions still face annual statutory audits with separate accounting, a five-year record-keeping duty and a winding-up plan inside the authorisation file. The UK's rules are more prescriptive, and the note below sets out both.

Auditors will still test whether your controls hold on a bad day, whatever the label on the audit.

## The resolution pack test

The test I use: if an insolvency practitioner walked through the door tomorrow morning, could they retrieve every document within 48 hours? They would need to see where every euro sits, who owns it, which bank holds the acknowledgement letter, and how to return it to customers.

Even if you only operate in the EU, build a live resolution pack to that 48-hour standard. It makes the winding-up plan real and keeps operational records current instead of letting them rot in a shared drive. If your team cannot assemble it in two days while the company is healthy, nobody will assemble it when the lights go out.

## The evidence trail

Auditors rarely fail teams because a policy was poorly phrased. They fail them because the evidence doesn't match the policy.

Five artifacts get tested again and again. Daily reconciliation logs showing liabilities, matching balances, timestamps and break resolutions. A written method for edge cases: net settlement top-ups, mixed funds, FX timing and how fast earned fees leave safeguarded accounts. Signed designation or acknowledgement letters, with periodic due diligence for each partner. A concentration-risk rationale for the split across banks or guarantees. And change-management records showing prior supervisor notice and accurate customer disclosures.

If answering those takes three weeks of database dumps, the process is broken. The daily run should produce and archive that evidence automatically.

The question that caught us out was the most basic one. An auditor asked to see our risk and controls matrix. We went through it with them, and they were not happy with how it was formulated. That review became the basis of their testing. It is not an obscure edge case. Logs, dashboards and incident tickets are not structured control evidence, and an auditor needs the second.

## The dry run

We have run the drill: can a stranger find every euro within 48 hours? I would run it on a random day from the last quarter, in two parts. First, pick ten customer accounts and trace their balances from funding through settlement into a safeguarding account, checking every fee, refund and top-up. Second, give an operator 48 hours to produce the liability snapshot, bank balances, signed letters and return instructions, without asking the engineers who built the system.

Every gap in a dry run is an ordinary ticket you can schedule. Every gap an auditor finds is an emergency.

## When manual audit habits meet automated payment systems

Much of the UK's model draws on older custody standards built for slower investment firms with manual sign-offs. Modern payment firms automate sweeps, ledger postings and reconciliation, so audits lean on IT controls more than on manual approvals.

My honest question is whether conventional IT audits are built to test whether automated money flows are right. Checking access rights, deployment approvals and change tickets shows how a team manages the perimeter around its code. It says far less about whether the ledger, the sweep logic and the reconciliation engine handle edge cases without silent errors. Until IT audit catches up, operators have to own that integrity themselves, rather than assume a clean IT audit proves the money is sound.

## What good looks like

Nobody celebrates a clean audit the way they celebrate a product launch. But the teams that treat safeguarding as infrastructure move faster than the ones that treat it as paperwork. When an auditor asks for the risk and controls matrix, or asks where customer money sits, the answer should take hours, not freeze the roadmap for six months.

Keep the records clean from day one, and keep safeguarding ready for the day someone asks you to prove it.

## Notes on the rules

- PSD3 and the Payment Services Regulation were signed on 16 December 2026. On 29 December, EUR-Lex still showed signature as the latest step, so they were not yet in the Official Journal. I could not confirm publication as of 31 December 2026.
- Payment institutions face annual statutory audits with separate accounting for payment services. Statutory auditors must report material breaches or threats to going concern to supervisors. Safeguarding controls, governance and a winding-up plan sit in the authorisation file, with five-year record-keeping.
- UK: the resolution pack standard has been in force since May 2026. Firms with more than £100,000 of customer funds must pass annual audits by qualified auditors and file monthly safeguarding returns.
