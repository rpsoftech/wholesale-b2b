import { useEffect, useState } from "react";

// Trade-desk / showroom opening hours, judged in India time so a visitor in
// another timezone still sees the desk's real status.

export const DESK_HOURS = [
  { key: "weekday", day: "Mon — Fri", time: "11:00 AM — 7:30 PM", open: 11 * 60, close: 19 * 60 + 30 },
  { key: "sat", day: "Saturday", time: "11:00 AM — 6:00 PM", open: 11 * 60, close: 18 * 60 },
  { key: "sun", day: "Sunday", time: "By appointment", open: null, close: null },
];

function istNow() {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(new Date())
      .map((p) => [p.type, p.value])
  );
  return { weekday: parts.weekday, mins: Number(parts.hour) * 60 + Number(parts.minute) };
}

/** Which DESK_HOURS row applies today (India time). */
export function todayKey() {
  const { weekday } = istNow();
  if (weekday === "Sun") return "sun";
  if (weekday === "Sat") return "sat";
  return "weekday";
}

/** { open, label } — label is a short status line for badges. */
export function deskStatus() {
  const { mins } = istNow();
  const row = DESK_HOURS.find((h) => h.key === todayKey());
  if (row.open == null) return { open: false, label: "Sunday · by appointment" };
  if (mins >= row.open && mins < row.close) return { open: true, label: "Open now" };
  if (mins < row.open) return { open: false, label: "Opens 11:00 AM" };
  return { open: false, label: "Closed for today" };
}

/** Live desk status, re-checked every minute. */
export function useDeskStatus() {
  const [status, setStatus] = useState(deskStatus);
  useEffect(() => {
    const id = setInterval(() => setStatus(deskStatus()), 60_000);
    return () => clearInterval(id);
  }, []);
  return status;
}
