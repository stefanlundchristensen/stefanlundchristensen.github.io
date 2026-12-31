---
title: "Engineering Safeguarding So New Payment Flows Don't Break It"
date: 2026-12-29T12:01:00Z
draft: true
tags: ["payments", "safeguarding", "psd3", "reconciliation", "ledger"]
categories: ["FinTech", "Payments"]
description: "Opening a second safeguarding bank is the easy part. The real work is building a ledger and daily reconciliation engine that catches broken money flows without slowing every new product launch."
---

In [Part 2](/posts/planning-multi-bank-safeguarding/), I argued that you should plan your safeguarding mix and start bank onboarding long before the EBA publishes its technical standards. Once the accounts are open, the harder work starts. Moving from one safeguarding bank to several exposes every shortcut in your ledger, your sweeps and your playbooks.

One-off scripts cost you twice. Every new payment flow stalls the release while reconciliation gets built. Every file-format change or missed cut-off means days of untangling balances by hand.

## The ledger mistake I made

I built the ledger for the flows we had, not the flows we were going to have. The mistake that hurt most was not setting up the intermediate accounts, so we could not track the money moving through them.

That shortcut holds until the first multi-leg payout, partial refund or currency conversion. Without clearing, transit, suspense, fee, FX and settlement accounts, timing gaps have nowhere to sit, and reconciliation breaks as the product grows.

The fix I would now make is to shape the ledger around lifecycle events. Every flow emits the same events into one ledger: customer funds received, liability created, fees earned, funds in transit, funds settled at a safeguarding bank, and funds paid out.

Reconciliation belongs in the first technical spec for a new card programme, payout rail or split settlement, not in a checklist two weeks before go-live. If every flow plugs into the same schema and matching engine, adding one becomes configuration work instead of a quarter-long accounting project.

Most teams build reconciliation backwards. They launch, let money flow for months, then write a script to match bank statements against database tables. That works until a second rail, currency or safeguarding bank arrives.

## The daily mechanics that break naive code

Four edge cases break naive implementations.

**Cut-offs.** Funds still held at the end of the business day after receipt must sit in a safeguarded account, or be covered by insurance or a guarantee. Sweep jobs need cut-off awareness across time zones and bank holidays, with alerts when a sweep fails before close.

**Mixed funds.** When one payment covers regulated services and unregulated activity, you must safeguard the part linked to payment services, or estimate it from history where the split isn't known. A spreadsheet will not survive an audit, so the split logic belongs in versioned code.

**Net settlement.** Card schemes and processors deduct fees, refunds and chargebacks before they settle cash. If a processor settles net, treasury must top up the safeguarding account from operating funds so customer claims are never short.

**Own money.** Once fees are earned, sweep your own funds out of safeguarded accounts promptly. Leaving your own revenue commingled is a classic audit finding.

## Multi-bank routing without losing control of liquidity

A second or third bank adds routing rules, rebalancing sweeps and statement formats on different schedules. Keep the routing deterministic. Define target bands per bank rather than rebalancing every euro every hour. Normalise every bank's statement into one internal format before it reaches reconciliation, so a third bank means writing one new parser.

If you hold a central-bank settlement account as a direct participant, monitor its limits and sweep excess out well before end-of-day cut-off. The caps and penalties are in the note.

## Daily breaks go to someone who can fix them

Our daily breaks land with the operational team. When the safeguarded balance doesn't match customer liabilities, that is not a finance chore for month-end. It goes into an owned queue with a resolution target.

Almost every real break points to something broken in the product or a partner integration: a fee schedule changed silently, a webhook fired twice, a refund posted without a settlement leg, a payout routed through an unexpected intermediary. Fixing the root cause on a Tuesday morning stops a small leak from compounding for a month.

## The paperwork around the code

Every safeguarding account needs a clean designation or acknowledgement letter confirming the bank has no right of set-off over customer funds. Get those signed before customer money lands, review them periodically, and back them with documented due diligence.

Customers need disclosures before they sign up and before any material change, and the supervisor needs notice in advance. Wire both into your partner-onboarding and change-management runbooks, so nobody switches a safeguarding bank on a Friday afternoon without those steps.

Once the ledger is extensible, the breaks are owned and the feeds are normalised, new products ship faster and surprises stay small. [Part 4](/posts/safeguarding-audit-readiness-daily-habit/) covers how I would prove all of it to an auditor.

## Notes on the rules

- PSD3 and the Payment Services Regulation were signed on 16 December 2026 and were not yet in the Official Journal on 29 December 2026, per EUR-Lex. I could not confirm publication as of 31 December 2026.
- E-money safeguarding moves to the end of the next business day after receipt, from five business days after issuance.
- Customers must be told upfront how funds are safeguarded, which country's insolvency law applies and where to claim. The supervisor must be notified in advance of material changes.
- Non-commingled customer funds in settlement accounts at designated payment systems count as safeguarded (signed text, PE-CONS 72/26, Article 9(2)).
- ECB overnight balances in a settlement account are capped at twice peak daily outgoing transfers, with daily penalties on any excess of 0.03 percent of the excess plus €1,000 a day.
- UK: daily reconciliation of internal and external records is required under the new safeguarding rules that took effect in May 2026.
