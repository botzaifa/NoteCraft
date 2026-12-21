import { NextResponse } from "next/server";
import { renderContactEmail } from "@/lib/contact/email";
import {
  CONTACT_FROM_EMAIL,
  CONTACT_RECIPIENT_EMAIL,
  validateContactPayload,
} from "@/lib/contact/schema";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const parsed = validateContactPayload(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const { name, email, topic, message, company } = parsed.data;

  // Honeypot anti-spam check
  if (company.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Email delivery is not configured in this environment. You can email directly instead.",
      },
      { status: 503 }
    );
  }

  const { html, text } = renderContactEmail({ name, email, topic, message });

  const resendResponse = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: CONTACT_FROM_EMAIL,
      to: [CONTACT_RECIPIENT_EMAIL],
      reply_to: email,
      subject: `NoteCraft contact · ${topic} (${name})`,
      text,
      html,
    }),
  });

  if (!resendResponse.ok) {
    const errorBody = await resendResponse.text();
    console.error("Resend API error:", resendResponse.status, errorBody);
    return NextResponse.json(
      { error: "Failed to send message. Please try again later." },
      { status: 502 }
    );
  }

  return NextResponse.json({ ok: true });
}
