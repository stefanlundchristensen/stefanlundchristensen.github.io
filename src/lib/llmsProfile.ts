import { STEFAN } from '../data/stefan';
import { ORGS, SCHOOLS, orgYears, roleDates } from './career';

/**
 * The shared header for /llms.txt and /llms-full.txt: who Stefan is, in the
 * llmstxt.org shape (H1, blockquote summary, then detail). Everything comes
 * from STEFAN so it cannot drift from the site.
 */
export function profileSection(siteUrl: string): string {
  const s = STEFAN;

  const experience = ORGS.map((org) =>
    [
      `- ${orgYears(org)} — ${org.name}${org.title ? `, ${org.title}` : ''}. ${org.intro}`,
      ...org.roles.map(
        (role) =>
          `  - ${roleDates(role)}: ${role.title}. ${[role.scope, ...role.results].join(' ')}`,
      ),
    ].join('\n'),
  ).join('\n');

  const education = SCHOOLS.map((school) => {
    const detail = [
      ...school.notes,
      school.publications
        ? `${school.publications.count} peer-reviewed publications, including ${school.publications.journal}.`
        : '',
    ]
      .filter(Boolean)
      .join(' ');
    return `- ${school.degree}, ${school.school}, ${school.end}.${detail ? ` ${detail}` : ''}`;
  }).join('\n');

  const metrics = s.metrics.map((m) => `- ${m.value} — ${m.label}`).join('\n');

  const propositions = s.proposition
    .map((p) => `- **${p.title}.** ${p.body}`)
    .join('\n');

  return [
    `# ${s.name}`,
    '',
    `> ${s.tagline}`,
    '',
    s.short,
    '',
    '## About',
    '',
    `- Role: ${s.role} at ${s.employer.name}`,
    `- Location: ${s.contact.location}`,
    `- LinkedIn: https://${s.contact.linkedin}`,
    `- Website: ${siteUrl}/`,
    '',
    s.longBio.join('\n\n'),
    '',
    '### Experience',
    '',
    experience,
    '',
    '### Education',
    '',
    education,
    '',
    '### Selected results',
    '',
    metrics,
    '',
    '### Focus areas',
    '',
    propositions,
  ].join('\n');
}
