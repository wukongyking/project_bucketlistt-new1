/**
 * Deterministic Indian numbering formatter so SSR HTML and client hydration
 * always match byte-for-byte regardless of Node vs browser ICU locale data.
 */
export function formatIndianNumber(value: number): string {
  const rounded = Math.round(value);
  const sign = rounded < 0 ? '-' : '';
  const digits = Math.abs(rounded).toString();
  if (digits.length <= 3) return `${sign}${digits}`;
  const lastThree = digits.slice(-3);
  const rest = digits.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${sign}${rest},${lastThree}`;
}

export function formatInr(value: number): string {
  return `₹${formatIndianNumber(value)}`;
}
