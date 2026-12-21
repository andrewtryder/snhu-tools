/** Normalize transfer subject keys so lab courses (e.g. BIO120L) group under BIO. */
export function normalizeTransferSubjectPrefix(raw: string | null | undefined): string {
  if (!raw?.trim()) return "Unknown Subject";
  const letters = raw.trim().toUpperCase().match(/^[A-Z]+/)?.[0];
  return letters && letters.length > 0 ? letters : raw.trim();
}