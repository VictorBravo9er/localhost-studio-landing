export const STUDIO_DEV_EMAILS = [
  "rupam.krishna999@gmail.com",
  "vikramjitborah@gmail.com",
  "hello@localhoststudio.app",
];

export const STUDIO_REPLY_TO_EMAIL = "hello@localhoststudio.app";

export const STUDIO_SENDER_EMAIL =
  Deno.env.get("RV_SENDER_EMAIL") || "onboarding@resend.dev";

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function renderStudioEmailHtml(params: {
  heading?: string;
  bodyHtml: string;
  footerNote?: string;
}): string {
  const headingBlock = params.heading
    ? `<h2 style="color: #4F4B42; margin-top: 0;">${escapeHtml(params.heading)}</h2>`
    : "";

  const footerBlock = params.footerNote
    ? `<p style="font-size: 12px; color: #787265; margin-top: 16px; text-align: center;">${params.footerNote}</p>`
    : "";

  return `
    <div style="font-family: sans-serif; background-color: #F2E7CB; padding: 32px; border-radius: 8px; color: #4F4B42;">
      <div style="background-color: #ffffff; padding: 24px; border-radius: 6px; border: 1px solid #9C9583;">
        ${headingBlock}
        ${params.bodyHtml}
      </div>
      ${footerBlock}
    </div>
  `;
}

export const STUDIO_EMAIL_SIGNATURE_HTML = `
  <br/><br/>
  <hr style="border: 0; border-top: 1px solid #C9C0A9; margin: 20px 0;" />
  <p style="margin: 0; font-size: 14px; font-weight: bold; color: #4F4B42;">Rupam Krishna Bharali &amp; Vikramjit Borah</p>
  <p style="margin: 0; font-size: 12px; color: #787265;">rupam.krishna999@gmail.com &bull; vikramjitborah@gmail.com</p>
  <p style="margin: 4px 0 0 0; font-size: 13px; color: #787265;">Partners &amp; Engineers &bull; LocalHost Studio (<a href="https://localhoststudio.app" style="color: #4F4B42;">localhoststudio.app</a>)</p>
`;

export async function sendResendEmail(params: {
  to: string[];
  replyTo?: string;
  subject: string;
  html: string;
}): Promise<{ emailId: string; simulated: boolean }> {
  const resendApiKey = Deno.env.get("RESEND_API_KEY");

  if (!resendApiKey) {
    const emailId = `simulated-${Date.now()}`;
    console.log(
      JSON.stringify({
        event: "resend_email_simulated",
        to: params.to,
        subject: params.subject,
        email_id: emailId,
      }),
    );
    return { emailId, simulated: true };
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${resendApiKey}`,
    },
    body: JSON.stringify({
      from: STUDIO_SENDER_EMAIL,
      to: params.to,
      ...(params.replyTo ? { replyTo: params.replyTo } : {}),
      subject: params.subject,
      html: params.html,
    }),
  });

  if (!res.ok) {
    let errorDetail = "";
    try {
      const errBody = await res.json();
      errorDetail =
        errBody?.message || errBody?.error || JSON.stringify(errBody);
    } catch {
      errorDetail = await res.text().catch(() => "");
    }
    throw new Error(
      `Resend email delivery failed (HTTP ${res.status})${errorDetail ? `: ${errorDetail}` : ""}`,
    );
  }

  const resData = await res.json().catch(() => ({}));
  return {
    emailId:
      typeof resData?.id === "string" ? resData.id : `resend-${Date.now()}`,
    simulated: false,
  };
}
