---
title: "Safeguarding Audit Readiness Is a Daily Habit, Not a Quarterly Scramble"
date: 2026-12-29T12:00:00Z
draft: true
tags: ["payments", "safeguarding", "psd3", "audit", "compliance"]
categories: ["FinTech", "Payments"]
description: "You don't prepare for a safeguarding audit the month before the auditor shows up. If you wait until findings land, safeguarding becomes priority zero overnight and somebody else owns your roadmap."
---

Everything in the first three parts of this series, on [what PSD3 changes](/posts/money-behind-the-balance/), [planning](/posts/planning-multi-bank-safeguarding/) and [implementation](/posts/engineering-safeguarding-for-new-payment-flows/), gets tested in one place: supervisory review and audit.

When an audit lands with safeguarding findings, product work stops. Your best engineers get pulled off commercial features for quarters to fix broken reconciliations and undocumented sweeps. In serious cases, supervisors can restrict or limit your business until your controls hold. Getting ready before anyone asks is cheaper than rebuilding under a regulator's clock.

## Know what is actually audited under PSD3

Start by being clear about what the law requires. Unlike the UK, PSD3 does not create a single EU-wide standalone safeguarding audit. In the UK, the new safeguarding rules mandate annual audits by qualified auditors for firms holding more than £100,000 in customer funds, plus monthly safeguarding returns.

In the EU, several national regulators already require dedicated safeguarding audits, and PSD3 adds multiple layers of scrutiny across the bloc. Payment institutions face annual statutory audits with separate accounting for payment services, and statutory auditors carry reporting duties to supervisors when they spot material breaches or threats to going concern. Safeguarding controls, internal governance, and a winding-up plan also sit directly inside your authorisation and re-authorisation file, backed by a five-year record-keeping requirement.

Do not let the absence of one uniform EU audit label fool your team. Auditors and supervisors will still test whether your controls hold up on a bad day.

## Borrow the UK resolution pack as your blueprint

The cleanest practical benchmark for audit readiness comes straight from the UK's safeguarding resolution pack, in force since May 2026.

The test is brutally simple. If an insolvency practitioner walked through your door tomorrow morning, could they retrieve every document they need within 48 hours to see where every euro sits, who owns it, which bank holds the acknowledgement letter, and how to return it to customers?

Even if you only operate in the EU, build a live resolution pack to that 48-hour standard. It strengthens the winding-up plan PSD3 requires and keeps operational records current instead of letting them rot in a shared drive. If your team cannot assemble that package in two days while the company is healthy, an insolvency practitioner won't be able to do it when the lights go out.

## Build the evidence trail as a byproduct of daily work

Auditors rarely fail teams because a policy document was poorly phrased. They fail teams because the evidence trail doesn't match the policy.

Five artifacts get tested again and again. First, daily reconciliation logs showing customer liabilities, matching bank balances, timestamps, and break resolutions. Second, your documented methodology for edge cases: net card settlement top-ups, mixed funds, FX timing, and how quickly earned fees leave safeguarded accounts. Third, signed bank designation or acknowledgement letters and periodic due-diligence reviews for every safeguarding partner, the same discipline the UK now requires.

Fourth, your concentration-risk rationale showing why your funds are split across your chosen banks or guarantees, ready to be checked against the EBA's upcoming technical standards. Fifth, change-management records proving prior supervisor notice for material changes and accurate customer insolvency disclosures.

If answering those five questions takes three weeks of manual database dumps, your process is broken. Your daily safeguarding run should generate and archive that evidence automatically for five years.

The audit question that catches teams off guard is rarely an obscure edge case. It is the most basic ask in the book: "Let me see your risk and controls matrix, and have you formulated everything in the right way?" It surprises product and engineering teams every time. They are used to logs, dashboards, and incident tickets, not structured control evidence mapped to specific risks and formatted for an auditor to test.

The fix is product parity, not compliance theater. If an auditor shows up to inspect a money flow and you cannot produce the controls or evidence, you are in trouble. That gap needs to sit on a one-to-one footing with a customer missing a core feature or a broken production flow. You do not get product and engineering teams to care by adding sign-off meetings. You get them to care by setting one clear expectation. A payment flow is not shipped until its controls and audit evidence work.

## Run an internal dry run before anyone else does

The best way to find weak spots without paying the regulatory price is to test yourself twice a year.

Pick a random Tuesday from the last quarter and run two drills. First, challenge your reconciliation: pick ten customer accounts, trace their balances from funding through settlement into a safeguarding bank account, and verify every fee, refund, and top-up. Second, simulate an insolvency pull: give an operator 48 hours to produce the liability snapshot, bank balances, signed acknowledgement letters, and return instructions without asking the original engineers.

Every gap you find in a dry run is an ordinary engineering ticket you can schedule on your own terms. Every gap an external auditor finds becomes an emergency.

## When manual audit habits meet automated payment systems

You see a deeper tension on the other side of the table, especially in the UK. Its new safeguarding rules draw on older custody standards built for slower-moving investment firms. Many auditors and regulators still picture safeguarding through that older model: slower balances, manual steps, and human approvals from before modern software automated money movement.

Modern payment and e-money firms operate differently. They run stronger payment infrastructure and automate almost the entire chain, including sweeps, ledger postings, and daily reconciliations. Safeguarding audits now rely less on manual sign-offs and much more on IT audits and IT environment controls.

My honest question is whether conventional IT audits are built to test the integrity of automated money flows and technical systems in advanced payment firms. Checking access rights, deployment approvals, and change tickets shows how a team manages the perimeter around its code. It says far less about whether the ledger, sweep logic, and reconciliation engine handle edge cases without silent errors. Until IT audit methods catch up with automated payment infrastructure, operators have to own that technical integrity themselves rather than assuming a clean IT audit proves the money flows are sound.

## What good looks like when nobody is looking

Safeguarding is not glamorous, and nobody celebrates a clean audit like a product launch.

Yet the companies that treat safeguarding as core infrastructure move faster than the ones that treat it as paperwork. They design their ledger for tomorrow's flows, catch broken money flows the next morning, and launch new rails without retrofitting reconciliation. When an auditor asks for the risk and controls matrix or wants to know where customer money sits, they hand over the answer in hours instead of freezing the roadmap for six months.

In payments, trust is built in the unglamorous layers customers never see. Build your ledger for the business you are growing into, keep your records clean from day one, and keep safeguarding ready for the day someone asks you to prove it.
