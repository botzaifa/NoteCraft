export type ContactEmailPayload = {
  name: string;
  email: string;
  topic: string;
  message: string;
};

const EMAIL_TITLE = "Message left on NoteCraft";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatTimestampIst(): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date());
}

function labelCell(label: string): string {
  return `<td style="padding:10px 0 4px;font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:600;letter-spacing:0.18em;text-transform:uppercase;color:#8c9bf0;">${escapeHtml(
    label
  )}</td>`;
}

function valueCell(value: string, isLink = false): string {
  const content = isLink
    ? `<a href="mailto:${escapeHtml(
        value
      )}" style="color:#e8eaf2;text-decoration:none;">${escapeHtml(value)}</a>`
    : escapeHtml(value);
  return `<td style="padding:0 0 14px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#e8eaf2;">${content}</td>`;
}

export function renderContactEmail(payload: ContactEmailPayload): {
  html: string;
  text: string;
} {
  const { name, email, topic, message } = payload;
  const timestamp = formatTimestampIst();
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br>");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${EMAIL_TITLE}</title>
</head>
<body style="margin:0;padding:0;background-color:#111111;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#111111;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" cellpadding="0" cellspacing="0" width="600" style="max-width:600px;width:100%;background-color:#0b0b0c;border:1px solid #2a2a2a;border-radius:12px;overflow:hidden;">
          <tr>
            <td style="padding:28px 32px 20px;border-bottom:1px solid #2a2a2a;background-color:#101012;">
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
                <tr>
                  <td style="font-family:Georgia,'Times New Roman',serif;font-size:24px;line-height:1.2;color:#f5f5f7;font-weight:500;">
                    ${EMAIL_TITLE}
                  </td>
                  <td align="right" style="font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#8c9bf0;white-space:nowrap;">
                    NoteCraft
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 32px 8px;">
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
                <tr><td colspan="2">${labelCell("Name")}</td></tr>
                <tr><td colspan="2">${valueCell(name)}</td></tr>
                <tr><td colspan="2">${labelCell("Email")}</td></tr>
                <tr><td colspan="2">${valueCell(email, true)}</td></tr>
                <tr><td colspan="2">${labelCell("Topic")}</td></tr>
                <tr><td colspan="2">${valueCell(topic)}</td></tr>
                <tr><td colspan="2">${labelCell("Received")}</td></tr>
                <tr><td colspan="2">${valueCell(timestamp)}</td></tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:8px 32px 28px;">
              <p style="margin:0 0 10px;font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:600;letter-spacing:0.18em;text-transform:uppercase;color:#8c9bf0;">Message</p>
              <div style="padding:18px 20px;border:1px solid #2a2a2a;border-radius:10px;background-color:#141416;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.65;color:#d8dce8;">
                ${safeMessage}
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:18px 32px 28px;border-top:1px solid #2a2a2a;background-color:#0f0f11;">
              <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.6;color:#8a8680;">
                Reply directly to this email to reach <span style="color:#e8eaf2;">${escapeHtml(
                  name
                )}</span> · Created by <a href="https://botzaifa.com" style="color:#8c9bf0;text-decoration:none;">botzaifa</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    EMAIL_TITLE,
    "NoteCraft · Created by botzaifa.com",
    "",
    `Name: ${name}`,
    `Email: ${email}`,
    `Topic: ${topic}`,
    `Received: ${timestamp}`,
    "",
    "Message:",
    message,
    "",
    `Reply directly to this email to reach ${name}.`,
  ].join("\n");

  return { html, text };
}
