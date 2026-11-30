/**
 * Earnings / overtime illustration calculator.
 *
 * This is an educational illustration, not a payroll or legal compliance
 * tool. It does not determine whether a specific worker is exempt or
 * non-exempt — that depends on the actual job duties and applicable law,
 * which must be verified. The function assumes non-exempt, time-and-a-half
 * overtime after 40 hours/week only when the caller explicitly asks for
 * that illustration; otherwise it returns a flat calculation with a loud
 * warning that flat-rate pay for a non-exempt employee is not automatically
 * lawful.
 */

export function calculateWeeklyPay({ hourlyWage, weeklyHours, overtimeMultiplier = 1.5, assumeNonExempt = true }) {
  if (!(hourlyWage > 0)) throw new RangeError('hourlyWage must be a positive number');
  if (!(weeklyHours >= 0)) throw new RangeError('weeklyHours must be zero or a positive number');

  const regularHours = Math.min(weeklyHours, 40);
  const overtimeHours = Math.max(weeklyHours - 40, 0);

  if (!assumeNonExempt || overtimeHours === 0) {
    return {
      regularHours,
      overtimeHours,
      regularPay: round2(regularHours * hourlyWage),
      overtimePay: round2(overtimeHours * hourlyWage * overtimeMultiplier),
      totalWeeklyGrossPay: round2(weeklyHours * hourlyWage),
      warning:
        overtimeHours > 0
          ? 'This flat-rate calculation is shown only because non-exempt overtime assumptions were turned off. A flat rate for hours beyond 40/week is not automatically lawful for a non-exempt employee — verify classification and applicable law before using this as a pay plan.'
          : null
    };
  }

  const regularPay = round2(regularHours * hourlyWage);
  const overtimeRate = round2(hourlyWage * overtimeMultiplier);
  const overtimePay = round2(overtimeHours * overtimeRate);

  return {
    regularHours,
    overtimeHours,
    regularPay,
    overtimeRate,
    overtimePay,
    totalWeeklyGrossPay: round2(regularPay + overtimePay),
    warning:
      'This illustrates non-exempt overtime treatment (time-and-a-half after 40 hours/week). The actual required payment depends on the worker\'s true legal classification and all applicable federal, state, and local wage law — verify before relying on this for payroll.'
  };
}

export function projectSeasonalEarnings({ weeklyGrossPay, employmentWeeks, housingCostPerMonth = 0, assumedWeeklyTaxRate = 0 }) {
  if (!(employmentWeeks > 0)) throw new RangeError('employmentWeeks must be a positive number');
  const grossSeasonal = round2(weeklyGrossPay * employmentWeeks);
  const estimatedTax = round2(grossSeasonal * assumedWeeklyTaxRate);
  const housingMonths = employmentWeeks / 4.345;
  const estimatedHousing = round2(housingCostPerMonth * housingMonths);
  return {
    grossSeasonal,
    estimatedTax,
    estimatedHousing,
    estimatedNetAfterTaxAndHousing: round2(grossSeasonal - estimatedTax - estimatedHousing),
    disclaimer:
      'Tax and housing figures are rough, user-adjustable estimates, not precise tax calculations. They exist for planning only.'
  };
}

function round2(n) {
  return Math.round(n * 100) / 100;
}
