import { Resend } from "resend";

const resendApiKey = process.env.RESEND_API_KEY || "re_placeholder_key";

export const resend = new Resend(resendApiKey);

export const RV_DEV_EMAILS = [
  process.env.RICKSNAP_EMAIL || "rick@rvstudio.site",
  process.env.VICTORBRAVO9ER_EMAIL || "victor@rvstudio.site",
];

export const RV_SENDER_EMAIL = process.env.RESEND_FROM_EMAIL || "R&V Studio <team@rvstudio.site>";
