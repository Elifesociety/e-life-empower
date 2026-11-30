export function createWardNumbers(totalWards: string | number | null | undefined): string[] {
  const count = typeof totalWards === "number" ? totalWards : Number.parseInt(totalWards ?? "", 10);
  if (!Number.isSafeInteger(count) || count < 1) return [];

  return Array.from({ length: count }, (_, index) => String(index + 1));
}