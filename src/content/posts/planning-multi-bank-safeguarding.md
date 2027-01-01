---
title: "Planning Multi-Bank Safeguarding Without Waiting for Regulators"
date: 2026-12-29T12:02:00Z
draft: true
series: "psd3-safeguarding"
part: 2
tags: ["payments", "safeguarding", "psd3", "regulation", "banking"]
categories: ["FinTech", "Payments"]
description: "The PSD3 timeline looks generous on paper. Bank onboarding and ledger architecture move slower than regulators."
---

Moving to a new safeguarding bank took us six months from the first call to live money.

The PSD3 calendar invites you to relax. Two years sounds like plenty of runway, but when we moved banks, the slowest parts of our critical path had nothing to do with Brussels.

If safeguarding is an operational tool, as I argued in [Part 1](/posts/money-behind-the-balance/), the practical question is when to start, and what to plan before the EBA's technical standards exist.

## The bank was the bottleneck, not the law

In our move, compliance due diligence, designation letters, account opening, bank feeds and treasury testing ran in sequence, and I would expect a second bank to queue the same way.

Starting early has a price: a second bank means more file formats, cut-offs and split liquidity before any rule requires them. But if you wait for the EBA's concentration-risk standards before you talk to one, you negotiate in the same queue as everyone else. The new rules give some protection on existing accounts, with written reasons and notice before a bank closes one. That does not make a new bank onboard you faster.

## Map your money flows before you talk to a bank

You find out where customer money sits when someone draws every flow end to end. Do that first.

List every rail, card scheme, acquirer, payout partner and currency. Trace when customer money enters your control, where it sits overnight, whether a partner settles net of fees, and how long it takes to reach a segregated account. Any flow that relies on a slow sweep needs flagging now, because e-money will have to be safeguarded by the end of the next business day.

Then measure concentration. What share of customer balances sits at your main bank on a peak day? What happens if that bank's appetite shifts in a quarter, or a technical outage blocks your outgoing sweeps? A banking partner's appetite [has shifted on us before](/posts/fintech-partnerships-infrastructure/). You don't need a formula to see that putting most of the customer money in one place is fragile.

## Decide the mix early

The options are several commercial banks, insurance or a guarantee, low-risk liquid assets, and settlement accounts at designated payment systems. A second bank spreads counterparty risk, at the price already named. Insurance can cover seasonal peaks without idle cash across three banks, but underwriters price tightly and renewals get hard when you need them most. Low-risk assets need treasury discipline and clear valuation rules.

I would pick the target mix now and leave the exact split adjustable, because the architecture depends on the shape of the mix.

I would also not plan around a central-bank safeguarding account in the euro area. The Eurosystem's central banks do not offer one to non-bank payment firms.

## Lock in what won't change

Split the plan in two. Lock in now what will not change: the money-flow map, daily reconciliation, an extensible ledger, clean designation letters, and due diligence on a second bank. The UK rules already in force are a practical floor. Daily balance checks and an always-ready insolvency file will not be wasted, whatever the EBA's final text says.

Day to day, safeguarding sat with product and engineering. To test whether the ledger is extensible, ask one question for every architectural choice: when product launches a new rail, currency or card programme, how many days until it is wired into daily safeguarding and reconciliation? If the answer is months, you are planning a bottleneck. [Part 3](/posts/engineering-safeguarding-for-new-payment-flows/) covers how I would build this in code and operations.

Leave configurable what the EBA may tune, such as thresholds between banks, reporting templates and asset eligibility, so that a regulatory change is a parameter change, not a rewrite.

## What I started too late

The thing I started too late was the risk and controls mapping, which should have run alongside the design. The second thing I would do differently is keep documents, decisions and approvals in order from day one. A script or a bank feed can be fixed later, but a clean record of why a decision was made, and who signed it off, cannot be rebuilt six months on.

## Notes on the rules

- PSD3 and the Payment Services Regulation were signed on 16 December 2026. On 29 December, EUR-Lex still showed signature as the latest step; I could not confirm Official Journal publication as of 31 December 2026.
- Counted from entry into force, 20 days after publication: the EBA has 12 months for technical standards, Member States have 21 months to bring the rules into force, and existing firms have up to 27 months to transition.
- A bank that refuses a payment account must give written reasons within one month, and must give four months' notice before closing one.
- E-money safeguarding moves to the end of the next business day after receipt.
- Insurance or a guarantee may be combined with segregation. Non-commingled customer funds in settlement accounts at designated payment systems count as safeguarded (signed text, PE-CONS 72/26, Article 9(2)).
- The ECB's rules bar Eurosystem central banks from offering dedicated safeguarding accounts to non-bank payment firms.
- UK: the new safeguarding rules took effect in May 2026. Firms run daily checks on safeguarded balances and keep an always-retrievable resolution pack.
