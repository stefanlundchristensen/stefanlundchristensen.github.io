---
title: "The Money Behind the Balance in the App"
date: 2026-12-29T12:03:00Z
draft: true
tags: ["payments", "safeguarding", "psd3", "regulation", "fintech"]
categories: ["FinTech", "Payments"]
description: "Most FinTech teams treat safeguarding as something legal owns and finance signs off on. The UK's new rules and PSD3 make that habit expensive, and it was never a good habit to begin with."
---

A customer opens your app and sees a balance. They assume the money sits in a vault with their name on it. It doesn't. Unless you hold a banking licence, that balance is a claim against your company, backed by cash in a separate account at a commercial bank you don't control.

Those funds are not covered by deposit guarantee schemes if you fail. UK payment firms that became insolvent between Q1 2018 and Q2 2023 had average shortfalls of 65 percent of their customers' funds.

When my name went on safeguarding with the UK regulator, I asked to see the policies, the procedures, the risk and controls, and the daily reconciliation. Before that, I assumed Finance handled safeguarding. That assumption was the first thing I had to drop.

The first real gap I dealt with was in our credit sweep. It was not working as expected, and we were underfunded. The cause was a transaction marked as completed at authorisation rather than at clearing.

## Safeguarding is how you spot broken money flows

When safeguarding works, you compare two numbers every day: what you owe customers, and what sits in the safeguarded accounts. When they don't match, something in your money flows is broken.

An unexpected fee gets deducted. A settlement file arrives net instead of gross. A refund credits a customer before the cash comes back from the scheme. A funding leg misses a cut-off and sits overnight in the wrong account. My own gap was a status that said "done" too early.

Without daily reconciliation, those leaks hide in pooled accounts until month-end close or a customer complaint. With it, you see the gap the next morning. That is how I now check that our money flows match what the product does.

## Build for the flows you will have

A new payment flow can be specified in two weeks and built in a month. Then launch stalls for a quarter, because nobody designed reconciliation for it. Every rail settles on its own schedule, deducts fees differently and reverses transactions on its own timing. Brittle scripts built around the first product turn each new flow into a custom accounting project.

Cut corners to ship, and the bill arrives during an audit. When findings land, everything else stops and safeguarding becomes priority zero overnight. A supervisor can restrict a business until its controls hold, and you do not get to pick the timeline.

I would not wait for the EBA's technical standards before fixing a ledger that is already breaking.

## What PSD3 changes for product

PSD3 and the Payment Services Regulation were signed in December 2026 and are waiting for publication, so PSD2 still applies for now. The changes that land on product are one regime for payment institutions and e-money issuers, a shorter deadline for e-money safeguarding, safeguarded balances that must match customer liabilities even under net settlement, and disclosure to customers before they sign up.

The concentration rule matters most to engineering. Firms must avoid concentration risk where appropriate, which in practice means a second safeguarding bank: routing rules, split liquidity, another file format and daily reconciliation across different cut-offs.

Safeguarding touches the ledger, the banking partners, how fast we ship and whose roadmap wins. In Part 2 I write about planning before the EBA standards land, Part 3 about building it so new flows don't stall, and Part 4 about getting ready for the audit before it arrives.

Build it so you can see your own money clearly. Everything else in payments sits on top of that.

## Notes on the rules

- PSD3 and the Payment Services Regulation were signed on 16 December 2026. On 29 December, EUR-Lex still showed signature as the latest step, so they were not yet in the Official Journal. I could not confirm publication as of 31 December 2026.
- Once published, the EBA has 12 months to write the technical standards, Member States have 21 months to bring the rules into force, and existing firms have up to 27 months to transition.
- E-money safeguarding moves from five business days after issuance to the end of the next business day after receipt.
- Customers must be told upfront how their funds are safeguarded, which country's insolvency law applies and where to claim. The supervisor must be notified before material changes.
- UK: the new safeguarding rules took effect in May 2026. Firms run daily checks on safeguarded balances, file monthly returns, keep an always-retrievable resolution pack, and pass annual audits by qualified auditors once safeguarded funds exceed £100,000.
