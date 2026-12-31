---
title: "A Regulatory Deadline Is a Terrible Thing to Waste"
date: 2026-07-11
draft: true
tags: ["compliance", "cass-15", "safeguarding", "ai", "regulation", "fintech"]
categories: ["FinTech"]
description: "The UK's new safeguarding rules gave us a hard deadline. We used it to rebuild the reconciliation tooling that kept losing the backlog fight, with AI doing the preparation and people the decisions."
---

I hold formal accountability to the UK regulator for our e-money licence, so the deadline for its new safeguarding rules had my name on it. The reconciliation rebuild had been on the backlog for [TODO: how long], losing prioritisation fights to revenue work quarter after quarter.

The longer we looked at the new rules, the more they read like a platform roadmap someone else had funded. They demand daily reconciliation and faster evidence of where customer funds sit, and we now had a mandate to build both.

## The cheap route

We had lived a version of this before with [TODO: earlier compliance programme, e.g. PSD2]. The cheapest way to hit a regulatory deadline is to layer process on top of what you have: more checklists and another spreadsheet reconciled by another analyst at month-end. It works, in the sense that you pass the audit. It also compounds. Every future requirement lands on a taller pile of manual process.

We'd learned the expensive way that manual work grows with every payment and a platform barely does. So we made a different call: treat the new rules as the reason to rebuild safeguarding tooling properly, and use AI where it earns its place.

## Where AI fits

We drew the line early: AI does preparation and humans make decisions. Every number that matters is computed deterministically. Accountability cannot be delegated to a model, and a safeguarding calculation that nobody can explain is worse than a slow one.

In practice that meant three kinds of work went to models. Document extraction: pulling terms out of bank agreements and mapping them against safeguarding requirements — work that used to consume days of a lawyer's time per document. Reconciliation triage: when the daily reconciliation throws breaks, a model does a first-pass classification of each one and assembles the evidence a human needs to resolve it. And drafting: the first version of the audit narrative, assembled from the records, then reviewed and owned by a person whose name goes on it.

There's no agent autonomously moving customer money, and there never will be if I have anything to say about it. But with triage alone, analysts stopped hunting for evidence and spent their time on the judgment calls the rules require of them.

## What the deadline bought us

Putting revenue work first had been the right call every quarter and the wrong call cumulatively. The regulatory deadline ended the argument. The work had a date and an executive owner, and finance could price the cost of failure. In [The Unglamorous Core of Payments](/posts/unglamorous-core-of-payments/) I listed a compliance deadline among the reasons this kind of plumbing gets pushed; this time it was the reason the plumbing got built.

We passed [TODO: audit/implementation milestone] with the new tooling in place. What I'm proudest of is that the daily reconciliation now runs in a way the team trusts.

## Notes on the rules

- The UK's new safeguarding rules for payments and e-money firms are set out in the FCA's [policy statement PS25/12](https://www.fca.org.uk/publications/policy-statements/ps25-12-changes-safeguarding-regime-payments-and-e-money-firms) and include a new chapter of its Client Assets sourcebook, CASS 15. They took effect on 7 May 2026.
- They add to the safeguarding requirements in the Payment Services Regulations 2017 and the Electronic Money Regulations 2011, which still apply.
- Internal and external safeguarding reconciliations are required at least once each reconciliation day, which leaves out weekends, public holidays and days when the relevant foreign markets are closed.
