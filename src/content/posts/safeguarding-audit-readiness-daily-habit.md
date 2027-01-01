---
title: "Safeguarding Audit Readiness Is a Daily Habit, Not a Quarterly Scramble"
date: 2026-12-29T12:00:00Z
draft: true
series: "psd3-safeguarding"
part: 4
tags: ["payments", "safeguarding", "psd3", "audit", "compliance"]
categories: ["FinTech", "Payments"]
description: "You don't prepare for a safeguarding audit the month before the auditor shows up. If you wait until findings land, safeguarding becomes priority zero overnight and somebody else owns your roadmap."
---

The question that caught us out was the most basic one. An auditor asked to see our risk and controls matrix. We went through it with them, and they were not happy with how it was formulated. That review became the basis of their testing.

When an audit lands with safeguarding findings, product work stops and your best engineers come off commercial features. Getting ready before anyone asks is cheaper than rebuilding under a regulator's clock. The daily run should produce and archive the evidence automatically, so it is already there when an auditor asks.

Everything in the first three parts of this series, on [the money behind the balance](/posts/money-behind-the-balance/), [planning](/posts/planning-multi-bank-safeguarding/) and [implementation](/posts/engineering-safeguarding-for-new-payment-flows/), gets tested in one place: supervisory review and audit.

## What gets audited

PSD3 does not create a separate EU-wide safeguarding audit, and I would not plan as if it did. The ordinary yearly audit still applies and the UK asks for more. The note below sets out both. Whatever the audit is called, auditors will test whether your controls hold on a bad day.

## The evidence trail

Five artifacts get tested again and again. The daily reconciliation records have to show liabilities, matching balances, timestamps and how each break was resolved. The written method has to cover FX timing and the edge cases in [Part 3](/posts/engineering-safeguarding-for-new-payment-flows/). Each safeguarding partner needs a signed designation or acknowledgement letter and periodic due diligence. The split across banks or guarantees needs a concentration-risk rationale. And the change-management records have to show that the supervisor was told in advance and that customer disclosures were accurate.

An auditor needs structured control evidence, and logs, dashboards and incident tickets are not that. If producing it takes three weeks of database dumps, the process is broken. When an auditor asks for the risk and controls matrix, or asks where customer money sits, the answer should take hours.

## The dry run

The test I use: if an insolvency practitioner walked through the door tomorrow morning, could they retrieve every document within 48 hours? They would need to see where every euro sits, who owns it, which bank holds the acknowledgement letter, and how to return it to customers.

Even if you only operate in the EU, build a live resolution pack to that UK standard. It makes your winding-up plan real and keeps operational records current instead of letting them rot in a shared drive. If your team cannot assemble it in two days while the company is healthy, nobody will assemble it when the lights go out.

We have run this drill. The version I would run now takes a random day from the last quarter and has two parts. First, pick ten customer accounts and trace their balances from funding through settlement into a safeguarding account, checking every fee, refund and top-up. Second, give an operator the same 48 hours to produce the liability snapshot, bank balances, signed letters and return instructions — without asking the engineers who built the system. Every gap in a dry run is an ordinary ticket you can schedule, and every gap an auditor finds is an emergency.

## When manual audit habits meet automated payment systems

The UK's safeguarding rules borrow from client-money rules written for slower investment firms with manual sign-offs. Modern payment firms automate sweeps, ledger postings and reconciliation, so audits lean on IT controls more than on manual approvals.

My question is whether conventional IT audits are built to test whether automated money flows are right. Checking access rights, deployment approvals and change tickets shows how a team manages the perimeter around its code. It says far less about whether the ledger, the sweep logic and the reconciliation engine handle edge cases without silent errors. Until IT audit catches up, operators have to own that integrity themselves, which is what the ten-account trace in the dry run is for. I would not take a clean IT audit as proof that the money is sound.

## Notes on the rules

- PSD3 and the Payment Services Regulation were signed on 16 December 2026 and were still awaiting publication in the Official Journal on 31 December 2026, per the European Parliament's procedure files [2023/0209(COD)](https://oeil.europarl.europa.eu/oeil/en/procedure-file?reference=2023/0209%28COD%29) and [2023/0210(COD)](https://oeil.europarl.europa.eu/oeil/en/procedure-file?reference=2023/0210%28COD%29).
- EU: payment institutions face annual statutory audits with separate accounting for payment services. Statutory auditors must report material breaches or threats to going concern to supervisors. Safeguarding controls, governance and a winding-up plan sit in the authorisation file, with five-year record-keeping.
- UK ([FCA PS25/12](https://www.fca.org.uk/publications/policy-statements/ps25-12-changes-safeguarding-regime-payments-and-e-money-firms)): the new safeguarding rules have applied since 7 May 2026. Every document in the resolution pack must be retrievable within 48 hours. Firms file a monthly safeguarding return, and need a yearly safeguarding audit by a qualified auditor unless they have not had to safeguard more than £100,000 at any time for at least 53 weeks.
