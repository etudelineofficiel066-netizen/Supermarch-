// Currency formatting utilities for F CFA

export function formatPrice(price: number | string): string {
  const numPrice = typeof price === 'string' ? parseFloat(price) : price;
  
  if (isNaN(numPrice)) return '0 F CFA';
  
  // Format with space as thousands separator and add F CFA
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(numPrice) + ' F CFA';
}

export function parsePriceInput(input: string): number {
  // Remove F CFA, spaces, and other non-numeric characters except decimal point
  const cleaned = input.replace(/[^\d.,]/g, '').replace(',', '.');
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
}