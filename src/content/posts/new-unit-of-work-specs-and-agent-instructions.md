---
title: "The New Unit of Work: Project Specs and Agent Instruction Files"
date: 2026-05-20
draft: true
tags: ["ai-native-product-development", "ai", "product-development", "engineering-management", "spec-driven-development"]
categories: ["Leadership"]
description: "Tickets were the right unit when a day was the right scope. With AI, the unit becomes the project spec and the agent instruction file."
---

A ticket might read: "Add validation to the email field on signup. Reject malformed addresses. Show inline error." It tells the engineer what to type. The author of that ticket has already made every decision that matters; the engineer is implementing.

AI changes how much one engineer can carry, and I think the unit of work moves up with it: from a ticket like that one to a project spec, and to the instruction file the agent reads.

## Why the Ticket Was the Unit

Tickets exist because coordination is expensive. When two people need to align on a piece of work, you need a contract between them — what's being done, who's doing it, when it's expected, what done looks like. The ticket is that contract.

A day's worth of work is roughly the right size for that contract, because a day is about as much as one engineer can carry before needing to coordinate with someone else. Smaller units mean too much overhead per unit; larger units mean coordination breaks down because too much state has to be passed forward.

That logic produced everything we recognize as the modern ticket: the acceptance criteria, the estimation, the labels, the dependencies and the board are all infrastructure for the contract. That infrastructure earns its keep when the contract is between two people, and most of it is overhead when the contract is between one person and their tools.

## The New Unit: The Project Spec

A project spec for the same area of work as the signup ticket might read: "Reduce signup friction for mobile users. In scope: how the form validates input and reports errors. Out of scope: which fields we ask for. Constraint: it ships within the current sprint. Prototype three approaches, including patterns that catch format errors at submit and patterns that catch them at field exit. Evaluate each on completion rate and on user recovery from a first error. Done: the approach that wins on both is live. If none wins on both, keep the current form and write down what the prototypes showed." Here the decisions haven't been made, and the brief sets them up.

The unit that matches AI-native development is roughly a project spec like that one: a specification of what one engineer with strong AI tooling can take from problem statement to shipped change as a coherent piece of work. It captures intent, constraints, and the criteria for "done" in language specific enough to be useful and abstract enough to leave room for the implementation to be discovered.

It is bigger than a ticket and different in kind from an epic. An epic groups stories for planning, while a project spec is closer to executable: a person and an agent can pick it up, prototype against it, decide on an approach, and ship.

A spec is a different document rather than a longer ticket: the ticket transcribes a decision someone already made, and the spec frames one the team is about to make. When the implementation is cheap, I think the framing of the decision is where the value sits.

## Agent Instruction Files

The project spec isn't the only new document. A second one sits between the spec and the running agent: the agent instruction file.

Specs describe outcomes and tickets describe tasks, and neither is quite what an agent needs to operate well on a given piece of work. What it needs is closer to a working manual: what conventions to follow, what "done" looks like, what tests have to pass, what the existing code expects in this part of the system.

If you've used Claude Code or a similar agent stack, you've already met the repo-level form of this file, [AGENTS.md](https://agents.md/) or CLAUDE.md. The version I mean is written for one piece of work and is paired with its spec.

Two things matter about this file. It's executable: the agent reads it and behaves differently because of what's in it, which isn't true of most documentation. And it's durable: the chat session is ephemeral, but the instruction file is versioned and outlives it. The agent gets better not only because the model gets better but because the files it reads accumulate knowledge of the team's standards and the system's quirks.

The spec has to be durable in the same way: it lives outside the chat, usually in the issue tracker, with the instruction file in the repo.

## Who Owns the Two Documents

Who owns the instruction file is an org-design question for the next year. It isn't a pure spec, the way a PM might own a spec, and it isn't a pure system prompt, the way an engineer might own a prompt. It encodes the patterns the agent should follow and the failure modes to avoid, which is engineering work, and it encodes what "done" means in business terms and what the user is trying to do, which is PM work. There isn't a clean side to give it to.

When either document ends up owned by only one side, the other side stops engaging with it. The instruction file becomes a system prompt that the engineer maintains and the PM never reads, or the spec becomes a brief the PM writes and the engineer ignores. Both are common.

What I've seen working is co-ownership: the spec and the instruction file are written and reviewed by both a PM and an engineer, and most of the drafting falls to the PM and the engineer who can each work in the other's field. On one small team I worked with, a founder wrote the specs and the lead developer owned the instruction file, and the two reviewed specs together.

## What Reviews Look Like Now

When the spec frames the decisions, reviewing it matters more than reviewing the code. The developer-tooling world calls working this way spec-driven development; the tools help, but who writes the spec and who reviews it is still the team's work.

That is uncomfortable for teams that have spent years building review culture around pull requests. The PR is where engineers earn their reputation, where bugs get caught and architecture gets debated. The spec hasn't been a place to earn that reputation, and reviewing it takes senior people's time before any agent runs.

The shift has to be deliberate. Specs need to be reviewed with the same seriousness PRs used to get: a senior engineer reads for ambiguities, missing constraints, and scopes that will produce bad implementation regardless of the agent, and a senior PM reads for the same things with the user and the outcome in mind.

PR review still happens, but it changes character. It checks that the implementation matches the spec, not that the implementation is sensibly designed in the abstract. Sensible design is now the spec's job, and the PR review is closer to a regression check.

DX's [Q4 2025 impact report](https://getdx.com/blog/ai-assisted-engineering-q4-impact-report-2025/) found a split in its data: some organizations see code quality improve as AI usage rises, and others see serious degradation. DX suggests three possible reasons: existing code hygiene, formal training on AI use, and the size and complexity of the codebase. The rest is my reading, not DX's: quality moved earlier in the process, and the teams that invested early in code hygiene seem to be the ones getting paid for it. I think spec review is the same kind of investment.

I suspect the teams that don't make this shift end up with the worst of both worlds: agents writing more code than the team can carefully PR-review, and specs that haven't been reviewed because the team's review habits still point at the PR.

## The Shift Starts With One Project

The shift can't be adopted in one big move, because writing tickets and reviewing PRs is what the team is used to. The smaller move is one project the team is about to build anyway: a project spec and a co-owned instruction file instead of a ticket queue, and a spec review run the way a code review used to be. On the teams I've seen try this, the argument about whether it's worth it ends somewhere in the first spec review, when someone catches a scoping problem that would have cost a week. What gets caught is usually a case nobody wrote down, such as a double presentment (the same payment presented twice) or an offline payment in a payments flow, or an agent trying to solve for the world.
