const nodemailer = require("nodemailer");
const { slotLookup, dateLabel, fmtTime, toMin, todayISO } = require("../lib/slots");

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const clean = (s, n = 200) => String(s ?? "").replace(/[\r\n\t]+/g, " ").trim().slice(0, n);
const yn = (v) => v === "yes";

function fail(res, msg) { return res.status(400).json({ error: msg }); }

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const b = req.body || {};
  if (b.website) return res.status(200).json({ ok: true }); // honeypot

  const first = clean(b.firstName, 60), last = clean(b.lastName, 60);
  if (!first || !last) return fail(res, "First and last name are required.");

  const email = clean(b.email, 120);
  if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email)) return fail(res, "Please enter a valid email address.");

  const moveIn = clean(b.moveIn, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(moveIn) || moveIn < todayISO()) return fail(res, "Please enter a move-in date that is today or later.");
  const months = Number(b.stayMonths);
  if (!Number.isInteger(months) || months < 1 || months > 60) return fail(res, "Please enter your length of stay in months (1-60).");
  const shortStay = months < 6;

  const inSchool = b.inSchool, working = b.working, visa = b.visa;
  if (!["yes", "no"].includes(inSchool) || !["yes", "no"].includes(working) || !["yes", "no"].includes(visa))
    return fail(res, "Please answer the school, work and visa questions.");

  const school = yn(inSchool) ? { name: clean(b.schoolName), end: clean(b.studyEnd, 20) } : null;
  if (school && (!school.name || !/^\d{4}-\d{2}-\d{2}$/.test(school.end))) return fail(res, "Please give your school and study end date.");
  const job = yn(working) ? { where: clean(b.workPlace), howLong: clean(b.workDuration) } : null;
  if (job && (!job.where || !job.howLong)) return fail(res, "Please give your employer and how long you've worked there.");

  const questions = String(b.questions ?? "").replace(/\r\n/g, "\n").trim().slice(0, 2000);

  // Viewing times (validated against server-generated slots)
  const lookup = slotLookup();
  const picked = (Array.isArray(b.slots) ? b.slots : []).filter((id) => lookup.has(id)).sort();
  let custom = [];
  if (!picked.length) {
    const today = todayISO();
    custom = (Array.isArray(b.customWindows) ? b.customWindows : []).slice(0, 3).map((w) => ({
      date: clean(w && w.date, 10), start: clean(w && w.start, 5), end: clean(w && w.end, 5),
    })).filter((w) => w.date || w.start || w.end);
    for (const w of custom) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(w.date) || !/^\d{2}:\d{2}$/.test(w.start) || !/^\d{2}:\d{2}$/.test(w.end) ||
          w.date <= today || toMin(w.end) <= toMin(w.start))
        return fail(res, "Each custom time window needs a future date and an end time after the start time.");
    }
  }

  const fullName = `${first} ${last}`;
  const subject = `5-Roommate-Inquiry-${fullName}`;
  const customText = [...custom].sort((x, y) => (x.date + x.start).localeCompare(y.date + y.start)).map((w) => `${dateLabel(w.date)}, ${fmtTime(toMin(w.start))} – ${fmtTime(toMin(w.end))}`);
  const slotText = picked.map((id) => lookup.get(id));
  const schoolT = school ? `Yes — ${school.name}, study ends ${dateLabel(school.end)} (${school.end})` : "No";
  const jobT = job ? `Yes — ${job.where}, for ${job.howLong}` : "No";
  const visaT = yn(visa) ? "Yes" : "No";

  const qList = questions.split("\n").map((l) => l.replace(/^\s*(?:\d+[.)]|[-*•])\s*/, "").trim()).filter(Boolean);
  const timeList = picked.length ? slotText : customText;
  const noViewing = !picked.length && !custom.length;
  const timeTitle = noViewing ? "VIEWING TIMES (applicant did not request a viewing yet)" : picked.length ? "AVAILABLE VIEWING TIMES (applicant selected all that work)" : "CUSTOM VIEWING TIMES (none of the listed slots worked)";
  const info = [
    ["Name", fullName],
    ["Email", email],
    ["Desired move-in date", `${dateLabel(moveIn)}, ${moveIn.slice(0, 4)}`],
    ["Length of stay", `${months} month${months === 1 ? "" : "s"}${shortStay ? " — Note: the minimum length of stay is 6 months" : ""}`],
    ["Currently in school", schoolT],
    ["Currently working", jobT],
    ["On a Work & Travel visa", visaT],
  ];

  const numbered = (items) => items.map((s, i) => `  ${i + 1}. ${s}`);
  const text = [
    `ROOMMATE INQUIRY — ${fullName}`, "",
    "APPLICANT INFORMATION", ...numbered(info.map(([k, v]) => `${k}: ${v}`)), "",
    "QUESTIONS", ...(qList.length ? numbered(qList) : ["  (No questions submitted)"]), "",
    timeTitle, ...(noViewing ? ["  (No viewing times selected)"] : numbered(timeList)),
  ].join("\n");

  const h = (t) => `<h3 style="margin:24px 0 8px;padding-bottom:4px;border-bottom:2px solid #2f6f5e;color:#2f6f5e;font-size:15px;letter-spacing:.5px">${t}</h3>`;
  const ol = (items) => `<ol style="margin:0;padding-left:24px;line-height:1.6">${items.join("")}</ol>`;
  const html = `<div style="font-family:Arial,sans-serif;max-width:640px;color:#1f2933;font-size:15px">
<h2 style="margin:0 0 4px">Roommate inquiry — ${esc(fullName)}</h2>
<div style="color:#667085;font-size:13px">3280 East 5th Avenue</div>
${h("1. APPLICANT INFORMATION")}
${ol(info.map(([k, v]) => `<li><b>${k}:</b> ${esc(v)}</li>`))}
${h("2. QUESTIONS")}
${qList.length ? ol(qList.map((q) => `<li>${esc(q)}</li>`)) : "<p style=\"margin:0;color:#667085\">(No questions submitted)</p>"}
${h("3. " + esc(timeTitle))}
${noViewing ? "<p style=\"margin:0;color:#667085\">(No viewing times selected)</p>" : ol(timeList.map((s) => `<li>${esc(s)}</li>`))}
</div>`;

  const user = process.env.GMAIL_USER || "3280fifthave@gmail.com";
  if (!process.env.GMAIL_APP_PASSWORD) return res.status(500).json({ error: "Email is not configured." });
  try {
    const t = nodemailer.createTransport({ service: "gmail", auth: { user, pass: process.env.GMAIL_APP_PASSWORD } });
    await t.sendMail({ from: user, to: "3280fifthave@gmail.com", replyTo: `"${fullName.replace(/"/g, "")}" <${email}>`, subject, text, html });
    res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(502).json({ error: "Couldn't send your inquiry. Please try again." });
  }
};
