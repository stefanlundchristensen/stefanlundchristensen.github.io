---
title: "The Money Behind the Balance in the App"
date: 2026-12-29T12:03:00Z
draft: true
series: "psd3-safeguarding"
part: 1
tags: ["payments", "safeguarding", "psd3", "regulation", "fintech"]
categories: ["FinTech", "Payments"]
description: "I assumed Finance handled safeguarding until my name went on it with the UK regulator. Daily reconciliation is how you spot broken money flows, and PSD3 puts more of that work on product and engineering."
---

When my name went on safeguarding with the UK regulator, I asked to see the policies, the procedures, the risk and controls, and the daily reconciliation. Before that, I assumed Finance handled safeguarding. That assumption was the first thing I had to drop.

Here is what my name was on. The balance a customer sees in the app is a claim against the company behind it, not money in a vault with their name on it. Unless that company holds a banking licence, the claim is usually backed by cash in a separate account at a commercial bank it doesn't control. Deposit guarantee schemes do not cover those funds if the company fails. By the UK regulator's own count, payment firms that failed between 2018 and mid-2023 were short, on average, 65 percent of their customers' funds.

## Safeguarding is how you spot broken money flows

When safeguarding works, you compare two numbers every day: what you owe customers, and what sits in the safeguarded accounts. When they don't match, something in your money flows is broken.

The first real gap I dealt with was in our credit sweep. We were underfunded. The cause was a status that said "done" too early — a transaction marked as completed at authorisation rather than at clearing.

Other gaps open when a settlement file arrives net instead of gross, or when a refund credits a customer before the cash comes back from the scheme. Without daily reconciliation, those leaks hide in pooled accounts until month-end close or a customer complaint. With it, you see the gap the next morning.

Leave reconciliation out of the design and product pays twice. A new payment flow can be specified in two weeks and built in a month, then launch stalls for a quarter. And when audit findings land, everything else stops and safeguarding becomes priority zero overnight.

## What PSD3 changes for product

Four changes in PSD3, the EU's new payment rules, land on product. Payment institutions and e-money issuers come under one regime, and the deadline for safeguarding e-money gets shorter. Safeguarded balances must match customer liabilities even under net settlement, and customers must be told how their funds are protected before they sign up.

A fifth matters most to engineering. Firms must avoid concentration risk where appropriate, which for most will mean a second safeguarding bank: routing rules, split liquidity, another file format and daily reconciliation across different cut-offs.

This is the first of four parts. [Part 2](/posts/planning-multi-bank-safeguarding/) covers planning, [Part 3](/posts/engineering-safeguarding-for-new-payment-flows/) the build and [Part 4](/posts/safeguarding-audit-readiness-daily-habit/) the audit.

I dropped the idea that Finance handles safeguarding. Daily reconciliation is how I now check that our money flows match what the product does.

## Notes on the rules

- PSD3 and the Payment Services Regulation were signed on 16 December 2026; on 31 December 2026 EUR-Lex still showed signature as the latest step for both, so neither was yet in the Official Journal.
- Counted from entry into force, 20 days after publication: the EBA has 12 months to write the technical standards, the new rules apply after 21 months, and existing firms have up to 27 months to transition. PSD2 applies until the new rules do.
- For e-money paid for by card or another payment instrument, the outer limit moves from five business days after issuance to the end of the business day after receipt.
- Customers must be told upfront how their funds are safeguarded, which country's insolvency law applies and where to claim. The supervisor must be notified before material changes.
- UK: the new safeguarding rules took effect in May 2026. Firms run daily checks on safeguarded balances, file monthly returns, keep an always-retrievable resolution pack, and have an annual audit by a qualified auditor once safeguarded funds exceed £100,000.
- The 65 percent shortfall is the FCA's figure for firms that became insolvent between Q1 2018 and Q2 2023, from [CP24/20](https://www.fca.org.uk/publication/consultation/cp24-20.pdf) and [PS25/12](https://www.fca.org.uk/publication/policy/ps25-12.pdf).
