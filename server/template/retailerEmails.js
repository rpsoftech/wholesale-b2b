/**
 * Branded transactional email builders for the retailer onboarding + KYC flow.
 * Each export returns { subject, html } ready to pass to sendEmail().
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
              <div style="font-size:20px;font-weight:700;color:#f5d77a;letter-spacing:.5px;">${BRAND}</div>
              <div style="font-size:11px;color:#94a3b8;text-transform:uppercase;letter-spacing:2px;margin-top:2px;">
                Wholesale Jewellery
              </div>
            </td>
          </tr>
          <tr><td style="padding:32px;">
            <h1 style="margin:0 0 14px;font-size:20px;color:#0f172a;">${title}</h1>
            ${bodyHtml}
          </td></tr>
          <tr>
            <td style="padding:20px 32px;background:#f8fafc;border-top:1px solid #eef1f6;">
              <p style="margin:0;font-size:11px;color:#94a3b8;line-height:1.6;">
                This is an automated message from ${BRAND}. If you did not expect this email,
                please ignore it or contact our support desk.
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
      border-radius:8px;font-size:13px;color:#475569;">${text}</div>`;
}

// Reviewer notes are typed by admins — never inject them as raw HTML.
const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/* ───────────────────────── Email verification ───────────────────────── */
export function verificationEmail({ name, url }) {
  return {
    subject: `Verify your ${BRAND} retailer account`,
    html: shell(
      "Confirm your email address",
      `<p style="font-size:14px;color:#475569;line-height:1.7;">
         Hi ${name || "there"},<br/><br/>
         Welcome to ${BRAND}. Please confirm your email address to activate your
         retailer account and continue to KYC document upload.
       </p>
       <p style="margin:22px 0;">${button("Verify Email Address", url)}</p>
       <p style="font-size:12px;color:#94a3b8;">
         This link expires in 24 hours. If the button does not work, paste this URL
         into your browser:<br/><span style="color:#64748b;word-break:break-all;">${url}</span>
       </p>`
    ),
  };
}

/* ───────────────────────── Login OTP ───────────────────────── */
export function loginOtpEmail({ name, otp }) {
  return {
    subject: `Your ${BRAND} login code`,
    html: shell(
      "Your login verification code",
      `<p style="font-size:14px;color:#475569;line-height:1.7;">
         Hi ${name || "there"}, use the code below to complete your sign-in.
       </p>
       <div style="margin:20px 0;text-align:center;">
         <span style="display:inline-block;font-size:30px;font-weight:700;letter-spacing:10px;
           color:#0f172a;background:#f1f5f9;padding:14px 24px;border-radius:12px;">${otp}</span>
       </div>
       <p style="font-size:12px;color:#94a3b8;">
         This code expires in 10 minutes. Never share it with anyone.
       </p>`
    ),
  };
}

/* ───────────────────────── Password reset ───────────────────────── */
export function passwordResetEmail({ name, url }) {
  return {
    subject: `Reset your ${BRAND} password`,
    html: shell(
      "Reset your password",
      `<p style="font-size:14px;color:#475569;line-height:1.7;">
         Hi ${name || "there"}, we received a request to reset your password.
       </p>
       <p style="margin:22px 0;">${button("Reset Password", url)}</p>
       <p style="font-size:12px;color:#94a3b8;">
         This link expires in 30 minutes. If you did not request this, ignore this email.
       </p>`
    ),
  };
}

/* ───────────────────────── Account created by admin ───────────────────────── */
export function retailerWelcomeByAdminEmail({ name, email, password, loginUrl }) {
  return {
    subject: `Your ${BRAND} retailer account & login details`,
    html: shell(
      "Welcome to RP Gold",
      `<p style="font-size:14px;color:#475569;line-height:1.7;">
         Hi ${name || "there"},<br/><br/>
         Our team has created a ${BRAND} retailer account for you. Your email is
         already verified — sign in with the credentials below.
       </p>
       <div style="margin:18px 0;padding:16px 18px;background:#f8fafc;border:1px solid #e7eaf1;border-radius:12px;">
         <div style="font-size:11px;text-transform:uppercase;letter-spacing:1.5px;color:#94a3b8;margin-bottom:8px;">
           Your login details
         </div>
         <table role="presentation" cellpadding="0" cellspacing="0" style="font-size:14px;color:#0f172a;">
           <tr>
             <td style="padding:3px 14px 3px 0;color:#64748b;">Email</td>
             <td style="padding:3px 0;font-weight:600;">${email}</td>
           </tr>
           <tr>
             <td style="padding:3px 14px 3px 0;color:#64748b;">Password</td>
             <td style="padding:3px 0;font-weight:600;font-family:monospace;">${password}</td>
           </tr>
         </table>
       </div>
       ${loginUrl ? `<p style="margin:18px 0;">${button("Sign in to your account", loginUrl)}</p>` : ""}
       ${infoBox(
         "For your security, please change this password after your first sign-in. Then upload your KYC documents to get your account approved."
       )}`
    ),
  };
}

/* ───────────────────────── Account reinstated ───────────────────────── */
export function retailerReinstatedEmail({ name, approved }) {
  return {
    subject: `${BRAND} — Your account has been reinstated`,
    html: shell(
      "Your account is active again",
      `<p style="font-size:14px;color:#475569;line-height:1.7;">
         Hi ${name || "there"},<br/><br/>
         Good news — our team has reinstated your ${BRAND} retailer account.
       </p>
       ${infoBox(
         approved
           ? "Your account is fully active again — sign in to continue."
           : "Your account is back in review. Sign in and complete your KYC documents to get approved.",
         "#15803d"
       )}`
    ),
  };
}

/* ───────────────────────── KYC submitted ───────────────────────── */
export function kycSubmittedEmail({ name }) {
  return {
    subject: `${BRAND} — KYC submitted, pending approval`,
    html: shell(
      "KYC documents received",
      `<p style="font-size:14px;color:#475569;line-height:1.7;">
         Hi ${name || "there"},<br/><br/>
         Thank you — your KYC documents have been submitted successfully.
       </p>
       ${infoBox(
         "<strong>Status: Pending Approval.</strong> Our team reviews submissions within 24 working hours. You will receive an email the moment a decision is made."
       )}
       <p style="font-size:13px;color:#64748b;">
         You can log in any time to track your current KYC status.
       </p>`
    ),
  };
}

/* ───────────────────────── KYC approved ───────────────────────── */
export function kycApprovedEmail({ name }) {
  return {
    subject: `${BRAND} — Your account is approved 🎉`,
    html: shell(
      "Your retailer account is approved",
      `<p style="font-size:14px;color:#475569;line-height:1.7;">
         Hi ${name || "there"},<br/><br/>
         Great news — your KYC has been verified and your ${BRAND} retailer
         account is now <strong style="color:#15803d;">Approved</strong>.
       </p>
       ${infoBox(
         "You now have full access to the wholesale catalogue, live rates and the enquiry desk.",
         "#15803d"
       )}`
    ),
  };
}

/* ───────────────────────── KYC rejected ───────────────────────── */
export function kycRejectedEmail({ name, reason }) {
  return {
    subject: `${BRAND} — KYC review update`,
    html: shell(
      "KYC could not be approved",
      `<p style="font-size:14px;color:#475569;line-height:1.7;">
         Hi ${name || "there"},<br/><br/>
         After review, we were unable to approve your KYC submission.
       </p>
       ${infoBox(
         `<strong>Reason:</strong> ${esc(reason) || "Not specified."}`,
         "#dc2626"
       )}
       <p style="font-size:13px;color:#64748b;">
         If you believe this is a mistake, please contact our support desk.
       </p>`
    ),
  };
}

/* ───────────────────────── KYC resubmission required ───────────────────────── */
export function kycResubmitEmail({ name, reason }) {
  return {
    subject: `${BRAND} — Action needed: re-upload KYC documents`,
    html: shell(
      "Re-upload required",
      `<p style="font-size:14px;color:#475569;line-height:1.7;">
         Hi ${name || "there"},<br/><br/>
         We need you to re-upload one or more KYC documents before we can
         approve your account.
       </p>
       ${infoBox(
         `<strong>What to fix:</strong> ${esc(reason) || "Please re-check your documents and upload clear copies."}`,
         "#d97706"
       )}
       <p style="font-size:13px;color:#64748b;">
         Log in to your account, upload the corrected documents and submit again.
       </p>`
    ),
  };
}

/* ───────────────────────── Account suspended ───────────────────────── */
export function retailerSuspendedEmail({ name, reason }) {
  return {
    subject: `${BRAND} — Your account has been suspended`,
    html: shell(
      "Your account is on hold",
      `<p style="font-size:14px;color:#475569;line-height:1.7;">
         Hi ${esc(name) || "there"},<br/><br/>
         Your ${BRAND} retailer account has been suspended, so you can't sign in or raise enquiries for now.
       </p>
       ${reason ? infoBox(`<strong>Reason:</strong> ${esc(reason)}`, "#dc2626") : ""}
       <p style="font-size:13px;color:#64748b;">
         If you think this is a mistake, please contact our trade desk.
       </p>`
    ),
  };
}
