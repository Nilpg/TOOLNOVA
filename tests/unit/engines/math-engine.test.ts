import { describe, it, expect } from 'vitest';
import { calculateEMI, calculateGST, calculateSIP, calculatePositionSize, convertTimezone } from '@engines/math-engine';

describe('Math Engine - EMI Calculator', () => {
  it('should calculate EMI for standard loan', () => {
    const result = calculateEMI({
      principal: 5000000,
      annualRate: 8.5,
      months: 240,
      compounding: 'monthly',
    });

    expect(result.emi).toBeGreaterThan(0);
    expect(result.totalPayment).toBeGreaterThan(result.effectivePrincipal);
    expect(result.totalInterest).toBe(result.totalPayment - result.effectivePrincipal);
    expect(result.amortizationSchedule.length).toBe(240);
    expect(result.amortizationSchedule[0].month).toBe(1);
    expect(result.amortizationSchedule[239].month).toBe(240);
  });

  it('should handle zero interest rate', () => {
    const result = calculateEMI({
      principal: 100000,
      annualRate: 0,
      months: 12,
      compounding: 'monthly',
    });

    expect(result.emi).toBeCloseTo(100000 / 12, 2);
    expect(result.totalInterest).toBe(0);
    expect(result.totalPayment).toBe(100000);
  });

  it('should include processing fee in effective principal', () => {
    const result = calculateEMI({
      principal: 1000000,
      annualRate: 10,
      months: 120,
      compounding: 'monthly',
      processingFeePercent: 1,
    });

    expect(result.processingFee).toBe(10000);
    expect(result.effectivePrincipal).toBe(1010000);
  });

  it('should handle quarterly compounding', () => {
    const monthly = calculateEMI({ principal: 1000000, annualRate: 12, months: 120, compounding: 'monthly' });
    const quarterly = calculateEMI({ principal: 1000000, annualRate: 12, months: 120, compounding: 'quarterly' });

    expect(quarterly.emi).not.toBe(monthly.emi);
  });

  it('should throw on invalid inputs', () => {
    expect(() => calculateEMI({ principal: -1000, annualRate: 10, months: 12, compounding: 'monthly' }))
      .toThrow('Principal must be positive');
    expect(() => calculateEMI({ principal: 1000, annualRate: 10, months: 0, compounding: 'monthly' }))
      .toThrow('Tenure must be positive');
    expect(() => calculateEMI({ principal: 1000, annualRate: -5, months: 12, compounding: 'monthly' }))
      .toThrow('Interest rate cannot be negative');
  });
});

describe('Math Engine - GST Calculator', () => {
  it('should calculate exclusive GST for intra-state', () => {
    const result = calculateGST({
      amount: 10000,
      rate: 18,
      mode: 'exclusive',
      type: 'intra',
    });

    expect(result.baseAmount).toBe(10000);
    expect(result.gstAmount).toBe(1800);
    expect(result.totalAmount).toBe(11800);
    expect(result.cgst).toBe(900);
    expect(result.sgst).toBe(900);
    expect(result.igst).toBeUndefined();
  });

  it('should calculate exclusive GST for inter-state', () => {
    const result = calculateGST({
      amount: 10000,
      rate: 18,
      mode: 'exclusive',
      type: 'inter',
    });

    expect(result.igst).toBe(1800);
    expect(result.cgst).toBeUndefined();
    expect(result.sgst).toBeUndefined();
  });

  it('should calculate inclusive GST', () => {
    const result = calculateGST({
      amount: 11800,
      rate: 18,
      mode: 'inclusive',
      type: 'intra',
    });

    expect(result.totalAmount).toBe(11800);
    expect(result.baseAmount).toBe(10000);
    expect(result.gstAmount).toBe(1800);
  });

  it('should handle 0% GST', () => {
    const result = calculateGST({
      amount: 10000,
      rate: 0,
      mode: 'exclusive',
      type: 'intra',
    });

    expect(result.gstAmount).toBe(0);
    expect(result.totalAmount).toBe(10000);
  });

  it('should throw on negative amount', () => {
    expect(() => calculateGST({ amount: -100, rate: 18, mode: 'exclusive', type: 'intra' }))
      .toThrow('Amount cannot be negative');
  });
});

describe('Math Engine - SIP Calculator', () => {
  it('should calculate SIP projection', () => {
    const result = calculateSIP({
      monthlyInvestment: 10000,
      annualReturn: 12,
      years: 10,
      stepUpPercent: 10,
      adjustInflation: false,
    });

    expect(result.totalInvested).toBeGreaterThan(0);
    expect(result.estimatedReturns).toBeGreaterThan(0);
    expect(result.maturityAmount).toBe(result.totalInvested + result.estimatedReturns);
    expect(result.yearlyBreakdown.length).toBe(10);
    expect(result.yearlyBreakdown[0].year).toBe(1);
    expect(result.yearlyBreakdown[9].year).toBe(10);
  });

  it('should handle inflation adjustment', () => {
    const result = calculateSIP({
      monthlyInvestment: 10000,
      annualReturn: 12,
      years: 10,
      stepUpPercent: 10,
      adjustInflation: true,
      inflationRate: 6,
    });

    expect(result.inflationAdjustedMaturity).toBeDefined();
    expect(result.inflationAdjustedMaturity!).toBeLessThan(result.maturityAmount);
    expect(result.yearlyBreakdown[0].inflationAdjustedValue).toBeDefined();
  });

  it('should throw on invalid inputs', () => {
    expect(() => calculateSIP({ monthlyInvestment: 0, annualReturn: 12, years: 10, stepUpPercent: 10, adjustInflation: false }))
      .toThrow('Monthly investment must be positive');
    expect(() => calculateSIP({ monthlyInvestment: 10000, annualReturn: 0, years: 10, stepUpPercent: 10, adjustInflation: false }))
      .toThrow('Return must be positive');
    expect(() => calculateSIP({ monthlyInvestment: 10000, annualReturn: 12, years: 0, stepUpPercent: 10, adjustInflation: false }))
      .toThrow('Period must be positive');
  });
});

describe('Math Engine - Position Size Calculator', () => {
  it('should calculate forex position size', () => {
    const result = calculatePositionSize({
      accountEquity: 100000,
      riskPercent: 2,
      entryPrice: 1.1000,
      stopLossPrice: 1.0950,
      instrumentType: 'forex',
    });

    expect(result.riskAmount).toBe(2000);
    expect(result.priceDifference).toBe(0.005);
    expect(result.lots).toBeGreaterThan(0);
    expect(result.positionValue).toBeGreaterThan(0);
  });

  it('should calculate crypto position size', () => {
    const result = calculatePositionSize({
      accountEquity: 50000,
      riskPercent: 1,
      entryPrice: 50000,
      stopLossPrice: 49000,
      instrumentType: 'crypto',
    });

    expect(result.riskAmount).toBe(500);
    expect(result.priceDifference).toBe(1000);
    expect(result.lots).toBeCloseTo(0.5, 1);
  });

  it('should respect lot step and max lot', () => {
    const result = calculatePositionSize({
      accountEquity: 10000000,
      riskPercent: 10,
      entryPrice: 1.1000,
      stopLossPrice: 1.0950,
      instrumentType: 'forex',
      lotStep: 0.1,
      maxLot: 50,
    });

    expect(result.lots).toBeLessThanOrEqual(50);
    expect(result.lots % 0.1).toBeLessThan(0.001); // multiple of lot step
  });

  it('should throw on invalid inputs', () => {
    expect(() => calculatePositionSize({ accountEquity: 0, riskPercent: 2, entryPrice: 100, stopLossPrice: 99, instrumentType: 'forex' }))
      .toThrow('Account equity must be positive');
    expect(() => calculatePositionSize({ accountEquity: 100000, riskPercent: 0, entryPrice: 100, stopLossPrice: 99, instrumentType: 'forex' }))
      .toThrow('Risk percent must be 0.1-100');
    expect(() => calculatePositionSize({ accountEquity: 100000, riskPercent: 2, entryPrice: 100, stopLossPrice: 100, instrumentType: 'forex' }))
      .toThrow('Entry and stop loss cannot be equal');
  });
});

describe('Math Engine - Timezone Converter', () => {
  it('should convert between timezones', () => {
    const result = convertTimezone({
      dateTime: '2026-06-15T12:00:00',
      fromTZ: 'UTC',
      toTZ: 'Asia/Kolkata',
      format: '12h',
    });

    expect(result.from.timezone).toBe('UTC');
    expect(result.to.length).toBe(1);
    expect(result.to[0].timezone).toBe('Asia/Kolkata');
  });

  it('should convert to multiple timezones', () => {
    const result = convertTimezone({
      dateTime: '2026-06-15T12:00:00',
      fromTZ: 'UTC',
      toTZ: ['America/New_York', 'Europe/London', 'Asia/Tokyo'],
      format: '24h',
    });

    expect(result.to.length).toBe(3);
  });

  it('should support ISO format', () => {
    const result = convertTimezone({
      dateTime: '2026-06-15T12:00:00',
      fromTZ: 'UTC',
      toTZ: 'Asia/Kolkata',
      format: 'iso',
    });

    expect(result.from.datetime).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(result.to[0].datetime).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it('should throw on invalid date', () => {
    expect(() => convertTimezone({ dateTime: 'invalid', fromTZ: 'UTC', toTZ: 'Asia/Kolkata' }))
      .toThrow('Invalid date/time');
  });
});