---
title: "Designing for Agents as Users"
date: 2026-06-03
draft: true
tags: ["ai-native-product-development", "ai", "product-design", "api-design", "agent-experience"]
categories: ["Leadership"]
description: "Run one workflow through your product as an agent and you get a list of friction. The harder question is who owns that list."
---

Once you've watched an agent struggle with something a human handles in seconds, you start noticing that struggle in features you used to call shipped.

Software is increasingly consumed by LLMs and agentic systems acting on people's behalf, and almost no team has someone whose job it is to think about how they consume it. The subject has had a name since January 2025, when Mathias Biilmann of Netlify called it [agent experience](https://biilmann.blog/articles/introducing-ax/), or AX, though a name doesn't settle who owns it.

## The New Persona

An agent comes in with whatever you put in its context window in this session, and nothing else: none of the months of knowledge a human user has built up about your product, your domain, and the workflow they're trying to complete. Your product has to be self-explanatory to a degree it never had to be for human users. An agent can take in hundreds of thousands of tokens at once, but it pays for every one, so documentation that's leisurely for a human is wasteful for an agent.

A human who gets stuck asks for help, while an agent either gives up silently or hallucinates a plausible-looking answer. Errors that a human would shrug off and recover from become hard failures for an agent because the recovery path isn't obvious from your interface.

## A Concrete Test

Pick one workflow that humans currently do through your product. Sign up for an account, place an order, configure a setting, integrate with a webhook — anything that has a clear before-and-after. Now try doing it as an agent. Use Claude Code or a similar tool, point it at your documentation, and ask it to complete the workflow against your live system or a sandbox.

The friction you watch the agent run into is your roadmap. Documentation it can't parse, API endpoints with non-obvious behavior, error messages it can't recover from, authentication flows that assume browser interaction, anything that requires an agent to ask its human supervisor for help. Each one is a missing piece of agent experience.

## The Technical Layer

For the product itself, the fixes follow from that list: boring, regular APIs, tools that do one thing, and error messages that say what went wrong and what to try next. For the documentation, three patterns keep coming up, and they are not equally proven.

Markdown is the preferred format for agent-readable documentation. [Cloudflare measured](https://blog.cloudflare.com/markdown-for-agents/) one of its own blog posts at 16,180 tokens as HTML and 3,150 as markdown, about a fifth, which translates directly into more documentation that fits in a context window.

OpenAPI specifications are increasingly the canonical contract from which both the browseable documentation for humans and the markdown view for agents get generated.

llms.txt, [proposed by Jeremy Howard](https://llmstxt.org/) in 2024, is a curated markdown index of a site, closer to a sitemap than to robots.txt. Agents don't reliably fetch it on their own yet: when [Ahrefs checked about 137,000 sites](https://ahrefs.com/blog/llmstxt-study/), 97% of the llms.txt files it found had not been requested once in a month. It helps most when you point an agent at it.

## The Bigger Shift Is Organizational

When humans were the only users, design owned UX: a discipline with a place in the org chart. The CEO knew who to talk to about the design of the product.

When agents are also users, the question of who owns agent experience has no answer in most organizations. Engineering does some of it (better APIs, better documentation) and product does some of it (feature decisions that incidentally affect agent consumption). Design rarely touches it, because design tools and design conventions are oriented around human consumers. Any organization can find out how to write an llms.txt, which makes the technical layer the easy part, but that still leaves nobody accountable for the experience an agent has of your product.

Closing that gap means giving someone clear ownership of agent experience: probably a senior engineer with product taste, or a product person with deep technical sense. They own the friction list from that test, and they advocate for agent-readability the way an accessibility specialist advocates for screen-reader compatibility.

The hardest part of the job comes when human and agent users want different things. The authentication flow on that list is the plain case: a login built for a person in a browser is the step that stops the agent. The clean answer is to choose one, or to serve both and say what each gives up. The unclean answer is to default to humans without examining whether that default still makes sense for the workload the product is serving.

Acting on this takes less technical understanding of agents than it does willingness to say something plain in a leadership meeting: our product has a new user, and that user needs an owner and a place on the roadmap. I've found the sentence easy to say and hard to follow through on, because following through means giving someone real time for a user who will never fill out a survey or churn loudly.
