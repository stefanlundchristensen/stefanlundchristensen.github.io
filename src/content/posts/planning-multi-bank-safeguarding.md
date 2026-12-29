---
title: "Planning Multi-Bank Safeguarding Without Waiting for Regulators"
date: 2026-12-29T12:02:00Z
draft: true
tags: ["payments", "safeguarding", "psd3", "regulation", "banking"]
categories: ["FinTech", "Payments"]
description: "The PSD3 timeline looks generous on paper. Bank onboarding, partner contracts, and ledger architecture move slower than regulators."
---

In [Part 1](/posts/money-behind-the-balance/), I argued that safeguarding is an operational tool, not a compliance footnote. Once you accept that, the next question is practical: when do you actually start, and what do you plan when the EBA has not written its technical standards yet?

Most teams look at the PSD3 calendar and relax. The new European payment rules were signed in December 2026 and are still waiting for final publication. Once published, the EBA gets 12 months for technical standards, Member States get 21 months to bring the rules into force, and existing payment and e-money firms get up to 27 months to transition.

Two years sounds like plenty of runway. It isn't, because the slowest pieces on your critical path have nothing to do with Brussels.

## Work backwards from bank onboarding, not transposition

If you need a second commercial bank for safeguarded funds, the legislative deadline is not your bottleneck. The bank is.

Onboarding a new safeguarding bank in Europe routinely takes six to twelve months from first conversation to live sweeps. Compliance due diligence, legal sign-off on designation letters, account opening, technical integration of bank feeds, and internal treasury testing all run in sequence. If you wait until the EBA publishes its concentration-risk standards to start talking to a second bank, you will be negotiating in the same queue as every other payment institution in Europe.

The new European rules on bank account access will not save you from that queue. Commercial banks must give written reasons within one month when they refuse an account and four months' notice before closing one. That protects you from sudden de-risking on an existing account. It doesn't make a bank onboard you faster.

## Map your money flows and single-bank risk today

Before you talk to a single new bank, map what you already have. Most FinTechs think they know where customer money sits until someone draws every flow end to end.

List every payment rail, card scheme, acquirer, payout partner, and currency you run. Trace when customer money enters your control, where it sits overnight, whether any partner settles net of fees, and how long it takes to reach a segregated account. Under PSD3, e-money issuers lose their old five-business-day buffer and move to the end of the next business day after receipt. Any flow that relied on a slower sweep needs to be flagged now.

Then measure your concentration honestly. What percentage of customer balances sits at your primary commercial bank on a peak day? What happens if that bank's risk appetite shifts in a quarter, or if a technical outage blocks your outgoing sweeps? You don't need an EBA formula to know that putting 100 percent of customer money in one institution is fragile.

## Decide your safeguarding mix early

PSD3 gives you four levers: multiple commercial banks, insurance or comparable guarantees, secure liquid low-risk assets, and settlement accounts at designated payment systems. You can now explicitly combine segregation with insurance or a guarantee, writing into law what European regulators already accepted in practice.

Each option carries a real operational trade-off. A second commercial bank spreads counterparty risk, though it adds a second set of file formats, cut-offs, and liquidity splits. Insurance or a guarantee can cover peak seasonal spikes without holding idle cash across three banks, though underwriters price tightly and renewals can turn difficult when you need them most. Low-risk assets require treasury discipline and clear valuation rules.

The sharpest trade-off in that mix is counterparty safety versus usability. After the Silicon Valley Bank run, most operators learned that not all banks carry the same failure risk. Parking funds at a fortress Tier-1 bank gives you stronger counterparty protection, even when that bank is slower and harder to work with for daily transfers and sweeps. Splitting your mix well means pairing safety for your core safeguarded stock with rails that move money cleanly.

And don't plan around a central-bank safeguarding account in the euro area. As I noted in [Part 1](/posts/money-behind-the-balance/), the ECB's rules bar Eurosystem central banks from offering dedicated safeguarding accounts to non-bank payment firms. Central-bank settlement accounts still count as safeguarded, though the ECB's overnight cap of twice peak daily outgoing transfers and daily excess penalties mean you can only size them for clearing, never for storage.

Pick your target mix now, even if you leave exact split percentages adjustable. Your architecture depends on the shape of the mix, not the final decimal place.

## Plan for extensibility, not one-off compliance

The most expensive mistake in planning is treating PSD3 as a standalone compliance project disconnected from your product roadmap.

If you plan safeguarding around the three payment flows you run today, the fourth flow you launch next year will stall for a quarter while finance and engineering hack together custom reconciliation. Build the planning brief around extensibility. Ask a simple question for every architectural choice: when product launches a new rail, currency, or card program, how many days does it take to wire it into daily safeguarding and reconciliation?

If the answer is measured in months, you are planning a future bottleneck. If you design a common ledger model and standard reconciliation interface upfront, every new flow plugs into the same machinery.

When teams ask what they start too late in safeguarding planning, two things stand out. The first is reconciliation. Everything comes down to reconciliation, and it is the hard part of the work. The second is keeping your documents, decisions, and approvals in order from day one. You can fix a script or renegotiate a feed later. You can never go back six months later and reconstruct a clean paper trail of why you made a decision or who signed it off.

## Match safeguarding ownership to your stage

The next planning question is who should own safeguarding. There is no single right answer. Org placement is a trade-off, and the right choice depends on how mature your company is.

In a mature business with solid operational machinery already running, safeguarding can sit where it traditionally belongs, inside treasury or finance. The rails are stable, the ledger works, and the job is running controls at scale.

During the building phase, putting ownership close to product and engineering makes far more sense. While flows and partners are still changing, keeping it near the builders forces the hard design conversations early and builds real ownership instead of handoffs across teams. Any structure can work. The mistake is treating org placement as dogma instead of matching it to your stage.

## What to lock in now, and what to leave configurable

Teams often freeze because the EBA's concentration-risk standards aren't out yet. Split your plan into two buckets and move on the first one immediately.

Lock in now what won't change: your end-to-end money-flow map, daily reconciliation discipline, an extensible ledger design, clean bank designation letters, and starting due diligence on a second commercial bank. Use the UK's new safeguarding rules, live since May 2026, as your practical floor. Daily balance checks, clear third-party due diligence, and an always-ready insolvency file will not be wasted work regardless of how the EBA drafts its final text.

Leave configurable what the EBA may tune: exact concentration thresholds between banks, specific reporting templates, and detailed asset-eligibility criteria. Good architecture isolates policy thresholds in configuration so a regulatory update is a parameter change, not a rewrite.

A good plan doesn't wait for complete certainty. It buys you time on the slow parts while keeping the fast parts flexible. In [Part 3](/posts/engineering-safeguarding-for-new-payment-flows/), I'll walk through how to actually build this in code and operations.
