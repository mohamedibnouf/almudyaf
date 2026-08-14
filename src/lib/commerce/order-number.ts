export function formatOrderNumber(sequence: number, year = new Date().getFullYear()): string {
  return `ALM-${year}-${String(sequence).padStart(6, '0')}`;
}

export function nextOrderSequence(existingNumbers: string[], year = new Date().getFullYear()): number {
  const prefix = `ALM-${year}-`;
  const max = existingNumbers.reduce((current, number) => {
    if (!number.startsWith(prefix)) return current;
    const parsed = Number(number.slice(prefix.length));
    return Number.isFinite(parsed) ? Math.max(current, parsed) : current;
  }, 0);
  return max + 1;
}
