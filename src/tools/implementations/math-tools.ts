import type { ToolManifest, ToolExecutionContext, ToolResult, ToolOutput } from '@tools/types';
import { calculateEMI, calculateGST, calculateSIP, calculatePositionSize, convertTimezone, generateCSV, formatNumber } from '@engines/math-engine';

export function createMathToolExecutor(toolId: string) {
  return async function executeMathTool(context: ToolExecutionContext): Promise<ToolResult> {
    const { inputs, settings } = context;

    try {
      switch (toolId) {
        case 'emi-calculator': {
          const result = calculateEMI({
            principal: inputs['Loan Amount (Principal)'] as number,
            annualRate: inputs['Annual Interest Rate (%)'] as number,
            months: inputs['Loan Tenure (Months)'] as number,
            compounding: inputs['Compounding'] as 'monthly' | 'quarterly' | 'annual',
            processingFeePercent: inputs['Processing Fee (%)'] as number,
          });

          const csvHeaders = ['Month', 'Opening Balance', 'EMI', 'Principal', 'Interest', 'Closing Balance'];
          const csvRows = result.amortizationSchedule.map(r => [
            r.month, r.openingBalance, r.emi, r.principalComponent, r.interestComponent, r.closingBalance
          ]);

          return {
            success: true,
            outputs: [
              { id: 'result', type: 'text', label: 'EMI Calculation', data: formatEMIResult(result) },
              { id: 'csv', type: 'file', label: 'Amortization Schedule', data: new TextEncoder().encode(generateCSV(csvHeaders, csvRows)).buffer, filename: 'emi-schedule.csv', mimeType: 'text/csv' },
            ],
            metadata: result,
          };
        }

        case 'gst-calculator': {
          const result = calculateGST({
            amount: inputs['Amount'] as number,
            rate: parseFloat(inputs['GST Rate'] as string),
            mode: inputs['Calculation Mode'] as 'exclusive' | 'inclusive',
            type: inputs['Transaction Type'] as 'intra' | 'inter',
          });

          return {
            success: true,
            outputs: [
              { id: 'result', type: 'text', label: 'GST Calculation', data: formatGSTResult(result) },
              { id: 'csv', type: 'file', label: 'GST Breakdown', data: new TextEncoder().encode(generateCSV(['Label', 'Value'], result.breakdown.map(b => [b.label, b.value]))).buffer, filename: 'gst-calculation.csv', mimeType: 'text/csv' },
            ],
            metadata: result,
          };
        }

        case 'sip-calculator': {
          const result = calculateSIP({
            monthlyInvestment: inputs['Monthly Investment (₹)'] as number,
            annualReturn: inputs['Expected Annual Return (%)'] as number,
            years: inputs['Investment Period (Years)'] as number,
            stepUpPercent: inputs['Step-up % per Year'] as number,
            adjustInflation: inputs['Adjust for Inflation'] as boolean,
            inflationRate: inputs['Inflation Rate (%)'] as number,
          });

          const csvHeaders = ['Year', 'Monthly Investment', 'Total Invested', 'Estimated Value', 'Inflation Adjusted Value'];
          const csvRows = result.yearlyBreakdown.map(r => [r.year, r.monthlyInvestment, r.totalInvested, r.estimatedValue, r.inflationAdjustedValue || '']);

          return {
            success: true,
            outputs: [
              { id: 'result', type: 'text', label: 'SIP Projection', data: formatSIPResult(result) },
              { id: 'csv', type: 'file', label: 'Yearly Breakdown', data: new TextEncoder().encode(generateCSV(csvHeaders, csvRows)).buffer, filename: 'sip-projection.csv', mimeType: 'text/csv' },
            ],
            metadata: result,
          };
        }

        case 'position-size': {
          const result = calculatePositionSize({
            accountEquity: inputs['Account Equity'] as number,
            riskPercent: inputs['Risk per Trade (%)'] as number,
            entryPrice: inputs['Entry Price'] as number,
            stopLossPrice: inputs['Stop Loss Price'] as number,
            instrumentType: inputs['Instrument Type'] as 'forex' | 'crypto' | 'stocks' | 'futures' | 'custom',
            contractSize: inputs['Contract Size (units per lot)'] as number,
            tickSize: inputs['Tick Size'] as number,
            tickValue: inputs['Tick Value (per contract)'] as number,
            exchangeRate: inputs['Account Currency Exchange Rate (to instrument)'] as number,
            lotStep: parseFloat(settings['Lot Step'] as string || '0.01'),
            maxLot: settings['Max Lot Size'] as number,
          });

          return {
            success: true,
            outputs: [
              { id: 'result', type: 'text', label: 'Position Size Calculation', data: formatPositionResult(result) },
              { id: 'csv', type: 'file', label: 'Risk Report', data: new TextEncoder().encode(generateCSV(['Label', 'Value'], Object.entries(result).filter(([k]) => k !== 'contractSpecs').map(([k, v]) => [k, v]))).buffer, filename: 'position-size.csv', mimeType: 'text/csv' },
            ],
            metadata: result,
          };
        }

        case 'timezone-converter': {
          const fromTZ = inputs['From Timezone'] as string;
          const toTZInput = inputs['To Timezone(s)'] as string;
          const toTZ = toTZInput.split(',').map(s => s.trim());
          const dateTime = inputs['Date & Time'] as string;

          const result = convertTimezone({ dateTime, fromTZ, toTZ: toTZ[0], format: settings['Format'] as '12h' | '24h' | 'iso' });

          return {
            success: true,
            outputs: [
              { id: 'result', type: 'text', label: 'Timezone Conversion', data: formatTimezoneResult(result) },
            ],
            metadata: result,
          };
        }

        default:
          return { success: false, outputs: [], error: `Unknown math tool: ${toolId}` };
      }
    } catch (error) {
      return { success: false, outputs: [], error: error instanceof Error ? error.message : 'Calculation failed' };
    }
  };
}

function formatEMIResult(r: any): string {
  return `EMI Calculator Result
========================
Loan Amount: ${formatNumber(r.effectivePrincipal - r.processingFee, 'INR')}
Processing Fee: ${formatNumber(r.processingFee, 'INR')}
Effective Principal: ${formatNumber(r.effectivePrincipal, 'INR')}
Interest Rate: ${r.annualRate}% p.a. (${r.compounding})
Tenure: ${r.months} months

Monthly EMI: ${formatNumber(r.emi, 'INR')}
Total Interest: ${formatNumber(r.totalInterest, 'INR')}
Total Payment: ${formatNumber(r.totalPayment, 'INR')}

Amortization schedule downloaded as CSV.`;
}

function formatGSTResult(r: any): string {
  return `GST Calculator Result
=======================
Base Amount: ${formatNumber(r.baseAmount, 'INR')}
GST Rate: ${r.rate}%
GST Amount: ${formatNumber(r.gstAmount, 'INR')}
Total Amount: ${formatNumber(r.totalAmount, 'INR')}

Breakdown:
${r.breakdown.map(b => `  ${b.label}: ${formatNumber(b.value, 'INR')}`).join('\n')}`;
}

function formatSIPResult(r: any): string {
  return `SIP Calculator Result
=======================
Monthly Investment: ${formatNumber(r.monthlyInvestment, 'INR')}
Investment Period: ${r.years} years
Expected Return: ${r.annualReturn}% p.a.
Step-up: ${r.stepUpPercent}% per year

Total Invested: ${formatNumber(r.totalInvested, 'INR')}
Estimated Returns: ${formatNumber(r.estimatedReturns, 'INR')}
Maturity Amount: ${formatNumber(r.maturityAmount, 'INR')}
${r.inflationAdjustedMaturity ? `Inflation Adjusted: ${formatNumber(r.inflationAdjustedMaturity, 'INR')}` : ''}

Yearly breakdown downloaded as CSV.`;
}

function formatPositionResult(r: any): string {
  return `Position Size Calculator Result
=================================
Account Equity: ${formatNumber(r.riskAmount * 100 / r.riskPercent, 'INR')}
Risk per Trade: ${r.riskPercent}%
Entry Price: ${r.entryPrice}
Stop Loss: ${r.stopLossPrice}
Price Difference: ${r.priceDifference}

Risk Amount: ${formatNumber(r.riskAmount, 'INR')}
Raw Position Size: ${r.rawPositionSize}
Adjusted Position Size: ${r.adjustedPositionSize}
Lots: ${r.lots}
Position Value: ${formatNumber(r.positionValue, 'INR')}

Contract Specs: ${JSON.stringify(r.contractSpecs, null, 2)}`;
}

function formatTimezoneResult(r: any): string {
  return `Timezone Conversion
===================
From: ${r.from.timezone} - ${r.from.datetime}
To:
${r.to.map((t: any) => `  ${t.timezone} - ${t.datetime}`).join('\n')}`;
}