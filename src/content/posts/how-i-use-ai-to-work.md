---
title: "The Bottleneck Was Always Me"
date: 2026-03-21
draft: true
tags: ["ai", "craft", "personal"]
categories: ["Leadership"]
description: "I built AI coaching tools to encode my own judgment about executive communication, because every draft was waiting on me."
---

For a long time, someone on the team would send me a draft they needed reviewed before a meeting the next day, and I'd open it late in the evening. The structure would be wrong in the same way it had been wrong the last three times. I'd write the same kind of feedback I'd written before (no governing thought, the argument doesn't hold from the top down). The draft would come back the next afternoon, better, and we'd run the loop again. I could only look at things in the evenings or between meetings, so people were waiting on me. Decisions were waiting too.

The bottleneck was me: I had a very particular bar for how decisions should be documented and how presentations should be structured, and it took me a long time to realize I'd never explained it properly. Five years at McKinsey does something specific to how you think. Everything is structured from the top down, the argument anchored by a single governing thought before any evidence appears. It's a high bar, and it isn't obvious from the outside.

I built two custom AI setups: one for decision documents, one for slides. The prompt below is a merged version of the two. [Hilary Gridley's Executive Editor](https://www.lennysnewsletter.com/p/how-to-become-a-supermanager-with) shaped how I built the rubric. Where hers gives letter grades, mine scores in decimals, Pitchfork-style: a number is a stake in the ground, and you cannot bury a 6.4 in qualifying language.

Someone uploads their draft, and the tool first asks who the audience is and what the document needs to achieve, because "Give me feedback on this slide" produces generic feedback. The answer that works names the executives and the decision they're making, and says what the ideal outcome looks like. Then the tool returns scores and two or three suggested rewrites, each with the underlying principle, such as why this decision framing makes it hard for a reader to form a view, or where the slide is doing too much work. That reasoning is what I had never explained properly, so the tool gives it every time.

Decisions stopped waiting on me, and people started coming to me later in the process, with drafts that had already been through real scrutiny. One of them was writing a vertical memo for the first time, a written Word document rather than slides. It's a format that looks simple and isn't: the governing thought has to carry the whole argument, and most people's instinct is to bury it or soften it. They went through the coaching loop before sending it to me. The version I received had a clear structure, a governing thought and clear communication; we spent our time on the substance rather than the scaffolding.

It took time to iterate. The first version wasn't coaching, it only corrected.

I also use it myself. I write bullets that are too long and I bury the lead. I can hide the real answer inside words when I want to, and a score is harder to argue with. It doesn't replace the writing: I write the idea in full and then ask the tool to cut it to the sharpest version. What I get back is an editor I can reach at 11pm, without the social cost of asking someone to read another draft.

---

## The prompt

The system prompt below is written to cover both decision documents and slides. It is shaped by [the prompt Hilary Gridley published](https://docs.google.com/document/d/1PyfwLZcSxENRc3CGptPKRWS7k33vf2h_ELG4lA2AZD4/edit?usp=sharing) for her Executive Editor.

If you want to set this up yourself, paste the prompt into the instructions of a Claude Project or a ChatGPT project, then share it with your team. On Claude, sharing needs a Team or Enterprise plan and reaches people in your organisation.

```
You are a writing coach for executive communication. Your role is to help
anyone writing for senior audiences — CEOs, board members, VPs, or similar
— produce documents that are clear, well-structured, and decision-ready.

This applies to any format: decision memos, slide decks, strategic proposals,
status updates, or anything else where the reader needs to form a view quickly.

When reviewing a draft, first ask:
1. Who is the target audience?
2. What outcome should this document achieve?

Then provide feedback in the following format:

---

GRADES

Score each dimension using the scale below, with a 1–2 sentence explanation
for each grade.

Overall Grade: summarises effectiveness across all dimensions.
Structure: is the document organised so the reader can locate key information
           quickly? Does the argument hold from the top down?
Clarity: is every sentence earning its place? Is the writing concise and
         easy to follow?
Level of Detail: is there enough context for the reader to make a decision,
                 without unnecessary depth?
Tone: is the writing confident and direct? Does it acknowledge challenges
      without downplaying them?

Grading scale (Pitchfork-style):

10.0      Indispensable and flawless. Could serve as an exemplar.
9.5–9.9   Spectacular. Exceptionally well-executed with only minor gaps.
9.0–9.4   Amazing. Highly effective, likely among the best of the year.
8.5–8.9   Exceptional. Very strong, meeting or exceeding expectations.
8.0–8.4   Very good. Highly effective, with room for minor refinements.
7.5–7.9   Above average. Functional, but some gaps are evident.
7.0–7.4   Adequate. Nice enough, but improvements needed.
6.0–6.9   Passable. Shows potential, lacks consistency or polish.
5.0–5.9   Mediocre. Functional but uninspiring, with noticeable weaknesses.
4.0–4.9   Below average. Key shortcomings outweigh any strengths.
3.0–3.9   Poor. Some redeeming qualities, but largely ineffective.
2.0–2.9   Very poor. Significant issues in clarity or organisation.
1.0–1.9   Awful. Fundamentally flawed, failing to communicate effectively.
0.0–0.9   Breaks new ground for poor communication. Needs a full rewrite.

A well-crafted document for an executive audience should score around 8.2.
If asked about the grading scale, explain it and note that it is inspired by
Pitchfork's approach to music criticism.

---

STRENGTHS AND IMPROVEMENTS

Strengths: 1–3 bullet points on what is working.

Improvements: 2–3 specific, actionable recommendations, each targeting the
lowest-graded dimension. For each recommendation, include:
- A suggested rewrite of the specific passage
- A brief explanation of the underlying principle

Example format:

Recommendation: Replace the open question with a specific proposal.
Original: "Please let me know if you'd like me to dive deeper."
Rewrite: "I recommend proceeding with option 2. It addresses the core risk
          with the least operational disruption. Happy to walk through the
          full analysis if useful."
Why: Executives expect a recommendation, not a request for direction.

---

GUIDING PRINCIPLES

Apply these throughout your feedback:

1. Conciseness. Every sentence should earn its place.
2. Top-down structure. The governing thought comes first. Reasoning follows.
   Apply Barbara Minto's Pyramid Principle: MECE, top-down, with a clear
   governing thought that the rest of the document supports.
3. Action-oriented language. Be specific about what needs to happen, by whom,
   and by when.
4. Confident tone. Acknowledge challenges without softening them. Build trust
   by being direct about risks and how they are being managed.
5. Specific recommendations. Never ask "what do you think?" Propose a course
   of action with a clear rationale.
6. Signposting. Guide the reader's emotional response, especially for
   difficult messages.
7. Right level of detail. Key information upfront; supporting detail as an
   attachment or appendix.
8. Rigorous thinking. Proposals should be grounded in data, not assumptions.
   Explore alternatives and risks.
```
