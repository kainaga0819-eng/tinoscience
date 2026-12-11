// tino science js. just plain javascript, nothing to install

// ===== MEETINGS SHEET LINK =====
// the "Upcoming meetings" table on the home page is built from this google sheet.
// to use a different sheet: in google sheets go to File > Share > Publish to web,
// pick the tab and "Comma-separated values (.csv)", then paste the link here.
const MEETINGS_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTyoOklGK0VzjOTQuVV7lbpvJhFLn9yobiJCXmnJeRiVyANXFLDC8ik9jDGoX_FTZbflEFUz15zhzla/pub?gid=0&single=true&output=csv';

// the sheet writes dates like "9/1" with no year. august to december count as
// FALL_YEAR, january to july as the year after. FALL_YEAR is the year the current
// school year started: this year from august on, last year before august
const NOW = new Date();
const FALL_YEAR = NOW.getMonth() >= 7 ? NOW.getFullYear() : NOW.getFullYear() - 1;   // getMonth() is 0-based, so 7 = august

// phone menu : the hamburger button opens and closes the links
const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');
if (navToggle && navLinks) {
  navToggle.addEventListener('click', function () {
    navLinks.classList.toggle('open');
    if (navLinks.classList.contains('open')) {
      navToggle.setAttribute('aria-expanded', 'true');
    } else {
      navToggle.setAttribute('aria-expanded', 'false');
    }
  });
}

// current page : find wich page we are on and mark that link in the menu
let currentFile = location.pathname.split('/').pop();
if (currentFile == '') {
  currentFile = 'index.html';   // the home page sometimes has no file name
}
const allNavLinks = document.querySelectorAll('.nav-links a');
for (let i = 0; i < allNavLinks.length; i++) {
  if (allNavLinks[i].getAttribute('href') === currentFile) {
    allNavLinks[i].setAttribute('aria-current', 'page');
  }
}

// footer year : so i dont have to change it every year
const yearSpots = document.querySelectorAll('[data-year]');
for (let i = 0; i < yearSpots.length; i++) {
  yearSpots[i].textContent = new Date().getFullYear();
}


// meetings : load the sheet, keep meetings from today through the next
// WEEKS_AHEAD weeks, and fill the table
const WEEKS_AHEAD = 3;
const meetingsBody = document.getElementById('meetings-body');
if (meetingsBody) {
  loadMeetings();
}

async function loadMeetings() {
  try {
    const response = await fetch(MEETINGS_CSV_URL, { cache: 'no-store' });
    if (!response.ok) throw new Error('sheet returned ' + response.status);
    const rows = parseCsv(await response.text());
    showMeetings(pickUpcoming(rows));
  } catch (error) {
    console.error('meetings:', error);
    showMessage('Meeting schedule unavailable. Check our Instagram for updates.');
  }
}

// turns csv text into a list of rows (each row is a list of cells).
// handles "quoted, cells", doubled "" quotes and line breaks inside quotes
function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') { inQuotes = false; }
      else { cell += ch; }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell); cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell !== '' || row.length > 0) { row.push(cell); rows.push(row); }
  return rows;
}

// finds the columns by their header names, so extra or moved columns are fine
function pickUpcoming(rows) {
  if (rows.length === 0) return [];
  const header = rows[0].map(function (h) { return h.trim().toLowerCase(); });
  const col = {
    date: header.indexOf('date'),
    time: header.indexOf('time'),
    location: header.indexOf('location'),
    topic: header.indexOf('meeting topic'),
    leads: header.indexOf('leads')
  };
  if (col.date === -1) throw new Error('no Date column in the sheet');

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const lastDay = new Date(today);
  lastDay.setDate(lastDay.getDate() + WEEKS_AHEAD * 7);

  const meetings = [];
  for (let r = 1; r < rows.length; r++) {
    const cells = rows[r];
    const get = function (i) { return i === -1 ? '' : (cells[i] || '').trim(); };
    const date = parseSheetDate(get(col.date));
    if (!date || date < today || date > lastDay) continue;   // skips empty, "-", bad, past and far off dates
    meetings.push({
      date: date,
      time: get(col.time),
      location: get(col.location),
      topic: get(col.topic),
      leads: get(col.leads)
    });
  }
  meetings.sort(function (a, b) { return a.date - b.date; });
  return meetings;
}

// "9/1" -> a date. august to december are FALL_YEAR, january to july the next year
function parseSheetDate(text) {
  const match = /^(\d{1,2})\/(\d{1,2})$/.exec(text);
  if (!match) return null;
  const month = Number(match[1]);
  const day = Number(match[2]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const year = month >= 8 ? FALL_YEAR : FALL_YEAR + 1;
  const date = new Date(year, month - 1, day);
  if (date.getMonth() !== month - 1) return null;   // catches dates like 2/31
  return date;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function showMeetings(meetings) {
  if (meetings.length === 0) {
    showMessage('No upcoming meetings in the next few weeks. Check back soon!');
    return;
  }
  meetingsBody.textContent = '';
  for (let i = 0; i < meetings.length; i++) {
    const m = meetings[i];
    const cells = [MONTHS[m.date.getMonth()] + ' ' + m.date.getDate(), m.time, m.location, m.topic, m.leads];
    const tr = document.createElement('tr');
    for (let c = 0; c < cells.length; c++) {
      const td = document.createElement('td');
      td.textContent = cells[c];   // textContent, so text from the sheet can't add html
      tr.appendChild(td);
    }
    meetingsBody.appendChild(tr);
  }
}

function showMessage(text) {
  meetingsBody.textContent = '';
  const tr = document.createElement('tr');
  const td = document.createElement('td');
  td.colSpan = 5;
  td.className = 'schedule-message';
  td.textContent = text;
  tr.appendChild(td);
  meetingsBody.appendChild(tr);
}
