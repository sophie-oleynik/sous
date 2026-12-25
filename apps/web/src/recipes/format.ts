export function formatMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest} min`;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

export function formatAmount(amount: number | null, unit: string | null): string {
  return [amount, unit].filter((part) => part !== null && part !== '').join(' ');
}
