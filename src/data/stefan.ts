// The source of career facts for /experience/, the Person JSON-LD (worksFor,
// jobTitle, alumniOf), /llms.txt, /llms-full.txt and /cv.json. The prose on
// /about/, /now/ and the homepage is hand-written: when a career fact changes,
// check those pages too.

const PLEO = { name: 'Pleo', url: 'https://www.pleo.io' };
const UNIVERSITY = {
  name: 'University of Copenhagen',
  url: 'https://www.ku.dk',
};
const CURRENT_ROLE = 'SVP Product & Engineering';

export const STEFAN = {
  name: 'Stefan Christensen',
  role: CURRENT_ROLE,
  subtitle:
    'Product & engineering leader. Payments, platforms, the org work underneath.',
  city: 'Copenhagen',
  headline:
    'I own the platform and the P&L, and build the organisation that connects them.',
  tagline:
    'Stefan Christensen. Writing on physics, payments, working with people, and music. Based in Copenhagen.',
  longBio: [
    "I'm drawn to problems that sit between disciplines — where the cleanest technical answer and the right business answer pull in opposite directions, and someone has to decide which one wins. Physics trained me to work without a textbook; McKinsey, to read a boardroom and a regulator; operating taught me the constraint is rarely the technology.",
    "That pulls me toward the load-bearing work: the systems and teams a company depends on, built to keep working after I've left the room. The point was never to own everything. It was to leave behind an organisation that doesn't need me.",
  ],
  short:
    'I build and fix platform teams and the businesses they hold up. Currently SVP Product & Engineering at Pleo; previously McKinsey and a PhD in physics.',
  contact: {
    linkedin: 'linkedin.com/in/stefanlchristensen',
    writing: 'stefanchristensen.me/posts',
    location: 'Copenhagen, DK',
  },
  // The employer the Person JSON-LD names as worksFor.
  employer: PLEO,
  university: UNIVERSITY,
  metrics: [
    { value: '5 → 15', label: 'European markets, 11 months' },
    { value: '3×', label: 'Engineering throughput, flat headcount' },
    { value: 'More than 50%', label: 'Lower yearly card scheme cost' },
    { value: '20 pts', label: 'Margin uplift on a processor migration' },
  ],
  // Dates are YYYY-MM (or YYYY); an open end means the role is current. The
  // page shows the months, the JSON Resume file shows the same values.
  experience: [
    {
      ...PLEO,
      intro:
        'Pleo is a corporate spend management platform — Series C, ~850 employees, operating across 15+ European markets. Joined at ~100 people to get hands-on after years in an advisory role.',
      roles: [
        {
          title: CURRENT_ROLE,
          start: '2024-09',
          scope:
            'Leading ~70 people across platform engineering, data, AI infrastructure, and regulated entities.',
          results: [
            'Achieved more than 50% lower yearly card scheme cost through strategic renegotiation.',
            'Driving the company-wide AI agenda: internal productivity tooling and infrastructure for future product capabilities.',
            'Formal accountability to UK financial regulator (EMD licence); member of executive committee and risk committee.',
          ],
        },
        {
          title: 'VP, Head of Platform',
          start: '2023-08',
          end: '2024-09',
          scope:
            'Led 100+ people across payments, data analytics, developer experience, core infrastructure, security, and TechOps.',
          results: [
            'Part of the transformation that tripled engineering throughput (3×) with flat headcount.',
            'Built the platform systems that product teams depend on to ship fast.',
          ],
        },
        {
          title: 'VP, Head of Payments',
          start: '2021-06',
          end: '2023-08',
          scope:
            "Built Pleo's payments organisation from scratch with ~25 people across engineering, partnerships, compliance, and operations.",
          results: [
            'Scaled from 5 to 15 markets in 11 months.',
            'Shifted engineering from end-to-end features to modular platform architecture.',
          ],
        },
        {
          title: 'Director, Head of Business Development',
          start: '2021-01',
          end: '2021-06',
          scope:
            "Built the business case and initial operating model for Pleo's standalone payments organisation.",
          results: ['Key member of our Series C round.'],
        },
        {
          title: 'Entrepreneur in Residence',
          start: '2019-08',
          end: '2021-01',
          scope:
            'Migrated 20,000+ corporate customers to a new payment processor; unlocked 20 percentage point margin uplift.',
          results: ['Led PSD2 compliance on a compressed timeline.'],
        },
      ],
    },
    {
      name: 'McKinsey & Company',
      url: 'https://www.mckinsey.com',
      // Shown in cv.json and llms.txt only; /experience/ names the organisation alone.
      title: 'Engagement Manager',
      start: '2014',
      end: '2019',
      intro:
        'Five years advising European financial institutions. Learned how banking works, what regulators care about, and why most transformations fail. Led the founding of a pan-European payment infrastructure company across 5+ jurisdictions. Built AML transformation programmes and payment product roadmaps for Tier 1 banks across the Nordics and Western Europe.',
      roles: [],
    },
  ],
  education: [
    {
      school: UNIVERSITY.name,
      degree: 'PhD in Physics',
      studyType: 'PhD',
      end: '2014',
      notes: [
        'Built atomic clocks beyond the quantum limit and foundational components for quantum computing networks. Physics teaches you to work with ambiguity — designing experiments, interpreting contradictory data, building frameworks when none exist.',
      ],
      publications: {
        count: 'Four',
        journal: 'Physical Review Letters',
      },
    },
    {
      school: UNIVERSITY.name,
      degree: 'M.Sc in Physics',
      studyType: 'MSc',
      end: '2011',
      notes: [],
    },
    {
      school: UNIVERSITY.name,
      degree: 'B.Sc in Physics',
      studyType: 'BSc',
      end: '2009',
      notes: [],
    },
  ],
  proposition: [
    {
      title: 'Platform organisations crossing 50 → 200 engineers',
      body: 'Tripled engineering throughput on flat headcount in the last cycle. The unlock was treating platform teams as product teams with real users and real outcomes — and being willing to sit in the org-politics rooms nobody else wanted to be in. This is the threshold where org structure starts driving the product roadmap, and where most companies break.',
    },
    {
      title: 'European payments, end-to-end',
      body: "Built Pleo's payments platform from scratch, scaled it from 5 to 15 markets in 11 months, and secured more than 50% lower yearly card scheme cost in a duopoly through direct negotiation. The kind of infrastructure work that decides whether the company can scale at all.",
    },
    {
      title: 'Making AI the default way a company operates',
      body: "I'm in the middle of this transition right now: rearchitecting data pipelines, compliance automation, and internal tooling at a company that started as a card programme. Not the chatbot layer — the pipelines, permissions, and tooling that decide whether AI sticks or stays a side project. Most of it isn't sexy.",
    },
    {
      title: 'Building product organisations through growth-stage',
      body: "Joined Pleo at 100 people; helped take it past 850. Six years inside the product engine of a Series C fintech, after five at McKinsey advising European banks. Product at growth-stage isn't the discovery loop — it's pricing, packaging, regulatory readiness, and saying no to the things that don't compound. Get it right and momentum survives Series B; get it wrong and the company stalls.",
    },
  ],
} as const;
