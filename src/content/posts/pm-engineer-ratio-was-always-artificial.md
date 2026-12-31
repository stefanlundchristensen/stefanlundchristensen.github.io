---
title: "The PM-to-Engineer Ratio Was Always Artificial"
date: 2026-05-13
draft: true
tags: ["ai-native-product-development", "ai", "product-management", "organizational-design", "leadership"]
categories: ["Leadership"]
description: "The 1:5 PM-to-engineer ratio was a coordination tax, not a physics constant. AI made that tax optional, and the better move is to stop separating the roles."
---

The 1:5 PM-to-engineer ratio wasn't a physics constant. It was a coordination tax, and AI just made that tax optional.

I've sat in the meeting where someone asks for the new number. It's a reasonable question. The usual answer is about productivity: engineers ship more, so each PM can support more engineers, so the ratio widens. 1:5 becomes 1:15, maybe 1:50. That answer misses what's changing.

## Where the Ratio Came From

The 1:5 ratio came from a world where engineers were the bottleneck. You needed enough of them to keep the build moving, and PMs existed to keep the engineers aimed and unblocked at scale. The PM was a coordination layer: tickets, priorities, dependencies, status, decisions about what to build next. The work that wasn't typing code, but was needed for the typing of code to produce something coherent.

One person doing the coordination work could keep five to ten typers aligned; with more, the engineers were under-supported and started doing coordination themselves, badly. That math made sense as long as engineers were the constraint and coordination was the support function.

## What Changed

AI didn't only make engineers faster at typing; it also absorbed a lot of the coordination work the PM existed to handle, which is less commented on.

The agent reads the customer ticket and drafts the spec. It breaks the spec into discrete issues sized to be picked up independently, writes the first-pass implementation, updates the status, and flags what's blocked. The PM still owns the call, but a lot of the connective work that used to fill the PM's day is being done by tooling that didn't exist three years ago.

When you take coordination work out of the PM role, a ratio built on how much one PM had to cover no longer holds.

## The Counter-Reading

Andrew Ng has argued the ratio moves the other way: as coding gets cheaper, [deciding what to build becomes the bottleneck](https://www.deeplearning.ai/the-batch/how-to-get-through-the-product-management-bottleneck), and teams [need more product management](https://www.deeplearning.ai/the-batch/ai-product-managers-will-be-in-demand). A fast-growing team reportedly added PMs because its engineering throughput multiplied and the PM layer became the new bottleneck. That's an honest description of what happens at the team level when you push on one constraint and a different one takes its place.

If engineers ship three times more code, the PM work that scales with shipped code scales too: the customer alignment and the release management. Faros AI's [AI Productivity Paradox report](https://www.faros.ai/blog/ai-productivity-paradox-report-2025) found developers on teams with high AI adoption merging 98% more pull requests while review time rose 91%, and DORA's [ROI of AI-assisted software development report](https://services.google.com/fh/files/misc/dora-roi-of-ai-assisted-software-development-2026.pdf) ties higher AI adoption to more delivery throughput and more delivery instability. That kind of throughput change puts pressure on every downstream role at once, and a single PM can keep up only so far before something gives.

The ratio now depends on the team in a way it didn't before, and neither "the ratio widens" nor "the ratio narrows" survives contact with a second team. In some teams fewer PMs per engineer makes sense, in others more. The 1:5 number was always doing two jobs at once: it priced a real cost, and it was a default everyone could plan around. The constraint has moved from engineering hours to judgment, and judgment doesn't come in a fixed ratio, so the default isn't coming back.

## What Doesn't Scale

When someone says "one PM can cover fifty engineers," a careful reading is: one PM can cover fifty engineers' worth of throughput, but not fifty engineers' worth of judgment. Those are different units, and conflating them is how teams over-stretch their PM coverage and find out three quarters later that the work shipped quickly but pointed in the wrong direction.

Taste doesn't scale. Judging whether a feature is the right feature, or a tradeoff the right tradeoff, is a function of context and exposure that doesn't 10x because the model gets better. A PM with deep customer context calls things one way and a PM with shallow context another, and no amount of agent assistance changes that. The same ceiling applies to customer-research depth: you can run more interviews per quarter, but the connections to prior conversations and the ability to spot a real signal in a noisy session are still bound by how much of the customer's world a single person can hold in their head. Tooling helps a little with both, but it doesn't multiply either by ten.

## Stop Separating the Roles

Any ratio assumes the two roles are separate, and the better question is whether that separation is still doing useful work.

The case for separating PM and engineer was always about specialization under coordination cost. The PM thought about what and the engineer thought about how, and coordination between the two was expensive enough that you needed two distinct people, with different titles and different career paths, to make the system run.

When AI makes coordination cheap and lifts the abstraction one level, from tickets and tasks to projects and outcomes, that case gets weaker. The same person can hold both ends. Not everyone becomes a generalist, but a small group with overlapping skills can own a product end to end without a coordination layer between two roles.

PM stays as a role, but a separate PM on a small product team becomes harder to defend. The team has a person, or a small group of people, who own the product, from specifying it to shipping it. Some of them lean more toward customer judgment, some toward technical taste, and the labels matter less than the ownership.

The people I see succeeding in AI-native teams have craft plus an adjacent dimension. The senior PM has technical taste deep enough to push back on an implementation choice. The senior engineer has product judgment deep enough to push back on a brief that's pointing at the wrong outcome. Each one is excellent at one thing and competent at the other, and they know which is which. The deep specialist with no adjacent skill, who used to be a clear hire because depth in one craft was enough, is now a less obvious one. And if you assess senior PMs only on PM craft and senior engineers only on engineering craft, you'll miss the people working across both.

## Moving the Ratio Without Breaking the Team

The mistake is moving the ratio first. You change PM headcount, the new shape exposes how much coordination work the old PMs were doing, and the engineering teams feel adrift. Three months later you're hiring back PMs, but with worse morale and more confused org design.

The order that works is the reverse: tooling first, then the re-org, and headcount last. Extend what each existing PM can cover by giving them the tooling and the agent stack to do the coordination work that used to fill their day. See what they can hold when the coordination tax is paid by the tools, not by their hours. Then, if the work allows, re-org around the new shape — engineers closer to customers, the spec co-owned rather than handed off. The ratio sorts itself when the role boundaries soften, and you get somewhere the headcount move alone can't reach.

## Beyond the Ratio

Replacing 1:5 with another number, even the right one, keeps you inside the same frame. The teams pulling ahead have a small group that owns a product, with overlapping roles by design, and no ratio in the leadership-meeting sense at all. So when someone asks for the new number, I no longer have an answer, which is an uncomfortable thing to say out loud in a planning cycle that needs a headcount figure by Friday.
