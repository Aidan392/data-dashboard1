
import { SalesRecord } from '../types';

export const parseSalesCSV = (csvText: string): SalesRecord[] => {
  const lines = csvText.trim().split('\n');
  const results: SalesRecord[] = [];

  // Skip header if it exists
  const startIdx = lines[0].includes('월') ? 1 : 0;

  for (let i = startIdx; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const [month, product, amountStr] = line.split(',');
    if (month && product && amountStr) {
      results.push({
        month: month.trim(),
        product: product.trim(),
        amount: parseInt(amountStr.replace(/[^0-9]/g, ''), 10) || 0
      });
    }
  }

  return results;
};

export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('ko-KR').format(value);
};
