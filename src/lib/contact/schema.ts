export const CONTACT_RECIPIENT_EMAIL = "workwithhuzi@gmail.com";
export const CONTACT_FROM_EMAIL =
  "NoteCraft Contact <pigeon@botzaifa.com>";

export const CONTACT_TOPICS = [
  "Bug or rendering issue",
  "Feature suggestion",
  "PDF style or LaTeX feedback",
  "General feedback",
  "Other",
] as const;

export type ContactTopic = (typeof CONTACT_TOPICS)[number];

export interface ContactFormData {
  name: string;
  email: string;
  topic: ContactTopic;
  message: string;
  company: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function resolveContactTopic(raw?: string | null): ContactTopic | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim().toLowerCase();
  if (trimmed === "feedback" || trimmed === "general") {
    return "General feedback";
  }
  if (trimmed === "bug" || trimmed === "issue") {
    return "Bug or rendering issue";
  }
  if (trimmed === "feature" || trimmed === "suggestion") {
    return "Feature suggestion";
  }
  return CONTACT_TOPICS.find((t) => t.toLowerCase() === trimmed);
}

export function validateContactPayload(input: unknown):
  | { ok: true; data: ContactFormData }
  | { ok: false; error: string } {
  if (!input || typeof input !== "object") {
    return { ok: false, error: "Invalid request payload." };
  }

  const raw = input as Record<string, unknown>;
  const name = typeof raw.name === "string" ? raw.name.trim() : "";
  const email = typeof raw.email === "string" ? raw.email.trim() : "";
  const topic = typeof raw.topic === "string" ? raw.topic.trim() : "";
  const message = typeof raw.message === "string" ? raw.message.trim() : "";
  const company = typeof raw.company === "string" ? raw.company : "";

  if (name.length < 1) {
    return { ok: false, error: "Name is required." };
  }
  if (name.length > 100) {
    return { ok: false, error: "Name must be 100 characters or fewer." };
  }

  if (!EMAIL_REGEX.test(email) || email.length > 254) {
    return { ok: false, error: "Enter a valid email address." };
  }

  if (!CONTACT_TOPICS.includes(topic as ContactTopic)) {
    return { ok: false, error: "Please select a topic." };
  }

  if (message.length < 10) {
    return { ok: false, error: "Message must be at least 10 characters." };
  }
  if (message.length > 5000) {
    return { ok: false, error: "Message must be 5000 characters or fewer." };
  }

  return {
    ok: true,
    data: {
      name,
      email,
      topic: topic as ContactTopic,
      message,
      company,
    },
  };
}
