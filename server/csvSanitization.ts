export function sanitizeCsvCell(value: unknown): string {
  const text = String(value ?? '');
  const safeText = /^[\t\r\n]/.test(text) || /^[\s]*[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safeText.replace(/"/g, '""')}"`;
}
