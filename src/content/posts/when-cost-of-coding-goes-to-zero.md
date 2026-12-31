---
title: "When the Cost of Coding Goes to Zero, Everything Else Has to Change"
date: 2026-05-06
draft: true
tags: ["ai-native-product-development", "ai", "product-development", "leadership", "engineering-management"]
categories: ["Leadership"]
description: "Most companies are getting productivity uplift from AI. I think the few pulling ahead rebuilt their process."
---

What I keep noticing is how much easier it is to buy a tool than to admit that a ticket or a code review has outlived its reason.

Most companies are getting something from AI in product development. I think the few pulling ahead are the ones who rebuilt their process, which is much harder, because it means taking apart how a company has done product development for the last twenty years.

## The Easy Mile

The first mile of AI adoption is mostly a tooling story. Engineers use Copilot or Cursor, and PMs draft specs in a chat tool. Productivity goes up. Developers surveyed for DX's [Q4 2025 impact report](https://getdx.com/blog/ai-assisted-engineering-q4-impact-report-2025/) say they save 3.6 hours a week on average. That is nearly double the figure from late 2024, but it was flat for the six months before the report while adoption kept climbing. One explanation DX offers is that developers still hit barriers at the team and system level.

What this version of AI adoption doesn't change is the shape of the process: who hands what to whom and where the checks sit. PMs still write tickets that engineers pick up, sprints still assume work is sized in days, code review is still the main quality gate, and specialists still hand their work to other specialists.

DORA's [ROI of AI-assisted software development report](https://services.google.com/fh/files/misc/dora-roi-of-ai-assisted-software-development-2026.pdf), citing Stanford's 2025 AI Index, says structural transformation "remains rare across most industries, leading to flat productivity gains for many". Faros AI's [2025 report](https://www.faros.ai/blog/ai-productivity-paradox-report-2025) puts numbers on it: developers on teams with high AI adoption merge 98% more pull requests while review time rises 91%, and at company level they find no measurable impact. They call it the AI productivity paradox, and what it describes is the easy mile.

## The Assumption Underneath

Underneath the rebuilding is one assumption: the cost of coding is going to zero. I don't mean literally zero, and the saving reported today is modest. The assumption is that the time and human attention it takes to turn an idea into running software keep falling.

Take that assumption seriously and you have to look at every artifact in your process and ask what it was designed for. The ticket, the sprint, the PM-to-engineer ratio, the code review and the design-to-engineering handoff were all designed for a world where coding was the expensive step.

## Human Judgment Moves Left and Up

When coding is cheap, the expensive judgment moves left and up.

Left means earlier in the process. That judgment used to sit at code review, when the work was almost done. Now it sits at the spec, before the work has started, and a weak spec costs everything built from it.

Up means higher in abstraction. The question used to be "is this implementation correct?" and becomes "is this the right thing to build, and is the brief good enough that the agent will produce something correct?" Your attention goes less to lines of code and more to what the work is for and what it must not break.

## What This Breaks

Artifacts built around where judgment used to sit stop fitting. Take two of the five: the ticket and the code review.

Tickets were the right unit when a day was about as much as one engineer could carry without coordinating. AI changes how much one engineer can carry, and the unit moves up: project specs and agent instruction files start replacing tickets as the document teams work from.

Code review used to be where quality lived, because that was where expensive mistakes got caught. The Faros numbers suggest it can't stay there, with nearly twice the pull requests arriving and review taking nearly twice as long. When agents are writing meaningful chunks of the code, the gate moves to the inputs: the spec, the standards, the tests that exist before work starts and the context the agent has access to.

## How to Find What to Change

The mistake I see most often is starting with the abstract: running an off-site or drafting a target operating model. The version that works is concrete. Pick one piece of work, a customer request or a feature you'd build anyway, and walk it through your current process end to end, from spec and estimate through design, build, review and QA to release.

At every step, ask the same question: if AI could be there, what would change? Look for work the process slows down that AI could now do faster, coordination that AI removes the need for, and artifacts that exist for reasons that no longer apply. You don't need a hypothesis about the answer or a design for a future process, because you're only looking for bottlenecks.

By the time you've walked one feature end to end, you'll have a list of specific things to change. That list is more useful than any framework, because it's grounded in real work with real people.

## Admitting an Artifact Is Done

Acting on that list means tolerating the discomfort of not knowing what the new shape is yet, while you walk through your own work to find it. And it means looking at the way tickets are written or the way code is reviewed, and being willing to say that some of it was designed for a world that's leaving.

The tool arrives on Monday. The admission costs an argument with everyone who built a career on the artifact, and most of the time that includes me.
