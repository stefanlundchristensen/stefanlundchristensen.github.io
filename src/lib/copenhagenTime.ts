const FAMILY_FROM = 15 * 60 + 30;
const FAMILY_UNTIL = 20 * 60;

// The IANA zone carries the CET/CEST switch, so no offset is written down here.
const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Copenhagen',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** Copenhagen wall-clock time, and whether it falls in the 15:30–20:00 family window. */
export function copenhagenNow(now: Date): { time: string; family: boolean } {
  const time = clock.format(now);
  const [hours, minutes] = time.split(':').map(Number);
  const total = hours * 60 + minutes;
  return { time, family: total >= FAMILY_FROM && total < FAMILY_UNTIL };
}
