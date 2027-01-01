// The week of a house: on which day something happens, what is next, what is over, and one of them as an entry for a calendar. All hours are
// hours of the place itself (week.zone), wherever the visitor is. It asks nobody for the time or the position. In Node: require('./week.js').
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.HouseWeek = make(); })(typeof self === 'undefined' ? this : self, function () {
  'use strict';
  const DAY = 864e5, two = n => String(n).padStart(2, '0');
  // what a clock on the wall of the place shows at the moment t, written as if it were UTC
  function wall(t, zone) { const p = {}; for (const x of new Intl.DateTimeFormat('en-GB', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(t)) p[x.type] = +x.value; return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second); }
  // the moment when that clock shows the given day and hour; looked up twice, because the offset may change on that very day
  function moment(w, zone) { let t = w - (wall(w, zone) - w); t = w - (wall(t, zone) - t); return t; }
  const midnight = (now, zone) => Math.floor(wall(now, zone) / DAY) * DAY, weekday = d => (new Date(d).getUTCDay() + 6) % 7 + 1;
  // seven days from Monday; offset 1 is the next week. date: midnight as if in UTC, only for writing it out
  function days(week, now = Date.now(), offset = 0) {
    const zone = week.zone, today = midnight(now, zone), monday = today - (weekday(today) - 1) * DAY + offset * 7 * DAY;
    return Array.from({ length: 7 }, (_, i) => { const date = monday + i * DAY; return { day: i + 1, date, today: date === today, past: date < today, events: week.events.map((event, index) => ({ event, index })).filter(x => x.event.day === i + 1).sort((a, b) => a.event.at < b.event.at ? -1 : a.event.at > b.event.at ? 1 : a.index - b.index).map(({ event, index }) => { const [h, m] = event.at.split(':').map(Number), start = moment(date + (h * 60 + m) * 6e4, zone), end = start + (event.minutes || 60) * 6e4; return { event, index, date, start, end, past: end <= now, now: start <= now && now < end }; }) }; });
  }
  const today = (week, now = Date.now()) => days(week, now).find(d => d.today);
  const next = (week, now = Date.now()) => [...days(week, now), ...days(week, now, 1)].flatMap(d => d.events).filter(e => !e.past).sort((a, b) => a.start - b.start)[0] || null;
  const stamp = t => { const d = new Date(t); return `${d.getUTCFullYear()}${two(d.getUTCMonth() + 1)}${two(d.getUTCDate())}T${two(d.getUTCHours())}${two(d.getUTCMinutes())}00Z`; };
  // one occasion as a calendar file. The hour is written in UTC, so every calendar shows the right moment without knowing the zone
  function ics(e, { title, place = '', text = '', url = '', now = Date.now() }) {
    const esc = s => String(s).replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1'), enc = new TextEncoder;
    const fold = line => { let out = '', n = 0; for (const c of line) { const b = enc.encode(c).length; if (n + b > 74) { out += '\r\n '; n = 1; } out += c; n += b; } return out; };
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//PANIS MELLEUS//EN', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', `UID:${stamp(e.start)}-${e.index}@panis-melleus.invalid`, `DTSTAMP:${stamp(now)}`, `DTSTART:${stamp(e.start)}`, `DTEND:${stamp(e.end)}`, `SUMMARY:${esc(title)}`, place && `LOCATION:${esc(place)}`, text && `DESCRIPTION:${esc(text)}`, url && `URL:${url}`, 'END:VEVENT', 'END:VCALENDAR'].filter(Boolean).map(fold).join('\r\n') + '\r\n';
  }
  return { days, today, next, ics, wall, moment, weekday, DAY };
});
