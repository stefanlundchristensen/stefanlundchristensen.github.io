---
title: "Two Customers, Not One"
date: 2026-05-09
draft: true
tags: ["fintech", "compliance", "leadership"]
categories: ["FinTech", "Leadership", "Payments"]
description: "Running product inside a licensed entity means serving the regulator alongside the user. Treat them as a customer, not a tax."
---

The first time a regulator asked me who had signed off a change to our transaction monitoring system, I realized the answer mattered more than the change itself.

We had changed our monitoring rules, and I was certain the change was right. The MLRO, the Money Laundering Reporting Officer, had not formally signed it. The decision was sound and it was taken by the wrong person, and the second part is the part the regulator cared about. We kept the decision and redid the path that produced it.

In a licensed entity, the product exists because a license sits underneath it. Without that license you have no business, and the license is granted on conditions that cannot be negotiated by shipping faster.

## Two Customers

The framing that helped me most came from Mayur Kamat on [Lenny's Podcast](https://www.lennysnewsletter.com/p/unorthodox-product-lessons-from-n26-and-more). In FinTech, he said, "you have two customers. You have your usual customers and you have your regulator, and you need to keep both of them happy. And usually, what makes one happy, it makes the other one less happy."

Customer one is the person paying for the product. Everything most product people learn is about this customer.

Customer two is the regulator, the body that grants you the license to operate, and the auditor who comes with it. They are not paying you, and a clean onboarding flow will not delight them. They can ask, at any moment, whether you are the kind of firm that should continue to hold a license, and the answer they reach is binding.

Serve only customer one and the license eventually gets pulled. Serve only customer two and you have a perfectly compliant operation that nobody is using. Almost every team I've watched struggle in regulated product leaned too far toward customer one. To them the regulator was a tax to minimize, a checklist someone else owned.

## What the Regulator Actually Wants

Once you read the relevant rulebooks, three asks recur, and they are roughly the same across regimes.

The first is **clear accountability**. There must be a named person who can sign and say, "this is true." Under UK money-laundering rules that person is the MLRO. Under the UK safeguarding rules it is a single director or senior manager who oversees how customer funds are protected. Different regimes use different titles, but the ask is the same: one human, named, with the authority and the obligation to attest. If you cannot point to that person for any given regulatory question, you have a gap, and you don't get to be vague about it. That is where our monitoring change fell short.

The second is **clear governance**: the right forum decides the right thing. The board approves the policy for critical technology suppliers, and a contract with one is approved by whoever that policy names, not by whoever negotiated it. Each critical supplier has a written, tested exit plan for winding the relationship down without harming customers. That is the trade-off in Kamat's line: none of this directly benefits the end user, and none of it is optional.

The third is **risks and controls mapped to the regulation**. You start from the applicable text: the anti-money-laundering law, the safeguarding rules, the operational resilience rules, depending on your jurisdiction and product. You decide what applies. Where you've ruled something out, you write down why — "not in scope" without a reason is not an answer. You map the risks each applicable rule creates, knowing that one risk can sit under several rules. You define controls, and a single control can mitigate several risks at once.

Then you evidence them. Some controls are a sign-off, like the MLRO signing before a production push. Some are an automated setting in the system, a configuration that cannot be turned off without a ticket. The evidence is the day-to-day work, captured as it happens.

## The Tractable Customer

Those three asks read like a product brief. Most paying users are hard to specify. They contradict themselves, and they ask for one thing while behaving as if they want another. Customer two's asks are written down in a public rulebook, and they are consistent across firms in the same regime. The auditors have read it before they walk in.

Once I started reading regulatory text as customer requirements, the work changed character. The money-laundering scoping exercise stopped feeling like a nuisance, and the safeguarding reconciliation cadence became a thing we designed for. The register of our technology suppliers became, slowly, the cleanest map of our supply chain anybody had. None of that softened what the regulator could ask of us, but it meant we knew, before they asked, what the answer would be.

## Notes on the rules

- Money laundering: the scoping exercise was under the Danish law, hvidvaskloven (Act no. 651 of 8 June 2017, as amended). In the UK, regulation 21 of the Money Laundering Regulations 2017 calls the named person the nominated officer; MLRO is the name most firms use.
- Safeguarding: the UK's safeguarding rules for payments and e-money firms are CASS 15 in the FCA Handbook, "Payment services and electronic money: relevant funds", in force since 7 May 2026. CASS 15.2.4R gives oversight to a single director or senior manager, who reports on it to the governing body. CASS 15.8 sets the reconciliation cadence, no less than once each reconciliation day.
- Operational resilience: the EU's Digital Operational Resilience Act (DORA), Regulation (EU) 2022/2554, has applied since 17 January 2025. Article 5(2) has the board approve and review the policy on technology suppliers, and Article 3(3) of Commission Delegated Regulation (EU) 2024/1773 has that policy assign who approves the contracts. Article 28 requires the register of contracts with them, and a documented, tested exit plan for each service that supports a critical or important function.
