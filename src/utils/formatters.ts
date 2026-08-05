// Number and time formatters

export function formatNumber(
  num: number,
  mode: 'short' | 'scientific' | 'full' = 'short'
): string {
  if (isNaN(num) || !isFinite(num)) return '0';
  if (num === 0) return '0';

  if (mode === 'full' && num < 1000000) {
    return Math.floor(num).toLocaleString('ja-JP');
  }

  if (mode === 'scientific' && num >= 10000) {
    return num.toExponential(2);
  }

  // Japanese Large Number Suffixes (万, 億, 兆, 京, 垓, 𥝱, 穣)
  if (num < 10000) {
    return num < 10 ? num.toFixed(1).replace(/\.0$/, '') : Math.floor(num).toLocaleString('ja-JP');
  }

  const japaneseUnits = [
    { value: 1e28, symbol: '穣' },
    { value: 1e24, symbol: '𥝱' },
    { value: 1e20, symbol: '垓' },
    { value: 1e16, symbol: '京' },
    { value: 1e12, symbol: '兆' },
    { value: 1e8, symbol: '億' },
    { value: 1e4, symbol: '万' },
  ];

  for (const unit of japaneseUnits) {
    if (num >= unit.value) {
      const formatted = (num / unit.value).toFixed(2);
      // Remove trailing .00
      return `${formatted.replace(/\.?0+$/, '')}${unit.symbol}`;
    }
  }

  return Math.floor(num).toString();
}

export function formatTime(seconds: number): string {
  if (seconds <= 0) return '0秒';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  if (hrs > 0) {
    return `${hrs}時間${mins}分${secs}秒`;
  }
  if (mins > 0) {
    return `${mins}分${secs}秒`;
  }
  return `${secs}秒`;
}

export function calculateCostForQuantity(
  baseCost: number,
  costMultiplier: number,
  currentCount: number,
  quantity: 1 | 10 | 100 | 'max',
  currentEnergy: number
): { totalCost: number; countToBuy: number } {
  if (quantity === 1) {
    const cost = Math.floor(baseCost * Math.pow(costMultiplier, currentCount));
    return { totalCost: cost, countToBuy: 1 };
  }

  if (typeof quantity === 'number') {
    let totalCost = 0;
    for (let i = 0; i < quantity; i++) {
      totalCost += Math.floor(baseCost * Math.pow(costMultiplier, currentCount + i));
    }
    return { totalCost, countToBuy: quantity };
  }

  // MAX mode
  let countToBuy = 0;
  let totalCost = 0;
  let nextCost = Math.floor(baseCost * Math.pow(costMultiplier, currentCount));

  while (currentEnergy >= totalCost + nextCost) {
    totalCost += nextCost;
    countToBuy++;
    nextCost = Math.floor(baseCost * Math.pow(costMultiplier, currentCount + countToBuy));
    // Guard against infinite loop
    if (countToBuy >= 10000) break;
  }

  if (countToBuy === 0) {
    // If can't afford even 1
    return { totalCost: Math.floor(baseCost * Math.pow(costMultiplier, currentCount)), countToBuy: 1 };
  }

  return { totalCost, countToBuy };
}
