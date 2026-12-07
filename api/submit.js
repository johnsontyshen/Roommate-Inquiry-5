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

  const inSchool = b.inSchool, working = b.working, visa = b.visa;
  if (!["yes", "no"].includes(inSchool) || !["yes", "no"].includes(working) || !["yes", "no"].includes(visa))
    return fail(res, "Please answer the school, work and visa questions.");

  const school = yn(inSchool) ? { name: clean(b.schoolName), end: clean(b.studyEnd, 20) } : null;
  if (school && (!school.name || !/^\d{4}-\d{2}-\d{2}$/.test(school.end))) return fail(res, "Please give your school and study end date.");
  const job = yn(working) ? { where: clean(b.workPlace), howLong: clean(b.workDuration) } : null;
  if (job && (!job.where || !job.howLong)) return fail(res, "Please give your employer and how long you've worked there.");

  const qa = (Array.isArray(b.qa) ? b.qa : []).slice(0, 20).map((x) => ({
    q: clean(x && x.q, 600), a: clean(x && x.a, 1500), unanswered: !!(x && x.unanswered),
  })).filter((x) => x.q);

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
    if (!custom.length) return fail(res, "Please select at least one viewing time or enter a custom window.");
  }

  const fullName = `${first} ${last}`;
  const subject = `5-Roommate-Inquiry-${fullName}`;
  const customText = custom.map((w) => `${dateLabel(w.date)}, ${fmtTime(toMin(w.start))} – ${fmtTime(toMin(w.end))}`);
  const slotText = picked.map((id) => lookup.get(id));
  const schoolT = school ? `Yes — ${school.name}, study ends ${dateLabel(school.end)} (${school.end})` : "No";
  const jobT = job ? `Yes — ${job.where}, for ${job.howLong}` : "No";
  const visaT = yn(visa) ? "Yes" : "No";

  const text = [
    `Roommate inquiry from ${fullName}`, "",
    `Name: ${fullName}`, `In school: ${schoolT}`, `Working: ${jobT}`, `On Work/Travel visa: ${visaT}`, "",
    "QUESTIONS & ANSWERS",
    ...(qa.length ? qa.flatMap((x) => [`Q: ${x.q}`, `A: ${x.a || "(no answer)"}${x.unanswered ? "  [NEEDS OWNER FOLLOW-UP]" : ""}`, ""]) : ["(none)", ""]),
    picked.length ? "AVAILABLE VIEWING SLOTS (all that work)" : "NO LISTED SLOT WORKED — CUSTOM WINDOWS",
    ...(picked.length ? slotText : customText).map((s) => `- ${s}`),
  ].join("\n");

  const row = (k, v) => `<tr><td style="padding:6px 12px;font-weight:600;vertical-align:top">${k}</td><td style="padding:6px 12px">${esc(v)}</td></tr>`;
  const html = `<div style="font-family:Arial,sans-serif;max-width:640px">
<h2>Roommate inquiry: ${esc(fullName)}</h2>
<table style="border-collapse:collapse">${row("Name", fullName)}${row("In school", schoolT)}${row("Working", jobT)}${row("Work/Travel visa", visaT)}</table>
<h3>Questions &amp; answers</h3>
${qa.length ? qa.map((x) => `<p><b>Q:</b> ${esc(x.q)}<br><b>A:</b> ${esc(x.a || "(no answer)")}${x.unanswered ? ' <span style="color:#b00020"><b>[needs your follow-up]</b></span>' : ""}</p>`).join("") : "<p>(none)</p>"}
<h3>${picked.length ? "Viewing slots that work (all selected)" : "No listed slot worked — custom windows"}</h3>
<ul>${(picked.length ? slotText : customText).map((s) => `<li>${esc(s)}</li>`).join("")}</ul></div>`;

  const user = process.env.GMAIL_USER || "3280fifthave@gmail.com";
  if (!process.env.GMAIL_APP_PASSWORD) return res.status(500).json({ error: "Email is not configured." });
  try {
    const t = nodemailer.createTransport({ service: "gmail", auth: { user, pass: process.env.GMAIL_APP_PASSWORD } });
    await t.sendMail({ from: user, to: "3280fifthave@gmail.com", subject, text, html });
    res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(502).json({ error: "Couldn't send your inquiry. Please try again." });
  }
};
