// Viewing availability. Edit WEEKLY to change when viewings are offered.
// Keys are weekday numbers (0 = Sunday ... 6 = Saturday). Each window is [start, end) in 24h "HH:MM".
const WEEKLY = {
  0: [["10:00", "15:00"]],
  1: [["17:30", "20:00"]],
  2: [["17:30", "20:00"]],
  3: [["17:30", "20:00"]],
  4: [["17:30", "20:00"]],
  5: [["17:30", "20:00"]],
  6: [["10:00", "15:00"]],
};
const SLOT_MINUTES = 30;
const DAYS_OUT = 7;

const TZ = () => process.env.VIEWING_TZ || "America/New_York";

function nowParts() {
  const f = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ(), year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  });
  const p = Object.fromEntries(f.formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { y: +p.year, m: +p.month, d: +p.day };
}

const pad = (n) => String(n).padStart(2, "0");
const toMin = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
const fmtTime = (min) => {
  const h = Math.floor(min / 60), m = min % 60, ap = h >= 12 ? "PM" : "AM";
  return `${((h + 11) % 12) + 1}:${pad(m)} ${ap}`;
};

function dateLabel(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    timeZone: "UTC", weekday: "long", month: "short", day: "numeric",
  });
}

// Returns [{date, label, slots:[{id, label}]}] for tomorrow .. DAYS_OUT days from today.
function buildSlots() {
  const { y, m, d } = nowParts();
  const days = [];
  for (let i = 1; i <= DAYS_OUT; i++) {
    const dt = new Date(Date.UTC(y, m - 1, d + i));
    const iso = `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
    const slots = [];
    for (const [s, e] of WEEKLY[dt.getUTCDay()] || []) {
      for (let t = toMin(s); t + SLOT_MINUTES <= toMin(e); t += SLOT_MINUTES) {
        slots.push({ id: `${iso}T${pad(Math.floor(t / 60))}:${pad(t % 60)}`, label: `${fmtTime(t)} – ${fmtTime(t + SLOT_MINUTES)}` });
      }
    }
    if (slots.length) days.push({ date: iso, label: dateLabel(iso), slots });
  }
  return days;
}

function slotLookup() {
  const map = new Map();
  for (const day of buildSlots()) for (const s of day.slots) map.set(s.id, `${day.label}, ${s.label}`);
  return map;
}

function todayISO() { const { y, m, d } = nowParts(); return `${y}-${pad(m)}-${pad(d)}`; }

module.exports = { buildSlots, slotLookup, dateLabel, fmtTime, toMin, todayISO, TZ };
