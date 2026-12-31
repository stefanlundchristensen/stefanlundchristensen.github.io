---
title: "Solve Business Problems with Technology, Not Technical Problems Near the Business"
date: 2026-07-11
draft: true
tags: ["leadership", "platform", "finance", "roadmaps", "unit-economics", "strategy"]
categories: ["Leadership", "FinTech"]
description: "The same platform work gets deferred as a migration and funded as a margin line. Two projects, each described both ways."
---

A finance partner I worked with for years put words to something I'd been doing half-consciously: solving business problems with technology, rather than technical problems that happen to be near the business. The distinction sounds like wordplay until you look at two platform roadmaps side by side and realise they're built from opposite directions.

The first roadmap starts from the architecture. It lists migrations and refactors, each justified by engineering pain: this system is old, that service is hard to change. All of it is true, and all of it is invisible to the people deciding whether the platform deserves its headcount. When the budget conversation comes, this roadmap defends itself with adjectives.

The second roadmap starts from the P&L. Somewhere in the company's financials there is a margin line that a piece of infrastructure quietly determines, or a cost line that scales with volume when it shouldn't. This roadmap is a list of those lines, each attached to the technical work that moves it. When the budget conversation comes, it defends itself with arithmetic.

## The same work, facing a different direction

My first project as an operator is the cleanest example I have. We migrated 20,000 customers to a new payment processor. Described technically, it was a migration: risky and unglamorous, a year of careful work that customers should never notice. Described from the P&L, it was 20 percentage points of margin on the transactions that followed. It was the same project, but one description gets deferred every quarter in favour of features and the other gets asked "can you go faster?"

The card scheme renegotiation that came years later ran the same pattern at larger scale. The technical work underneath it, rebuilding our cost analytics until we understood every fee code, would never have survived prioritisation as "improve billing observability." Pitched as the way to cut our scheme bill, it had executive sponsorship before the first line of analysis was written. The renegotiation it fed took more than half out of our yearly scheme costs.

I suspect most platform organisations have wins like these sitting unexamined, because the people who can read the P&L and the people who can read the architecture are different people who rarely meet outside budget time.

## What this asks of a platform leader

The practical step is to treat your finance partner as a design partner, not a control function. Invite them into prioritisation before the roadmap is set, when their questions about ROI and trade-offs can still change the answer. Ask them two things: which cost lines worry them, and which margin assumptions feel fragile.

The first time I did this properly, the conversation produced [TODO: concrete example], a roadmap item no engineer would have generated and no finance person could have specified, and it turned out to outweigh half of what we'd planned.

Some engineers object that this reduces engineering to servicing the spreadsheet. The refactor you could never justify on its own merits does wait for a margin project to carry it, and then ships inside it. But the platform work framed in business terms is the work that gets funded and then left alone to be done properly. Speaking the language of the P&L is how you buy the freedom to do the engineering well.

I spent five years at McKinsey learning to read businesses and the years since learning to build the systems underneath them, and for a long time I treated those as two separate educations. The most useful thing I've done as a leader is refuse to keep them separate.
