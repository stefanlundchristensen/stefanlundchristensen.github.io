---
title: "Three Lanes: What to Build, Spec Built, Build"
date: 2026-05-27
draft: true
tags: ["ai-native-product-development", "ai", "product-development", "operating-model", "engineering-management"]
categories: ["Leadership"]
description: "A three-lane operating model for one small AI-native team: what to build, spec built, build. The diagnostic behind it is what carries over."
---

No operating model just works, and nobody selling you a methodology will say so. Every pod-based reorg deck claims the structure is the answer. The deck never says "this depends entirely on your team's people and talent and the work in front of them," but it does, and it always has.

The way to find out what your AI-native lifecycle should look like is a diagnostic: take one feature, walk it through your current process end to end, ask at each step what would change if AI could be there, and find the bottlenecks. For one small team I worked with, it produced a three-lane operating model of what to build, spec built (turning a captured idea into a plan for the interaction and the design, not the code), and build. Each lane has a lead, and each is independent enough that a team can stand them up one at a time. The model fits a three-to-five-person team well and almost certainly doesn't fit yours exactly; adapting the shape to your team is the work.

## Lane One: What to Build

What to build is everything upstream of any specific feature. The job is connecting the team to the signal it already generates and turning that signal into a structured view of what to build next. On the team this came from, requests lived in several tools and in people's heads, and a person triaged them by hand.

Three input streams are worth setting up: ideas from anyone with a half-formed thought, conversations with customers across sales and support, and competitor research on what others in the space are shipping or not. Each feeds into the same project or view in the team's tracker, as items linked to the source so the team can go back to the original later.

The structure should make two things obvious at a glance: what's being asked for most often, and who asked for it. The first tells the team what's worth building, the second who to come back to when the spec lands or when something ships.

AI does the unglamorous part of this lane. It turns raw notes, transcripts, and threads into something readable and tagged, and clusters similar requests so the team can see what's a real pattern. A weekly summary shows what's most-requested and where the gaps in coverage are.

What the agent doesn't do is decide what to build. It sorts and summarizes; a person picks, because letting the agent pick is how you end up building what's loudest, not what matters.

## Lane Two: Spec Built

Spec built picks up an item from the first lane and turns it into a tangible plan for the interaction and the design intent, and stops short of the code. The point is to make what's being built concrete enough that whoever picks up the build can take it the rest of the way without having to re-derive intent. On that team, specs were written ad hoc, and the design lived in one founder's head.

Three things make this lane work.

A standard prompt or skill takes every spec through the same questions: who it's for, what the interaction looks like, what success feels like, what edge cases matter. Same questions every time means the output is comparable across specs, and the team gets faster at writing them. Iterate the prompt across the first three specs the team writes.

The person owning this lane should be able to run the resulting design and see it — a clickable mock or a generated screen — before any production code is written. That takes a local development environment good enough to run it. Catching bad design at the visual level is much cheaper than catching it after the implementation.

The spec needs to land as a project in the team's tracker, in a template the team has defined, ready to be picked up; the conversation that produced it is not the output. Run the lane end-to-end on one real backlog item before scaling.

The owner of this lane is whoever has the strongest combination of product sense and design taste on the team. On a small team, that might be a founder, a lead PM, a designer who can prototype, or a product engineer who's spent enough time with users to think in interactions.

## Lane Three: Build

Build picks up the project from the second lane and ships it. On that team, each developer used an agent on their own, and the pull request flow was manual.

The flow starts with a joint review of the spec: the engineer and the spec author read the project together, and the engineer pushes back on anything ambiguous before any agent touches code. This is the cheapest place to catch a fuzzy spec.

The engineer then kicks off the implementation directly from the project in the tracker, not from a separate Claude window. An agent breaks the project into discrete issues sized to be picked up independently, and the engineer signs off on that plan before any execution starts. Separate agents in different worktrees and different sessions then work the issues in parallel. Setting this up means increasing test coverage so tests can carry weight as a merge gate, and putting branch protection on main, with review required and no direct pushes.

The engineer conducts rather than types. The real job, the one that determines whether this lane works at all, is keeping agents unblocked, reviewing PRs as they land, and continuously improving the environment so the next round runs smoother: the CLAUDE.md file, the team skills, the test coverage, the MCP setup.

## What Crosses the Boundary

What ties the three lanes together is that an artifact crosses each boundary, never a meeting, so each lane runs at its own cadence. This is the part I see teams get wrong across the industry: they set up the lanes correctly, then bridge them with a weekly handoff meeting or a Slack channel where the lanes ping each other constantly.

The first handover, from "what to build" to "spec built," is a structured backlog. Its author and the spec's author don't need to meet; the backlog carries the intent.

Going from "spec built" to "build" is the second handover, and the artifact is a project in the tracker. It contains the spec, the success criteria, and any reference designs, and the engineer picks it up and runs. The agent instruction file stays in the repository, where the lead developer writes it.

There's a third handover that teams often miss. When something ships, the loop has to close back to the input source: the customer ticket that started it, the competitor-research log entry that asked for it. Closing the loop is what keeps the first lane honest about what's worth building.

When the artifact is good, the lanes work without much coordination; when it is thin, you have to add meetings, and meetings turn the operating model back into the old shape.

## Lanes on a Small Team

A small team doesn't have a dedicated PM, designer, implementation lead, quality engineer and customer-research lead. The lanes still work, because they describe work, not job titles. On the team this came from, two founders led what to build, one of them also led spec built, and the lead developer led build.

## Where This Breaks

The first way this breaks is tooling that resists the model: a tracker that doesn't handle project-level work or link to the repo, design tools that can't produce clickable prototypes, customer feedback that doesn't flow into the tracker. Each of these creates friction at exactly the boundaries the model depends on. Most of it is addressable, and the customer-feedback flow is worth setting up as one of the first things the team does. On the team this came from, the blocker was the local development setup, not the AI or the spec process: the loop worked once each machine could run the build and render a frontend change. Setup left as homework didn't get done, so do it together.

The second is the conductor shift, and it is where I see teams across the industry stumble most. The engineer's instinct, especially the experienced engineer's instinct, is to reach for the keyboard and write the code. The teams I see work well in the build lane have engineers who've accepted that the work has changed, and who get more out of an hour spent on the environment than an hour spent in the editor. If the senior engineer on the team won't make that shift, the build lane backs up, and the spec lane gets blamed for it. Make sure the engineer is bought into the conductor role before standing the model up, and document the role in the team's playbook so the next engineer to join understands it. Many reports find people struggle to capture the value from AI, and I think this shift is part of why: Faros AI's [2025 report](https://www.faros.ai/blog/ai-productivity-paradox-report-2025) finds that widespread individual adoption isn't translating into significant business outcomes.

The third is trying to stand all three lanes up at once. The team doesn't have enough hours, and partially-set-up lanes are worse than no lanes at all. The order that works is one lane at a time, finishing each before moving to the next, starting with what to build because it's the foundation everything else sits on.

## What Carries Over

The lanes fit the team they came from. They might fit you with two lanes instead of three, or four, or with the boundaries drawn somewhere different. DORA's [2025 State of AI-assisted Software Development report](https://dora.dev/research/2025/dora-report/) sorts teams into seven profiles, "harmonious high-achievers" and "legacy bottleneck" among them. Most prescriptive operating models address only a couple of those profiles well. What carries across teams is the diagnostic rather than the model.

I understand why teams reach for the shelf instead. A model tells you what to do by Monday. The diagnostic tells you to spend a week watching your own team work before you're allowed an opinion, and there is no deck at the end of it.
