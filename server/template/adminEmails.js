/**
 * Branded transactional email builders for the admin console (login OTP,
 * password reset, etc). Each export returns { subject, html } ready to pass
 * to sendEmail(). Mirrors the visual language of retailerEmails.js with a
 * subtle "Admin Console" badge in the masthead.
 */

const BRAND = "RP Gold";
const ACCENT = "#b8860b";

function shell(title, bodyHtml) {
  return `
  <div style="margin:0;padding:24px 0;background:#f4f6fb;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr><td align="center">
        <table role="presentation" width="560" cellpadding="0" cellspacing="0"
          style="width:560px;max-width:92%;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e7eaf1;">
          <tr>
            <td style="background:linear-gradient(135deg,#0f172a,#1e293b);padding:26px 32px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td>
                    <div style="font-size:20px;font-weight:700;color:#f5d77a;letter-spacing:.5px;">${BRAND}</div>
                    <div style="font-size:11px;color:#94a3b8;text-transform:uppercase;letter-spacing:2px;margin-top:2px;">
                      Wholesale Jewellery
                    </div>
                  </td>
                  <td align="right" valign="top">
                    <span style="display:inline-block;background:rgba(245,215,122,0.12);color:#f5d77a;
                      font-size:10px;font-weight:600;letter-spacing:1.5px;text-transform:uppercase;
                      padding:5px 10px;border-radius:999px;border:1px solid rgba(245,215,122,0.35);">
                      Admin Console
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr><td style="padding:32px;">
            <h1 style="margin:0 0 14px;font-size:20px;color:#0f172a;">${title}</h1>
            ${bodyHtml}
          </td></tr>
          <tr>
            <td style="padding:20px 32px;background:#f8fafc;border-top:1px solid #eef1f6;">
              <p style="margin:0;font-size:11px;color:#94a3b8;line-height:1.6;">
                This is an automated message from the ${BRAND} admin console.
                If you did not expect this email, please ignore it or contact
                your system administrator.
              </p>
            </td>
          </tr>
        </table>
      </td></tr>
    </table>
  </div>`;
}

function button(label, url) {
  return `
    <a href="${url}" style="display:inline-block;background:${ACCENT};color:#ffffff;
      text-decoration:none;font-weight:600;font-size:14px;padding:12px 26px;border-radius:10px;">
      ${label}
    </a>`;
}

function infoBox(text, color = ACCENT) {
  return `
    <div style="margin:16px 0;padding:12px 16px;background:#fbf6e9;border-left:3px solid ${color};
      border-radius:8px;font-size:13px;color:#475569;line-height:1.6;">${text}</div>`;
}

/* ───────────────────────── Admin login OTP ───────────────────────── */
export function adminLoginOtpEmail({ name, otp }) {
  return {
    subject: `Your ${BRAND} admin login code`,
    html: shell(
      "Your admin sign-in code",
      `<p style="font-size:14px;color:#475569;line-height:1.7;">
         Hi ${name || "Admin"},<br/><br/>
         Use the verification code below to complete your sign-in to the
         ${BRAND} admin console.
       </p>

       <div style="margin:24px 0;text-align:center;">
         <span style="display:inline-block;font-size:30px;font-weight:700;letter-spacing:10px;
           color:#0f172a;background:#f1f5f9;padding:14px 24px;border-radius:12px;
           border:1px solid #e2e8f0;font-family:'SF Mono',Menlo,Consolas,monospace;">${otp}</span>
       </div>

       <p style="font-size:13px;color:#64748b;line-height:1.7;text-align:center;margin:0;">
         This code expires in <strong>10 minutes</strong>.
       </p>

       ${infoBox(
         "<strong>Security tip:</strong> Never share this code with anyone. The ${BRAND} team will never ask you for it over phone, chat or email.".replace(
           "${BRAND}",
           BRAND
         ),
         "#dc2626"
       )}

       <p style="font-size:12px;color:#94a3b8;line-height:1.6;margin:18px 0 0;">
         If you did not attempt to sign in, please change your password
         immediately and notify your system administrator.
       </p>`
    ),
  };
}

/* ───────────────────────── Admin password reset ───────────────────────── */
export function adminPasswordResetEmail({ name, url }) {
  return {
    subject: `Reset your ${BRAND} admin password`,
    html: shell(
      "Reset your admin password",
      `<p style="font-size:14px;color:#475569;line-height:1.7;">
         Hi ${name || "Admin"},<br/><br/>
         We received a request to reset the password for your ${BRAND} admin
         account. Click the button below to choose a new password.
       </p>

       <p style="margin:24px 0;">${button("Reset Password", url)}</p>

       <p style="font-size:12px;color:#94a3b8;line-height:1.7;">
         This link expires in <strong>30 minutes</strong>. If the button does
         not work, paste this URL into your browser:<br/>
         <span style="color:#64748b;word-break:break-all;">${url}</span>
       </p>

       ${infoBox(
         "If you did not request a password reset, you can safely ignore this email — your password will remain unchanged.",
         "#64748b"
       )}`
    ),
  };
}
