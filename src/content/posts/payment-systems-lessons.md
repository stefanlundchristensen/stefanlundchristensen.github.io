---
title: "What I Wish Someone Had Told Me Before Building in Payments"
date: 2025-12-10
draft: true
tags: ["payments", "infrastructure", "fintech"]
categories: ["FinTech", "Payments"]
description: "Payment systems look simple until you hit production. Most of the expensive lessons sit in the gap between what you asked a partner and what you needed to know."
linkedinPost: |
  Payment systems look deceptively simple. Integrate an API, money moves, done.

  Then you hit production. I've watched teams spend weeks, not days, debugging why a ledger wouldn't balance, only to discover a partner was holding funds in an intermediate account nobody had mapped. Three weeks of debugging usually means three days of diagramming were skipped.

  A few other lessons that cost real time to learn. Talk to the partner's engineers, not their account managers. Account managers are incentivised to make things sound simple. Engineers will tell you what actually breaks in production.

  Build for the partner you'll need next, not the one you have. Partners change terms, get acquired, sunset products. Tight coupling turns that into a crisis.

  And know enough about the domain to ask the right questions. A single wrong parameter in a chip card profile can break your product in market. The partner will answer what you ask. They won't fill in what you didn't know to ask.
twitterPost: |
  Payment systems look simple until you hit production.

  Lessons that cost real time to learn: diagram every fund movement before you build, talk to partner engineers (not account managers), and know enough about the domain to ask the questions you don't yet know to ask.
---

I've seen teams spend weeks debugging why a ledger wouldn't balance while finance was trying to close the month. The root cause was a payment partner holding funds in an intermediate account that nobody had mapped upfront.

Most of the expensive lessons in payments sit in the gap between what you asked a partner and what you needed to know.

## See How Money Moves Before You Build

<!-- DIAGRAM: drop the Excalidraw SVG export at public/diagrams/payment-flow.svg, then uncomment the line below.
![Payment flow showing customer account, intermediate holding accounts, settlement, and merchant account, with refunds, partial settlements, and chargebacks branching off the happy path](/diagrams/payment-flow.svg)
-->

The map those teams needed shows which accounts funds move between and when, and how balances change at each step. It goes past the happy path to chargebacks, refunds, partial settlements and currency conversions. Every fund movement creates debits and credits across accounts. When the map leaves out a state change such as a hold or a fee, the ledger won't balance and reconciliation becomes manual detective work. Weeks of debugging like theirs can usually be prevented by three days of diagramming before anything is implemented.

## Know Your Partners, Not Their Account Managers

A team I know spent months evaluating partnerships where the account manager kept saying "yes, we can do that." When engineers finally talked directly to engineers, half the core requirements turned out to need custom development, and that was quarters of work. The account manager believed it was simple. They didn't understand the technical complexity they were promising away.

A partner's "yes" also has to be tested against the actual endpoints, at the hours you need it — I've written about [what we found when we tested after signing](/posts/european-payment-rails/).

## The Questions You Don't Know to Ask

Sometimes the gap is a parameter you didn't know to specify. Chip card profiles are one example: a single wrong parameter setting can break your product in market. If you don't know enough about EMV chip specifications to ask about specific profile configurations, you'll get a "yes, it works" that's technically accurate but doesn't protect you from the edge case that matters. The partner answered what you asked.

That is what happens when you walk into a conversation with a partner without enough domain knowledge. You ask at a high level and the partner answers at the same level, so everything sounds workable until you find the gap in production. Of the lessons here, this is the one that took me longest to learn.
