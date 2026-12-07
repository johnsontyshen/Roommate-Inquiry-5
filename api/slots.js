const { buildSlots, TZ, todayISO } = require("../lib/slots");

module.exports = (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({ days: buildSlots(), timezone: TZ(), today: todayISO() });
};
