/** Utilitas nomor telepon Indonesia sederhana (sisi klien). */

/** Ubah input bebas menjadi format lokal 08xxxxxxxxxx. */
export function normalizePhone(raw: string): string {
  let value = raw.replace(/[\s\-().]/g, "");
  if (value.startsWith("+62")) value = `0${value.slice(3)}`;
  else if (value.startsWith("62")) value = `0${value.slice(2)}`;
  return value.replace(/\D/g, "");
}

export function isValidPhone(raw: string): boolean {
  const normalized = normalizePhone(raw);
  return /^08[1-9][0-9]{6,11}$/.test(normalized);
}

/** Tampilan ramah: 0812-3456-7890. */
export function formatPhoneDisplay(raw: string): string {
  const digits = normalizePhone(raw);
  if (digits.length <= 4) return digits;
  if (digits.length <= 8) return `${digits.slice(0, 4)}-${digits.slice(4)}`;
  return `${digits.slice(0, 4)}-${digits.slice(4, 8)}-${digits.slice(8)}`;
}
