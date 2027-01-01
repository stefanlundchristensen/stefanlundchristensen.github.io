---
title: "Safeguarding Audit Readiness Is a Daily Habit, Not a Quarterly Scramble"
date: 2026-12-29T12:00:00Z
draft: true
series: "safeguarding"
part: 2
tags: ["payments", "safeguarding", "audit", "compliance", "banking"]
categories: ["FinTech", "Payments"]
description: "You don't prepare for a safeguarding audit the month before the auditor shows up. If you wait until findings land, safeguarding becomes priority zero overnight and somebody else owns your roadmap."
---

The question that caught us out was the most basic one. An auditor asked to see our risk and controls matrix. We went through it with them, and they were not happy with how it was formulated. That review became the basis of their testing.

When an audit lands with safeguarding findings, product work stops and your best engineers come off commercial features. Getting ready before anyone asks is cheaper than rebuilding under a regulator's clock. The daily run should produce and archive the evidence automatically, so it is already there when an auditor asks.

## What I started too late

The thing I started too late was the risk and controls mapping, which should have run alongside the design. Starting late means back-fitting: you go back and edit what is already in place to match. Take an incident report for a breach. A good one names the control that failed, and without the mapping that is painful to write.

The second thing I would do differently is keep documents, decisions and approvals in order from day one. A script or a bank feed can be fixed later, but a clean record of why a decision was made, and who signed it off, cannot be rebuilt six months on.

## Adding a bank took six months

When we added a safeguarding bank, it took six months from the first call to live money. Compliance due diligence, designation letters, account opening, bank feeds and treasury testing ran in sequence, and I would expect the next bank to queue the same way.

Starting early has a price: another bank means more file formats, cut-offs and split liquidity before anything forces it. But if you wait until a rule forces the question, you negotiate in the same queue as everyone else.

Before you call a bank, draw every money flow end to end: each rail, card scheme, acquirer, payout partner and currency, where customer money sits overnight, whether a partner settles net of fees, and how long it takes to reach a segregated account. Then measure concentration. What share of customer balances sits at your main bank on a peak day, and what happens if that bank's appetite shifts in a quarter, or an outage blocks your outgoing sweeps? You don't need a formula to see that putting most of the customer money in one place is fragile.

The mix is a choice too: several commercial banks, insurance or a guarantee, or low-risk liquid assets. In general, underwriters price cautiously and renewals can be hard when you need them most. I would pick the target mix early and leave the exact split adjustable, because the architecture depends on its shape.

## The evidence trail

In the UK, the rules that applied from 7 May 2026 add a monthly safeguarding return and a yearly audit by a qualified auditor.[^audit] Whatever the audit is called, auditors will test whether your controls hold on a bad day.

Five artifacts get tested again and again. The daily reconciliation records have to show liabilities, matching balances, timestamps and how each break was resolved. The written method has to cover FX timing and the edge cases in your flows. Each safeguarding partner needs a signed designation or acknowledgement letter and periodic due diligence. The split across banks or guarantees needs a concentration-risk rationale. And the change-management records have to show who approved each change and who was told.

An auditor needs structured control evidence, and logs, dashboards and incident tickets are not that. If producing it takes three weeks of database dumps, the process is broken. When an auditor asks for the risk and controls matrix, or asks where customer money sits, the answer should take hours.

## The dry run

The test I use: if an insolvency practitioner walked through the door tomorrow morning, could they retrieve every document within 48 hours? They would need to see where every euro sits, who owns it, which bank holds the acknowledgement letter, and how to return it to customers.

The UK rules set that 48-hour standard for the resolution pack,[^pack] and I would build a live one wherever you operate. It keeps operational records current instead of letting them rot in a shared drive. If your team cannot assemble it in two days while the company is healthy, nobody will assemble it when the lights go out.

We have run this drill. The version I would run now takes a random day from the last quarter and has two parts. First, pick ten customer accounts and trace their balances from funding through settlement into a safeguarding account, checking every fee, refund and top-up. Second, give an operator the same 48 hours to produce the liability snapshot, bank balances, signed letters and return instructions — without asking the engineers who built the system. Every gap in a dry run is an ordinary ticket you can schedule, and every gap an auditor finds is an emergency.

## When manual audit habits meet automated payment systems

The UK's reconciliation and record-keeping rules for safeguarding are similar to the client-money rules for investment firms,[^cass7] which were written for slower firms with manual sign-offs. Modern payment firms automate sweeps, ledger postings and reconciliation, so audits lean on IT controls more than on manual approvals.

My question is whether conventional IT audits are built to test whether automated money flows are right. Checking access rights, deployment approvals and change tickets shows how a team manages the perimeter around its code. It says far less about whether the ledger, the sweep logic and the reconciliation engine handle edge cases without silent errors. Until IT audit catches up, operators have to own that integrity themselves, which is what the ten-account trace in the dry run is for. I would not take a clean IT audit as proof that the money is sound.

[^audit]: FCA, Policy Statement PS25/12, "Changes to the safeguarding regime for payments and e-money firms," 7 August 2025, paragraphs 2.22 and 2.27 and Chapter 4. Firms file a monthly safeguarding return. A yearly audit is required unless the firm has not had to safeguard more than £100,000 at any time over at least 53 weeks. [PS25/12](https://www.fca.org.uk/publications/policy-statements/ps25-12-changes-safeguarding-regime-payments-and-e-money-firms)
[^pack]: FCA, Policy Statement PS25/12, 7 August 2025, rule CASS 10A.1.7R: a firm must be able to retrieve each document in its resolution pack "in any event within 48 hours" of an insolvency officer's appointment. [PS25/12](https://www.fca.org.uk/publication/policy/ps25-12.pdf)
[^cass7]: FCA, Consultation Paper CP24/20, September 2024, paragraph 3.6, which describes the new record-keeping and reconciliation requirements as "similar to existing requirements set out in CASS 7 for investment firms." [CP24/20](https://www.fca.org.uk/publication/consultation/cp24-20.pdf)
