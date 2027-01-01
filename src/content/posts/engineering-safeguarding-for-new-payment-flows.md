---
title: "Engineering Safeguarding So New Payment Flows Don't Break It"
date: 2026-12-29T12:01:00Z
draft: true
series: "psd3-safeguarding"
part: 3
tags: ["payments", "safeguarding", "psd3", "reconciliation", "ledger"]
categories: ["FinTech", "Payments"]
description: "Once the safeguarding accounts are open, the harder work is a ledger and daily reconciliation that catch broken money flows without slowing every new product launch."
---

I built the ledger for the flows we had, not the flows we were going to have. The mistake that hurt most was not setting up the intermediate accounts, so we could not track the money moving through them.

That shortcut holds until the first multi-leg payout or currency conversion. Without clearing, transit, suspense, fee, FX and settlement accounts, timing gaps have nowhere to sit, and reconciliation breaks as the product grows.

Reconciling by one-off script costs you twice. Every new payment flow stalls the release while reconciliation gets built. Every file-format change or missed cut-off means days of untangling balances by hand.

[Part 2](/posts/planning-multi-bank-safeguarding/) was about planning the safeguarding mix and starting bank onboarding early. This part is about the harder work that starts once the accounts are open, and [Part 4](/posts/safeguarding-audit-readiness-daily-habit/) covers how I would prove all of it to an auditor.

## The fix I would now make

The fix is the one I argued for in [The Unglamorous Core of Payments](/posts/unglamorous-core-of-payments/) — a ledger shaped around lifecycle events. Every flow emits the same events into one ledger: customer funds received, liability created, fees earned, funds in transit, funds settled at a safeguarding bank, and funds paid out.

Reconciliation belongs in the first technical spec for a new card programme or payout rail, not in a checklist two weeks before go-live. If every flow plugs into the same schema and matching engine, adding one becomes configuration work instead of a quarter-long accounting project.

## The daily mechanics that break naive code

**Cut-offs.** Sweep jobs need cut-off awareness across time zones and bank holidays, with alerts when a sweep fails before close. The deadline for safeguarding customer money is in the notes below.

**Mixed funds.** When one payment covers regulated services and unregulated activity, the split logic belongs in versioned code, because a spreadsheet will not survive an audit.

**Net settlement.** Card schemes and processors deduct fees, refunds and chargebacks before they settle cash. If a processor settles net, treasury must top up the safeguarding account from operating funds so customer claims are never short.

**Own money.** Once fees are earned, sweep your own funds out of safeguarded accounts promptly. Leaving your own revenue commingled is a classic audit finding.

## When the money sits in more than one place

A second or third bank adds routing rules, rebalancing sweeps and statement formats on different schedules. Keep the routing deterministic and set target bands per bank, rather than rebalancing every euro every hour. Normalise every bank's statement into one internal format before it reaches reconciliation, so a third bank means writing one new parser.

If you hold a central-bank settlement account as a direct participant, monitor its limits and sweep excess out well before end-of-day cut-off. The cap and penalty are in the notes below.

Switching a safeguarding bank means telling the supervisor in advance and updating what customers are told. Wire both into the change-management runbook, so nobody switches one on a Friday afternoon without them.

## Daily breaks have an owner

Almost every real break points to something broken in the product or a partner integration: a fee schedule changed silently, a webhook fired twice, a refund posted without a settlement leg, a payout routed through an unexpected intermediary. Fixing the root cause on a Tuesday morning stops a small leak from compounding for a month.

Our daily breaks land with the operational team. When the safeguarded balance doesn't match customer liabilities, the break goes into an owned queue with a resolution target, rather than sitting as a finance chore until month-end.

## Notes on the rules

- PSD3 and the Payment Services Regulation were signed on 16 December 2026 and were not yet in the Official Journal on 29 December 2026, per EUR-Lex. I could not confirm publication as of 31 December 2026.
- Funds still held at the end of the next business day after receipt must sit in a separate account or low-risk assets, or be covered by insurance or a guarantee. For e-money, this replaces a deadline of five business days after issuance.
- Where one payment covers payment services and other services, the part for payment services must be safeguarded. Where the split isn't known in advance, it may be estimated from history.
- Customers must be told clearly how funds are safeguarded, which country's insolvency law applies and where to claim. The supervisor must be notified in advance of material changes.
- Non-commingled customer funds in settlement accounts at designated payment systems count as safeguarded (signed text, PE-CONS 72/26, Article 9(2)).
- ECB: a non-bank firm's end-of-day balance in a Eurosystem settlement account is capped at twice its peak daily outgoing transfers over the previous 12 months. A breach costs 0.03 percent of the excess plus €1,000 for each day.
- UK: daily reconciliation of internal and external records is required under the new safeguarding rules that took effect in May 2026.
