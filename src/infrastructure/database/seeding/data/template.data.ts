import { NOTIFICATION_EVENT_MAP, NotificationChannel } from "@/common";

export interface NotificationTemplateSeed {
  event_key: string;
  channel: NotificationChannel;
  title?: string;
  subject?: string;
  body: string;
  ctaText?: string;
  ctaUrl?: string;
  variables?: Record<string, string>;
}

const toTitle = (value: string) => {
  const eventSegment = value.split(".").pop() ?? value;
  return eventSegment
    .split("_")
    .map(part => (part ? part[0].toUpperCase() + part.slice(1) : part))
    .join(" ");
};

const templateMap = new Map<string, NotificationTemplateSeed>();

const looksLikeHtml = (value: string) => /<\/?[a-z][\s\S]*>/i.test(value);

const toEmailHtml = (params: {
  title: string;
  body: string;
  ctaText?: string;
  ctaUrl?: string;
}) => {
  if (looksLikeHtml(params.body)) return params.body;

  const bodyHtml = params.body
    .split("\n")
    .map(line => line.trim())
    .filter(Boolean)
    .join("<br />");

  const cta =
    params.ctaText && params.ctaUrl
      ? `<div style="margin:20px 0;"><a href="${params.ctaUrl}" style="background:#0f172a;color:#fff;padding:12px 18px;border-radius:6px;display:inline-block;font-weight:600;text-decoration:none">${params.ctaText}</a></div>`
      : "";

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${params.title}</title>
  <style>
    body { background:#f5f7fb; margin:0; padding:24px; font-family: Arial, Helvetica, sans-serif; color:#0f172a; }
    .container { max-width:600px; margin:0 auto; background:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 8px 30px rgba(15,23,42,0.08); }
    .header { padding:24px 28px; border-bottom:1px solid #e2e8f0; font-size:18px; font-weight:700; }
    .content { padding:24px 28px; line-height:1.6; color:#334155; font-size:14px; }
    .footer { padding:18px 28px; background:#f8fafc; color:#64748b; font-size:12px; }
  </style>
</head>
<body>
  <table width="100%" cellpadding="0" cellspacing="0">
    <tr><td align="center">
      <table class="container" width="100%" cellpadding="0" cellspacing="0">
        <tr><td class="header">${params.title}</td></tr>
        <tr><td class="content">${bodyHtml}${cta}</td></tr>
        <tr><td class="footer">This is an automated message. If you did not request this, you can ignore it.</td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
};

for (const [eventKey, definition] of Object.entries(NOTIFICATION_EVENT_MAP)) {
  const title = toTitle(eventKey);
  for (const channel of definition.defaultChannels) {
    const key = `${eventKey}:${channel}`;
    if (templateMap.has(key)) continue;

    const isEmail = channel === NotificationChannel.EMAIL;
    const description =
      definition.description ?? `You have a new ${title} notification.`;
    templateMap.set(key, {
      event_key: eventKey,
      channel,
      title: isEmail ? undefined : title,
      subject: isEmail ? `${title}` : undefined,
      body: isEmail
        ? toEmailHtml({
            title,
            body: `Hello,\n${description}`,
          })
        : description,
      variables: {},
    });
  }
}

const upsertTemplate = (seed: NotificationTemplateSeed) => {
  const key = `${seed.event_key}:${seed.channel}`;
  templateMap.set(key, seed);
};

const otpVariables = {
  otp_code: "One-time code",
  otp_reference: "OTP reference",
  expiry_minutes: "Expiry in minutes",
};

upsertTemplate({
  event_key: "auth.email_verification",
  channel: NotificationChannel.EMAIL,
  subject: "Verify your email",
  body: toEmailHtml({
    title: "Verify your email",
    body:
      "Your verification code is {otp_code}. It expires in {expiry_minutes} minutes.\n" +
      "If you did not request this, you can safely ignore this email.",
  }),
  variables: otpVariables,
});

upsertTemplate({
  event_key: "auth.login_otp",
  channel: NotificationChannel.EMAIL,
  subject: "Your login code",
  body: toEmailHtml({
    title: "Your login code",
    body:
      "Use this code to finish logging in: {otp_code}. It expires in {expiry_minutes} minutes.\n" +
      "If this wasn't you, please secure your account.",
  }),
  variables: otpVariables,
});

upsertTemplate({
  event_key: "auth.password_reset",
  channel: NotificationChannel.EMAIL,
  subject: "Reset your password",
  body: toEmailHtml({
    title: "Reset your password",
    body:
      "Use this code to reset your password: {otp_code}. It expires in {expiry_minutes} minutes.\n" +
      "If you didn't request a reset, you can ignore this message.",
  }),
  variables: otpVariables,
});

upsertTemplate({
  event_key: "subscription.invoice",
  channel: NotificationChannel.EMAIL,
  subject: "Your Elovot Subscription Receipt, {PLAN_NAME}",
  body: toEmailHtml({
    title: "Subscription Receipt",
    body: `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Subscription Receipt</title>
<style>.preheader{display:none!important}</style></head><body style="background:#f5f6f8;margin:0;padding:24px;">
<span class="preheader">Your ELOVOT payment receipt is available.</span><table width="100%"><tr><td align="center">
<table class="container" style="background:#fff;border-radius:8px;overflow:hidden;">
<tr><td style="padding:22px;"><img src="https://res.cloudinary.com/dpi9yfew9/image/upload/v1762708629/tenant_12345/IMAGE/user_abc789_757c5b9c82c37d43dc1315b9d1dd3a36c1a129c9.png" width="100"></td></tr>
<tr><td style="padding:28px 32px;">
<h1 style="font-size:18px;color:#0b2545">Subscription Receipt</h1>
<p style="color:#475569">Hi {FIRST_NAME}, thank you for your payment for the <b>{PLAN_NAME}</b> plan.</p>
<ul style="color:#475569;font-size:14px;line-height:1.6">
  <li><b>Amount Paid:</b> \u20A6{AMOUNT}</li>
  <li><b>Payment Method:</b> {METHOD}</li>
  <li><b>Date:</b> {DATE}</li>
</ul>
<p style="margin-top:12px;color:#475569">If you need a downloadable invoice, click below.</p>
<a href="{REVIEW_URL}" style="background:#2B1B5B;color:#fff;padding:12px 18px;border-radius:6px;display:inline-block;font-weight:600">View Receipt</a>
</td></tr>
<tr><td style="background:#e5eaf2;padding:18px 32px;color:#6b7280">Billing questions: <a href="mailto:billing@emro.com">billing@elovot.com</a></td></tr>
</table></td></tr></table></body></html>`,
  }),
  variables: {
    FIRST_NAME: "First name",
    PLAN_NAME: "Plan name",
    AMOUNT: "Amount paid",
    METHOD: "Payment method",
    DATE: "Payment date",
    REVIEW_URL: "Receipt URL",
    UNSUBSCRIBE_LINK: "Unsubscribe link",
  },
});

upsertTemplate({
  event_key: "admin.invite",
  channel: NotificationChannel.EMAIL,
  subject: "You're invited to {APP_NAME} Admin",
  body: toEmailHtml({
    title: "Admin Invitation",
    body:
      "Hi {FULL_NAME},\n\n" +
      "You have been invited to join {APP_NAME} as {ROLE} by {INVITER_NAME}.\n\n" +
      "Your temporary password: {TEMP_PASSWORD}\n\n" +
      "Log in and change your password immediately.\n" +
      "If you did not expect this invite, you can ignore this email.",
  }),
  variables: {
    APP_NAME: "Application name",
    FULL_NAME: "Invited admin name",
    ROLE: "Admin role",
    INVITER_NAME: "Inviter name",
    TEMP_PASSWORD: "Temporary password",
  },
});

export const NOTIFICATION_TEMPLATE_SEEDS = Array.from(templateMap.values());
