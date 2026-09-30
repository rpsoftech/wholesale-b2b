/** "Today, 01:49 pm" / "Yesterday, …" / "30 Sept 2026, …" — or "—" when empty. */
export function fmtWhen(value) {
  if (!value) return "—";
  const d = new Date(value);
  const today = new Date();
  const time = d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  if (d.toDateString() === today.toDateString()) return `Today, ${time}`;
  const y = new Date(today);
  y.setDate(today.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return `Yesterday, ${time}`;
  return `${d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}, ${time}`;
}
