---
title: "The Money Behind the Balance in the App"
date: 2026-12-29T12:03:00Z
draft: true
series: "safeguarding"
part: 1
tags: ["payments", "safeguarding", "reconciliation", "ledger", "fintech"]
categories: ["FinTech", "Payments"]
description: "I assumed Finance handled safeguarding until my name went on it with the UK regulator. Daily reconciliation spots broken money flows, and the ledger decides whether it keeps working as the product grows."
---

When my name went on safeguarding with the UK regulator, I asked to see the policies, the procedures, the risk and controls, and the daily reconciliation. Before that, I assumed Finance handled safeguarding. That assumption was the first thing I had to drop.

Here is what my name was on. The balance a customer sees in the app is a claim against the company behind it, not money in a vault with their name on it. Unless that company holds a banking licence, the claim is usually backed by cash in a separate account at a commercial bank it doesn't control. Deposit protection does not cover the case where the company itself fails. By the UK regulator's own count, payment firms that failed between 2018 and mid-2023 were short, on average, 65 percent of their customers' funds.[^shortfall]

## Safeguarding is how you spot broken money flows

When safeguarding works, you compare two numbers every day: what you owe customers, and what sits in the safeguarded accounts. When they don't match, something in your money flows is broken. The UK rules that took effect in May 2026 require that comparison on every reconciliation day, which leaves out weekends and public holidays.[^recon]

The first real gap I dealt with was in our credit sweep, the move of money that keeps the safeguarded account covering the credit customers have outstanding. We were underfunded. The cause was a status that said "done" too early — a transaction marked as completed at authorisation rather than at clearing.

Other gaps open when a settlement file arrives net instead of gross, or when a refund credits a customer before the cash comes back from the scheme. Your own revenue is a gap too: leaving it commingled in a safeguarded account is a classic audit finding, from general practice and from what I have seen. Without daily reconciliation, those leaks hide in pooled accounts until month-end close or a customer complaint. With it, you see the gap the next morning.

Leave reconciliation out of the design and product pays twice. Picture a new payment flow that is specified in two weeks and built in a month, then stalls for a quarter at launch while the reconciliation it should have had gets built.

## A ledger for the flows you will have

I built the ledger for the flows we had, not the flows we were going to have. The mistake that hurt most was not setting up the intermediate accounts, so we could not track the money moving through them.

That shortcut holds until the first multi-leg payout or currency conversion. Without clearing, transit, suspense, fee, FX and settlement accounts, timing gaps have nowhere to sit, and reconciliation breaks as the product grows. Reconciling by one-off script costs you twice: each new flow stalls its release while reconciliation gets built, and every file-format change or missed cut-off means days of untangling balances by hand.

The fix I would now make is the one I argued for in [The Unglamorous Core of Payments](/posts/unglamorous-core-of-payments/): a ledger shaped around lifecycle events. Every flow emits the same events into one ledger: customer funds received, liability created, fees earned, funds in transit, funds settled at a safeguarding bank, and funds paid out. Each missing account is a place where one of those events lands, so a ledger built around them has the accounts from the first flow. The price is designing it before the first flow needs it.

Reconciliation belongs in the first technical spec for a new card programme or payout rail, not in a checklist two weeks before go-live. If every flow plugs into the same schema and matching engine, adding one becomes configuration work instead of a quarter-long accounting project. One question tests any architectural choice: when product launches a new rail, currency or card programme, how many days until it is wired into daily safeguarding and reconciliation? If the answer is months, you are planning a bottleneck.

## Daily breaks have an owner

Almost every real break points to something broken in the product or a partner integration: a fee schedule changed silently, a webhook fired twice, a refund posted without a settlement leg, a payout routed through an unexpected intermediary. Fixing the root cause on a Tuesday morning stops a small leak from compounding for a month.

Who owned safeguarding changed for us over time. I started out assuming Finance did. Day to day it sat with product and engineering, and our daily breaks landed with the operations team, which is part of ops and engineering. When the safeguarded balance didn't match customer liabilities, the break went into an owned queue with a resolution target, rather than sitting as a finance chore until month-end.

I dropped the idea that Finance handles safeguarding. Daily reconciliation is how I now check that our money flows match what the product does.

[^shortfall]: FCA, Policy Statement PS25/12, "Changes to the safeguarding regime for payments and e-money firms," 7 August 2025. Paragraph 2.3 gives the 65% average shortfall, and paragraph 2.6 says the compensation scheme does not cover a payments firm itself failing. [PS25/12](https://www.fca.org.uk/publication/policy/ps25-12.pdf)
[^recon]: FCA, Policy Statement PS25/12, 7 August 2025, paragraph 2.21: firms must "perform safeguarding reconciliations at least once each day, other than weekends, public holidays and days when relevant foreign markets are not open." The rules came into force on 7 May 2026. [PS25/12](https://www.fca.org.uk/publications/policy-statements/ps25-12-changes-safeguarding-regime-payments-and-e-money-firms)
