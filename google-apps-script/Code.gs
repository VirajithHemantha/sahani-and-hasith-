/**
 * Wedding RSVP + Wishes receiver for Sahani & Hasith.
 *
 * Setup:
 * 1. Open the spreadsheet > Extensions > Apps Script, paste this file as Code.gs.
 * 2. Run `setup` once from the editor (approve the permissions). It creates the
 *    "RSVP" and "Wishes" sheets with styled headers.
 * 3. Deploy > New deployment > Web app
 *      Execute as: Me
 *      Who has access: Anyone
 * 4. Copy the /exec URL into VITE_GOOGLE_SCRIPT_URL (.env locally, and Vercel env vars).
 *
 * Sheets are also created automatically on the first submission if they are missing,
 * and headers are re-added if a sheet is emptied.
 */

const SPREADSHEET_ID = '1mW0nfFhxS5UfE4ywHTh0ZxdH4n0wZv6fdyp_4H08t74';
const TIME_ZONE = 'Asia/Colombo';

const SHEETS = {
  rsvp: {
    name: 'RSVP',
    headers: ['Timestamp', 'Name', 'Attending', 'Guest Count', 'Invited As'],
    widths: [160, 220, 110, 110, 240],
  },
  wishes: {
    name: 'Wishes',
    headers: ['Timestamp', 'Name', 'Invited As', 'Wish'],
    widths: [160, 220, 240, 420],
    wrapColumn: 4,
  },
};

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const p = (e && e.parameter) || {};
    const action = String(p.action || 'rsvp').trim().toLowerCase();

    if (action === 'rsvp') return json_(saveRsvp_(p));
    if (action === 'wish') return json_(saveWish_(p));
    return json_({ ok: false, error: 'Unknown action' });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Opening the web app URL in a browser shows this: handy to confirm the deployment works.
function doGet() {
  setup();
  return json_({ ok: true, message: 'RSVP endpoint is running' });
}

// Run once from the Apps Script editor to create both sheets and headers right away.
function setup() {
  getSheet_(SHEETS.rsvp);
  getSheet_(SHEETS.wishes);
}

function saveRsvp_(p) {
  const name = clean_(p.name);
  if (!name) return { ok: false, error: 'Name is required' };

  const attending = String(p.attending || '').toLowerCase() === 'yes' || Number(p.guests || 0) > 0;
  const guests = attending ? Math.max(1, Number(p.guests || 1)) : 0;
  const invitedAs = clean_(p.invitedAs);
  const now = timestamp_();

  getSheet_(SHEETS.rsvp).appendRow([now, name, attending ? 'Yes' : 'No', guests, invitedAs]);

  // A wish sent with the RSVP goes to its own sheet. Wishes are never shown on the site.
  const wish = clean_(p.message);
  if (wish) getSheet_(SHEETS.wishes).appendRow([now, name, invitedAs, wish]);

  return { ok: true };
}

function saveWish_(p) {
  const name = clean_(p.name);
  const wish = clean_(p.message);
  if (!name || !wish) return { ok: false, error: 'Name and wish are required' };

  getSheet_(SHEETS.wishes).appendRow([timestamp_(), name, clean_(p.invitedAs), wish]);
  return { ok: true };
}

function getSheet_(config) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName(config.name);
  if (!sheet) sheet = ss.insertSheet(config.name);

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(config.headers);
    sheet.getRange(1, 1, 1, config.headers.length)
      .setFontWeight('bold')
      .setBackground('#b98a2f')
      .setFontColor('#ffffff');
    sheet.setFrozenRows(1);
    config.widths.forEach(function (width, i) {
      sheet.setColumnWidth(i + 1, width);
    });
    if (config.wrapColumn) {
      sheet.getRange(1, config.wrapColumn, sheet.getMaxRows(), 1).setWrap(true);
    }
  }
  return sheet;
}

function timestamp_() {
  return Utilities.formatDate(new Date(), TIME_ZONE, 'yyyy-MM-dd HH:mm:ss');
}

// Stop text like "=SUM(...)" from being treated as a formula.
function clean_(value) {
  const text = String(value || '').trim();
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
