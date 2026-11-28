export interface EMICalculationInput {
  principal: number;
  annualRate: number;
  months: number;
  compounding: 'monthly' | 'quarterly' | 'annual';
  processingFeePercent?: number;
}

export interface EMICalculationResult {
  emi: number;
  totalInterest: number;
  totalPayment: number;
  processingFee: number;
  effectivePrincipal: number;
  amortizationSchedule: AmortizationRow[];
}

export interface AmortizationRow {
  month: number;
  openingBalance: number;
  emi: number;
  principalComponent: number;
  interestComponent: number;
  closingBalance: number;
}

export function calculateEMI(input: EMICalculationInput): EMICalculationResult {
  const { principal, annualRate, months, compounding, processingFeePercent = 0 } = input;

  if (principal <= 0) throw new Error('Principal must be positive');
  if (months <= 0) throw new Error('Tenure must be positive');
  if (annualRate < 0) throw new Error('Interest rate cannot be negative');

  const processingFee = principal * (processingFeePercent / 100);
  const effectivePrincipal = principal + processingFee;

  let monthlyRate: number;

  if (annualRate === 0) {
    monthlyRate = 0;
  } else {
    switch (compounding) {
      case 'monthly':
        monthlyRate = annualRate / 12 / 100;
        break;
      case 'quarterly':
        monthlyRate = Math.pow(1 + annualRate / 400, 1/3) - 1;
        break;
      case 'annual':
        monthlyRate = Math.pow(1 + annualRate / 100, 1/12) - 1;
        break;
    }
  }

  let emi: number;

  if (monthlyRate === 0) {
    emi = effectivePrincipal / months;
  } else {
    const factor = Math.pow(1 + monthlyRate, months);
    emi = (effectivePrincipal * monthlyRate * factor) / (factor - 1);
  }

  const totalPayment = emi * months;
  const totalInterest = totalPayment - effectivePrincipal;

  const schedule: AmortizationRow[] = [];
  let balance = effectivePrincipal;

  for (let month = 1; month <= months; month++) {
    const interestComponent = balance * monthlyRate;
    const principalComponent = emi - interestComponent;
    const openingBalance = balance;
    balance = Math.max(0, balance - principalComponent);
    const closingBalance = balance;

    schedule.push({
      month,
      openingBalance: round2(openingBalance),
      emi: round2(emi),
      principalComponent: round2(principalComponent),
      interestComponent: round2(interestComponent),
      closingBalance: round2(closingBalance),
    });

    if (balance <= 0.01) break;
  }

  return {
    emi: round2(emi),
    totalInterest: round2(totalInterest),
    totalPayment: round2(totalPayment),
    processingFee: round2(processingFee),
    effectivePrincipal: round2(effectivePrincipal),
    amortizationSchedule: schedule,
  };
}

export interface GSTCalculationInput {
  amount: number;
  rate: number;
  mode: 'exclusive' | 'inclusive';
  type: 'intra' | 'inter';
}

export interface GSTCalculationResult {
  baseAmount: number;
  gstAmount: number;
  totalAmount: number;
  cgst?: number;
  sgst?: number;
  igst?: number;
  breakdown: {
    label: string;
    value: number;
  }[];
}

export function calculateGST(input: GSTCalculationInput): GSTCalculationResult {
  const { amount, rate, mode, type } = input;

  if (amount < 0) throw new Error('Amount cannot be negative');
  if (rate < 0) throw new Error('GST rate cannot be negative');

  let baseAmount: number, gstAmount: number, totalAmount: number;
  let cgst = 0, sgst = 0, igst = 0;

  if (mode === 'exclusive') {
    baseAmount = amount;
    gstAmount = round2(baseAmount * rate / 100);
    totalAmount = round2(baseAmount + gstAmount);
  } else {
    totalAmount = amount;
    baseAmount = round2(amount / (1 + rate / 100));
    gstAmount = round2(totalAmount - baseAmount);
  }

  if (type === 'intra') {
    cgst = round2(gstAmount / 2);
    sgst = round2(gstAmount / 2);
  } else {
    igst = round2(gstAmount);
  }

  const breakdown = [
    { label: 'Base Amount', value: baseAmount },
    { label: `GST (${rate}%)`, value: gstAmount },
    ...(type === 'intra'
      ? [{ label: 'CGST', value: cgst }, { label: 'SGST', value: sgst }]
      : [{ label: 'IGST', value: igst }]),
    { label: 'Total Amount', value: totalAmount },
  ];

  return {
    baseAmount,
    gstAmount,
    totalAmount,
    cgst,
    sgst,
    igst,
    breakdown,
  };
}

export interface SIPProjectionInput {
  monthlyInvestment: number;
  annualReturn: number;
  years: number;
  stepUpPercent: number;
  adjustInflation: boolean;
  inflationRate?: number;
}

export interface SIPProjectionResult {
  totalInvested: number;
  estimatedReturns: number;
  maturityAmount: number;
  inflationAdjustedMaturity?: number;
  yearlyBreakdown: SIPYearlyRow[];
}

export interface SIPYearlyRow {
  year: number;
  monthlyInvestment: number;
  totalInvested: number;
  estimatedValue: number;
  inflationAdjustedValue?: number;
}

export function calculateSIP(input: SIPProjectionInput): SIPProjectionResult {
  const { monthlyInvestment, annualReturn, years, stepUpPercent, adjustInflation, inflationRate = 6 } = input;

  if (monthlyInvestment <= 0) throw new Error('Monthly investment must be positive');
  if (years <= 0) throw new Error('Period must be positive');
  if (annualReturn <= 0) throw new Error('Return must be positive');

  const monthlyRate = annualReturn / 12 / 100;
  const totalMonths = years * 12;
  const stepUpFactor = 1 + stepUpPercent / 100;
  const inflationMonthly = inflationRate / 12 / 100;

  let totalInvested = 0;
  let currentValue = 0;
  let currentMonthly = monthlyInvestment;

  const yearlyBreakdown: SIPYearlyRow[] = [];

  for (let month = 1; month <= totalMonths; month++) {
    currentValue = (currentValue + currentMonthly) * (1 + monthlyRate);
    totalInvested += currentMonthly;

    if (month % 12 === 0) {
      const year = month / 12;
      let inflationAdjustedValue: number | undefined;

      if (adjustInflation) {
        inflationAdjustedValue = round2(currentValue / Math.pow(1 + inflationMonthly, month));
      }

      yearlyBreakdown.push({
        year,
        monthlyInvestment: round2(currentMonthly),
        totalInvested: round2(totalInvested),
        estimatedValue: round2(currentValue),
        inflationAdjustedValue,
      });

      currentMonthly *= stepUpFactor;
    }
  }

  const maturityAmount = round2(currentValue);
  const estimatedReturns = round2(maturityAmount - totalInvested);
  let inflationAdjustedMaturity: number | undefined;

  if (adjustInflation) {
    inflationAdjustedMaturity = round2(maturityAmount / Math.pow(1 + inflationMonthly, totalMonths));
  }

  return {
    totalInvested: round2(totalInvested),
    estimatedReturns,
    maturityAmount,
    inflationAdjustedMaturity,
    yearlyBreakdown,
  };
}

export interface PositionSizeInput {
  accountEquity: number;
  riskPercent: number;
  entryPrice: number;
  stopLossPrice: number;
  instrumentType: 'forex' | 'crypto' | 'stocks' | 'futures' | 'custom';
  contractSize?: number;
  tickSize?: number;
  tickValue?: number;
  exchangeRate?: number;
  lotStep?: number;
  maxLot?: number;
}

export interface PositionSizeResult {
  riskAmount: number;
  priceDifference: number;
  rawPositionSize: number;
  adjustedPositionSize: number;
  lots: number;
  positionValue: number;
  riskRewardRatio?: number;
  contractSpecs: {
    contractSize: number;
    tickSize: number;
    tickValue: number;
    lotStep: number;
    maxLot: number;
  };
}

export function calculatePositionSize(input: PositionSizeInput): PositionSizeResult {
  const {
    accountEquity,
    riskPercent,
    entryPrice,
    stopLossPrice,
    instrumentType,
    contractSize = 100000,
    tickSize = 0.0001,
    tickValue = 10,
    exchangeRate = 1,
    lotStep = 0.01,
    maxLot = 100,
  } = input;

  if (accountEquity <= 0) throw new Error('Account equity must be positive');
  if (riskPercent <= 0 || riskPercent > 100) throw new Error('Risk percent must be 0.1-100');
  if (entryPrice <= 0) throw new Error('Entry price must be positive');
  if (stopLossPrice <= 0) throw new Error('Stop loss price must be positive');
  if (entryPrice === stopLossPrice) throw new Error('Entry and stop loss cannot be equal');

  const riskAmount = round2(accountEquity * riskPercent / 100);
  const priceDifference = Math.abs(entryPrice - stopLossPrice);

  let rawPositionSize: number;

  switch (instrumentType) {
    case 'forex':
      rawPositionSize = riskAmount / (priceDifference * contractSize * exchangeRate / tickSize * tickValue);
      break;
    case 'crypto':
    case 'stocks':
      rawPositionSize = riskAmount / priceDifference;
      break;
    case 'futures':
      rawPositionSize = riskAmount / (priceDifference * contractSize / tickSize * tickValue);
      break;
    case 'custom':
      rawPositionSize = riskAmount / (priceDifference * contractSize / tickSize * tickValue);
      break;
  }

  const lots = Math.floor(rawPositionSize / lotStep) * lotStep;
  const adjustedPositionSize = Math.min(lots, maxLot);
  const positionValue = round2(adjustedPositionSize * contractSize * entryPrice);

  return {
    riskAmount: round2(riskAmount),
    priceDifference: round2(priceDifference),
    rawPositionSize: round2(rawPositionSize),
    adjustedPositionSize: round2(adjustedPositionSize),
    lots: round2(lots),
    positionValue,
    contractSpecs: {
      contractSize,
      tickSize,
      tickValue,
      lotStep,
      maxLot,
    },
  };
}

export interface TimezoneConversionInput {
  dateTime: string; // ISO string
  fromTZ: string;
  toTZ: string | string[];
  format?: '12h' | '24h' | 'iso';
}

export interface TimezoneConversionResult {
  from: { timezone: string; datetime: string };
  to: { timezone: string; datetime: string }[];
}

export function convertTimezone(input: TimezoneConversionInput): TimezoneConversionResult {
  const { dateTime, fromTZ, toTZ, format = '12h' } = input;

  const date = new Date(dateTime);
  if (isNaN(date.getTime())) throw new Error('Invalid date/time');

  const targets = Array.isArray(toTZ) ? toTZ : [toTZ];

  const formatOptions: Intl.DateTimeFormatOptions = {
    timeZone: fromTZ,
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: format === '24h' ? 'numeric' : 'numeric',
    minute: '2-digit',
    hour12: format === '12h',
    timeZoneName: 'short',
  };

  if (format === 'iso') {
    return {
      from: { timezone: fromTZ, datetime: date.toISOString() },
      to: targets.map(tz => ({
        timezone: tz,
        datetime: new Date(date.toLocaleString('en-US', { timeZone: tz, ...formatOptions })).toISOString(),
      })),
    };
  }

  const fromStr = date.toLocaleString('en-US', formatOptions);

  return {
    from: { timezone: fromTZ, datetime: fromStr },
    to: targets.map(tz => ({
      timezone: tz,
      datetime: date.toLocaleString('en-US', { ...formatOptions, timeZone: tz }),
    })),
  };
}

export function formatNumber(num: number, currency?: string, decimals = 2): string {
  const abs = Math.abs(num);
  let formatted: string;

  if (abs >= 1e12) formatted = (num / 1e12).toFixed(decimals) + 'T';
  else if (abs >= 1e9) formatted = (num / 1e9).toFixed(decimals) + 'B';
  else if (abs >= 1e6) formatted = (num / 1e6).toFixed(decimals) + 'M';
  else if (abs >= 1e3) formatted = (num / 1e3).toFixed(decimals) + 'K';
  else formatted = num.toFixed(decimals);

  if (currency) {
    const symbols: Record<string, string> = { INR: '₹', USD: '$', EUR: '€', GBP: '£', JPY: '¥' };
    return symbols[currency] + formatted;
  }

  return formatted;
}

function round2(num: number): number {
  return Math.round(num * 100) / 100;
}

export function generateCSV(headers: string[], rows: (string | number)[][]): string {
  const escape = (val: string | number) => {
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
  };

  return [headers.map(escape).join(','), ...rows.map(r => r.map(escape).join(','))].join('\n');
}