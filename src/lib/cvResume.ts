import { STEFAN } from '../data/stefan';
import { ORGS, SCHOOLS, orgSpan } from './career';

/**
 * /cv.json in the JSON Resume shape (https://jsonresume.org), built only from
 * STEFAN. No email address is published here: the contact is the site and
 * LinkedIn.
 */
export function cvResume(siteUrl: string) {
  const linkedinUrl = `https://${STEFAN.contact.linkedin}`;

  const work = ORGS.flatMap((org) => {
    if (org.roles.length === 0) {
      const span = orgSpan(org);
      return [
        {
          name: org.name,
          url: org.url,
          position: org.title,
          startDate: span.start,
          endDate: span.end,
          summary: org.intro,
        },
      ];
    }
    // The page shows the company description once, above its roles; a JSON
    // entry has one summary, so the latest role carries it.
    return org.roles.map((role, index) => ({
      name: org.name,
      url: org.url,
      position: role.title,
      startDate: role.start,
      endDate: role.end,
      summary: index === 0 ? `${org.intro} ${role.scope}` : role.scope,
      highlights: [...role.results],
    }));
  });

  const education = SCHOOLS.map((school) => ({
    institution: school.school,
    area: 'Physics',
    studyType: school.studyType,
    endDate: school.end,
  }));

  return {
    basics: {
      name: STEFAN.name,
      label: STEFAN.role,
      url: `${siteUrl}/`,
      summary: STEFAN.longBio.join('\n\n'),
      location: { city: STEFAN.city, countryCode: 'DK' },
      profiles: [
        {
          network: 'LinkedIn',
          username: STEFAN.contact.linkedin.split('/').pop(),
          url: linkedinUrl,
        },
      ],
    },
    work,
    education,
  };
}
