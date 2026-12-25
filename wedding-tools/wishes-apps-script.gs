/**
 * S + C bryllup: wish list reservations.
 *
 * Keeps one list in the Google Sheet this script belongs to: the titles of the
 * wishes a guest has reserved on stefanchristensen.me/wedding/. Nothing about
 * the guest is stored, so anyone can reserve and anyone can remove a
 * reservation (a trust model). Setup steps are in wedding-tools/README.md.
 *
 * Use a NEW Google Sheet, not the RSVP Sheet, so the RSVP script stays untouched.
 * Open the Sheet → Extensions → Apps Script, paste this file, then
 * Deploy → New deployment → Web app (Execute as: Me, Who has access: Anyone).
 */

const SHEET_NAME = 'Reserveret';
const HEADERS = ['Ønske', 'Reserveret'];
const MAX_TITLE = 200; // a wish title longer than this is not one of ours
const MAX_ROWS = 200;  // a ceiling, so a script hammering the URL cannot fill the Sheet

// GET: the reserved titles. Opening the URL in a browser also shows that it is alive.
function doGet() {
  return json({ ok: true, service: 'S + C ønsker', reserved: reservedTitles(sheet()) });
}

// POST action=reserve|unreserve, wish=<title from wishes.yaml>.
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const p = (e && e.parameter) || {};
    const wish = String(p.wish == null ? '' : p.wish).trim();
    const action = p.action;
    if (!wish || wish.length > MAX_TITLE || (action !== 'reserve' && action !== 'unreserve')) {
      return json({ ok: false, error: 'invalid' });
    }

    lock.waitLock(20000);
    const s = sheet();
    const titles = reservedTitles(s);
    const at = titles.indexOf(wish);
    let answer;
    if (action === 'reserve') {
      if (at !== -1) answer = { ok: false, error: 'taken' };
      else if (titles.length >= MAX_ROWS) answer = { ok: false, error: 'full' };
      else { s.appendRow([cell(wish), new Date()]); answer = { ok: true }; }
    } else {
      if (at !== -1) s.deleteRow(at + 2); // +1 for the header, +1 because rows count from 1
      answer = { ok: true };
    }
    answer.reserved = reservedTitles(s);
    lock.releaseLock();
    return json(answer);
  } catch (error) {
    console.error(error);
    try { lock.releaseLock(); } catch (ignored) {}
    return json({ ok: false, error: 'server' });
  }
}

// Run once from the editor (select setup, press Run) to create the tab. Safe to run again.
function setup() {
  sheet();
}

function sheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let s = book.getSheetByName(SHEET_NAME);
  if (!s) s = book.insertSheet(SHEET_NAME);
  if (s.getLastRow() === 0) {
    s.appendRow(HEADERS);
    s.setFrozenRows(1);
    s.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return s;
}

function reservedTitles(s) {
  const rows = s.getLastRow() - 1;
  if (rows < 1) return [];
  return s.getRange(2, 1, rows, 1).getValues().map((r) => String(r[0]).trim()).filter(Boolean);
}

// Stop text such as "=IMPORTXML(...)" from running as a formula in the Sheet.
function cell(text) {
  return /^[=+\-@\t\r]/.test(text) ? "'" + text : text;
}

function json(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
