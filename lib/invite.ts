export type InviteData = {
  id: string;
  name: string;
  area: string;
  ages: string;
  days: string;
  meeting: string;
  capacity: number;
  approach: string;
  about: string;
  hostName: string;
  contact: string;
};

function toBase64Url(text: string) {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((value.length + 3) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodeInvite(data: InviteData): string {
  return toBase64Url(JSON.stringify({ v: 1, ...data }));
}

export function decodeInvite(value: string | undefined): InviteData | null {
  if (!value || value.length > 4000) return null;
  try {
    const raw = JSON.parse(fromBase64Url(value)) as Partial<InviteData> & { v?: number };
    if (raw.v !== 1 || !raw.name || !raw.id) return null;
    const text = (input: unknown, max: number) => String(input ?? "").slice(0, max);
    return {
      id: text(raw.id, 60).replace(/[^a-zA-Z0-9_-]/g, ""),
      name: text(raw.name, 80),
      area: text(raw.area, 80),
      ages: text(raw.ages, 40),
      days: text(raw.days, 60),
      meeting: text(raw.meeting, 120),
      capacity: Math.max(2, Math.min(20, Number(raw.capacity) || 12)),
      approach: text(raw.approach, 40),
      about: text(raw.about, 600),
      hostName: text(raw.hostName, 80),
      contact: text(raw.contact, 120),
    };
  } catch {
    return null;
  }
}
