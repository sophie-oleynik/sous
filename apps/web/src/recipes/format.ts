export function formatMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest} min`;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

export function formatAmount(amount: number | null, unit: string | null): string {
  return [amount, unit].filter((part) => part !== null && part !== '').join(' ');
}

/** Rounded for reading: 33.333 g becomes 33.33 g, and a real amount never shows as 0. */
export function scaleAmount(amount: number | null, factor: number): number | null {
  if (amount === null) return null;
  return Math.max(0.01, Math.round(amount * factor * 100) / 100);
}
