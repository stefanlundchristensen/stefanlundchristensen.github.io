import { STEFAN } from '../data/stefan';

// Shapes of the career data in src/data/stefan.ts. The data is `as const`, so
// these types name what the pages and the JSON files read from it.
export type Role = {
  readonly title: string;
  readonly start: string;
  readonly end?: string;
  readonly scope: string;
  readonly results: readonly string[];
};

export type Org = {
  readonly name: string;
  readonly url: string;
  readonly start?: string;
  readonly end?: string;
  readonly title?: string;
  readonly intro: string;
  readonly roles: readonly Role[];
};

export type School = {
  readonly school: string;
  readonly degree: string;
  readonly studyType: string;
  readonly end: string;
  readonly notes: readonly string[];
  readonly publications?: { readonly count: string; readonly journal: string };
};

export const ORGS: readonly Org[] = STEFAN.experience;
// An organisation with no roles listed is a past employer; the one current
// employer always has roles.
export const PAST_ORGS: readonly Org[] = ORGS.filter(
  (org) => org.roles.length === 0,
);
export const SCHOOLS: readonly School[] = STEFAN.education;

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/** "2024-09" becomes "Sep 2024". */
export function monthLabel(ym: string): string {
  const [year, month] = ym.split('-');
  return `${MONTHS[Number(month) - 1]} ${year}`;
}

/** "Sep 2024 — Present", the dates shown beside a role. */
export function roleDates(role: Role): string {
  return `${monthLabel(role.start)} — ${role.end ? monthLabel(role.end) : 'Present'}`;
}

/** The first and last year of an organisation, taken from its roles when it has any. */
export function orgSpan(org: Org): { start: string; end?: string } {
  if (org.roles.length === 0) {
    return { start: org.start!, end: org.end };
  }
  return {
    start: org.roles[org.roles.length - 1].start,
    end: org.roles[0].end,
  };
}

/** "2019 — Present", the years shown beside an organisation. */
export function orgYears(org: Org): string {
  const { start, end } = orgSpan(org);
  return `${start.slice(0, 4)} — ${end ? end.slice(0, 4) : 'Present'}`;
}
