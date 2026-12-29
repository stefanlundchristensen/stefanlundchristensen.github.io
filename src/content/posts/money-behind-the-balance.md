---
title: "The Money Behind the Balance in the App"
date: 2026-12-29T12:03:00Z
draft: true
tags: ["payments", "safeguarding", "psd3", "regulation", "fintech"]
categories: ["FinTech", "Payments"]
description: "Most FinTech teams treat safeguarding as something legal owns and finance signs off on. The UK's new rules and PSD3 make that habit expensive, and it was never a good habit to begin with."
---

A customer opens your app and sees a balance. They assume the money sits in a vault with their name on it. It doesn't. Unless you hold a banking license, that balance is a claim against your company, backed by cash in a separate account at a commercial bank you don't control.

Those funds are not covered by deposit guarantee schemes if you fail. That isn't a theoretical risk. UK payment firms that became insolvent between Q1 2018 and Q2 2023 had average shortfalls of 65 percent of their customers' funds.

Most product and engineering teams still hear "safeguarding" and tune out. It sounds like a quarterly compliance filing. That's the wrong mental model. Safeguarding is an operational tool, and under PSD3, treating it as someone else's job will slow down your product and put your roadmap at risk.

## Safeguarding is how you spot broken money flows

When safeguarding works, you compare two numbers every day: what you owe customers, and what sits in the safeguarded accounts. When they don't match, something in your money flows is broken.

An unexpected fee got deducted. A settlement file arrived net instead of gross. A refund credited a customer before the cash came back from the scheme. A funding leg missed a cut-off and sat overnight in the wrong account.

Without daily reconciliation, those leaks hide in pooled accounts until month-end close or a customer complaint. With it, you see the gap the next morning. Safeguarding is how you prove your money flows match what you think your product does.

## Build for extensibility or ship slowly

Now look at what happens when teams bolt safeguarding on at the end. Product specs a new payment flow in two weeks. Engineering builds the integration in a month. Then launch stalls for a quarter because nobody designed reconciliation for extensibility on flow one.

Every rail settles on its own schedule, deducts fees differently, and reverses transactions with its own timing. If your safeguarding setup is brittle scripts and spreadsheets built around your first product, every new flow turns into a custom accounting project. Getting reconciliation right is almost always the part that takes longest.

Cut corners to ship anyway, and the bill arrives during an audit. PSD3 doesn't create one EU-wide safeguarding audit, though national rules, annual statutory audits with separate accounting, five-year record-keeping, and a winding-up plan still apply. When safeguarding findings land, everything else stops and safeguarding becomes priority zero overnight. In serious cases, supervisors can restrict or limit your business until your controls hold. You don't negotiate a regulator's timeline.

## The UK already showed where this goes

European teams don't need to guess what tougher safeguarding looks like in practice. The UK Financial Conduct Authority already wrote it into its handbook.

The UK's new safeguarding rules took effect in May 2026. UK payment and e-money firms must now run daily checks on safeguarded balances, file monthly returns, maintain an always-retrievable resolution pack so an insolvency practitioner can return funds quickly, and pass annual audits by qualified auditors once safeguarded funds exceed £100,000.

Regulators already expect daily reconciliation, audit-ready records, and a clean failure plan as baseline infrastructure. Waiting for the EBA's technical standards before fixing your ledger wastes time you do not have.

That UK model also exposes a tension I will return to in [Part 4](/posts/safeguarding-audit-readiness-daily-habit/). Those rules borrow from older custody standards built for slower-moving investment firms with manual sign-offs, while modern payment firms automate their money flows. That shifts audits onto IT controls that were rarely built to verify complex payment systems.

## What PSD3 changes in practice

PSD3 and its companion European payment rules were signed in December 2026 and are waiting for final publication, so PSD2 still applies for now. Once published, the EBA gets 12 months to write the technical standards, Member States have 21 months to bring the rules into force, and existing firms get up to 27 months to transition.

The new rules tighten four things that hit product and engineering directly. First, they merge payment institutions and e-money issuers into one regime, cutting e-money safeguarding from five business days after issuance to the end of the next business day after receipt. Second, they explicitly allow combining segregated accounts with insurance or a guarantee, and require safeguarded balances to match customer liabilities even under net settlement. Third, you must tell customers upfront how funds are safeguarded, which country's insolvency law applies, and where to claim, and notify your supervisor before material changes.

Fourth, and hardest architecturally, firms must avoid concentration risk where appropriate and endeavour not to keep all safeguarded funds at one commercial bank. A second safeguarding bank means routing rules, split liquidity, multiple bank file formats, and daily reconciliation across different cut-offs. If your ledger was brittle on one bank, a second bank will break it.

There is also a real tension hiding behind the concentration-risk rule. Regulators want you to spread funds across banks so you are not exposed to one institution. After the Silicon Valley Bank run, the harder worry for most operators was the opposite: how safe the bank itself is if things go sideways. You want customer funds sitting at the strongest possible Tier-1 bank, even when that bank is clunkier for day-to-day money flows and payment transfers. Spreading balances across weaker banks just to tick a diversification box creates a different kind of risk. Finding the balance between counterparty safety and operational usability is a real product and treasury call.

## The central-bank door is mostly shut

PSD3 allows central-bank safeguarding accounts if a central bank chooses to offer them. In the euro area, the ECB's rules on central-bank accounts bar Eurosystem central banks from offering dedicated safeguarding accounts to non-bank payment firms.

One narrow exception exists. Customer funds sitting in a settlement account at a designated payment system, including a central-bank system, still count as safeguarded. But the ECB caps overnight balances there at twice peak daily outgoing transfers and charges daily penalties on any excess. A settlement account is for clearing payments, not storing customer balances.

So commercial banks remain the main home for safeguarded funds in the euro area. The new European payment rules do add one helpful protection: commercial banks must give written reasons within one month of refusing an account and four months' notice before closing one. Useful protection, though a right to an explanation still won't onboard a second bank before your next launch.

## Where this leaves your roadmap

None of this is glamorous work. Against a commercial feature, a clean ledger or a second bank feed looks like plumbing.

That's the trap. Safeguarding touches your ledger, your banking partners, your shipping speed, and your right to run your own roadmap. In Parts 2, 3, and 4, I'll cover [how to plan before the EBA standards land](/posts/planning-multi-bank-safeguarding/), [how to build extensible multi-bank safeguarding without stalling product](/posts/engineering-safeguarding-for-new-payment-flows/), and [how to get ready for the audit before it arrives](/posts/safeguarding-audit-readiness-daily-habit/).

Build it so you can see your own money clearly. Everything else in payments sits on top of that.
