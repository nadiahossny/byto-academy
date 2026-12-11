/**
 * Lightweight email delivery helper using Resend's REST API (zero extra npm deps).
 * Set RESEND_API_KEY, EMAIL_FROM, and NEXT_PUBLIC_APP_URL in .env.local to send live emails.
 */

export interface SendEmailResult {
  sent: boolean;
  reason?: "unconfigured" | "provider_error";
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function getAppBaseUrl(requestUrl?: string): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  if (requestUrl) {
    try {
      return new URL(requestUrl).origin;
    } catch {
      // fall through
    }
  }
  return "http://localhost:3000";
}

export async function sendVerificationEmail(params: {
  to: string;
  nickname: string;
  verifyUrl: string;
}): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { sent: false, reason: "unconfigured" };
  }

  const from =
    process.env.EMAIL_FROM?.trim() || "Byto Academy <onboarding@resend.dev>";
  const safeName = escapeHtml(params.nickname || "Explorer");
  const safeUrl = escapeHtml(params.verifyUrl);

  const html = `
    <div style="font-family: Nunito, Segoe UI, Arial, sans-serif; background:#F3F8FE; padding:32px 16px; color:#0F2942;">
      <div style="max-width:520px; margin:0 auto; background:#FFFFFF; border:1.5px solid #CFE2FF; border-radius:24px; padding:32px;">
        <p style="font-size:14px; font-weight:800; color:#1565C0; margin:0 0 8px;">Byto Academy</p>
        <h1 style="font-size:24px; font-weight:800; margin:0 0 12px;">Hi, ${safeName}!</h1>
        <p style="font-size:16px; line-height:1.6; margin:0 0 24px;">
          Tap the button below to verify your email address for Byto Academy.
        </p>
        <p style="margin:0 0 24px;">
          <a href="${safeUrl}" style="display:inline-block; background:#1565C0; color:#FFFFFF; text-decoration:none; font-weight:800; font-size:16px; padding:12px 24px; border-radius:14px;">
            Verify my email
          </a>
        </p>
        <p style="font-size:13px; color:#475569; line-height:1.5; margin:0;">
          If the button does not work, copy this link into your browser:<br />
          <a href="${safeUrl}" style="color:#1565C0;">${safeUrl}</a>
        </p>
      </div>
    </div>
  `.trim();

  const text = `Hi, ${params.nickname || "Explorer"}!\n\nVerify your email address for Byto Academy by opening this link:\n${params.verifyUrl}\n`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject: "Verify your Byto Academy email",
        html,
        text,
      }),
    });
    if (!res.ok) {
      return { sent: false, reason: "provider_error" };
    }
    return { sent: true };
  } catch {
    return { sent: false, reason: "provider_error" };
  }
}
