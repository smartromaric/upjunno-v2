/** Normalise un numéro CI vers +225XXXXXXXXXX */

export function normalizePhoneIvoryCoast(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("225")) {
    return `+${digits}`;
  }
  if (digits.startsWith("0")) {
    return `+225${digits.slice(1)}`;
  }
  return `+225${digits}`;
}

export function formatPhoneDisplay(phone: string): string {
  const d = phone.replace(/\D/g, "").replace(/^225/, "");
  if (d.length >= 10) {
    return `+225 ${d.slice(0, 2)} ${d.slice(2, 4)} ${d.slice(4, 6)} ${d.slice(6, 8)} ${d.slice(8, 10)}`.trim();
  }
  return phone;
}
