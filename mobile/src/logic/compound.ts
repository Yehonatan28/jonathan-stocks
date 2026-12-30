/** Monthly compounding, deposit at the end of each month. */
export function compound(start: number, monthly: number, yearlyPct: number, years: number) {
  if (![start, monthly, yearlyPct, years].every(Number.isFinite) || start < 0 || monthly < 0 || years < 1 || years > 60 || yearlyPct < -50 || yearlyPct > 50) return null;
  const r = yearlyPct / 100 / 12;
  let value = start;
  const byYear: { year: number; value: number; paid: number }[] = [];
  for (let month = 1; month <= Math.round(years) * 12; month++) {
    value = value * (1 + r) + monthly;
    if (month % 12 === 0) byYear.push({ year: month / 12, value, paid: start + monthly * month });
  }
  const last = byYear[byYear.length - 1];
  return { value: last.value, paid: last.paid, gain: last.value - last.paid, byYear };
}
