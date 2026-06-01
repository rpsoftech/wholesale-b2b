import axios from "axios";

const API_URL =
  process.env.WHATSAPP_API_URL || "https://whatsapp.rpso.in/v1/send_message";
const API_TOKEN = process.env.WHATSAPP_API_TOKEN;

export function isWhatsappApiConfigured() {
  return Boolean(API_TOKEN);
}

// Strip everything except digits — the upstream API expects E.164 without '+'.
function normalizeNumbers(input) {
  const arr = Array.isArray(input) ? input : [input];
  return [
    ...new Set(
      arr
        .map((n) => String(n ?? "").replace(/\D/g, ""))
        .filter((n) => n.length >= 10)
    ),
  ];
}

/**
 * Send a plain-text WhatsApp message via the rpso.in gateway.
 *
 * Always resolves — never throws. Caller decides what to do with the result
 * (logging, retrying, surfacing to the user). This keeps WhatsApp side-effects
 * from breaking core flows (enquiry create, etc.).
 *
 * @param {object} params
 * @param {string|string[]} params.to   one or more recipient numbers
 * @param {string}          params.msg  message body
 * @returns {Promise<{success: boolean, skipped?: boolean, reason?: string, status?: number, data?: any, error?: any}>}
 */
export async function sendWhatsappMessage({ to, msg }) {
  if (!API_TOKEN) {
    console.warn("[whatsapp] WHATSAPP_API_TOKEN not set — skipping send");
    return { success: false, skipped: true, reason: "not_configured" };
  }

  const numbers = normalizeNumbers(to);
  const body = String(msg ?? "").trim();
  if (!numbers.length || !body) {
    return { success: false, skipped: true, reason: "invalid_payload" };
  }

  try {
    const res = await axios.post(
      API_URL,
      { to: numbers, msg: body },
      {
        headers: {
          "Content-Type": "application/json",
          token: API_TOKEN,
        },
        timeout: 10_000,
      }
    );
    return { success: true, status: res.status, data: res.data };
  } catch (err) {
    const status = err?.response?.status;
    const data = err?.response?.data;
    console.error(
      "[whatsapp] send failed:",
      status || "-",
      data || err.message
    );
    return { success: false, status, error: data || err.message };
  }
}
