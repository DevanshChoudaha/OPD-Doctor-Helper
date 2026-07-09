import type { LMSEntry, ChartType, Sex } from '../config/whoGrowthData';
import { getLMSTable } from '../config/whoGrowthData';

// ─── Normal distribution CDF (Hart approximation, accurate to 7 decimal places)
function normalCDF(z: number): number {
  if (z < -8) return 0;
  if (z > 8) return 1;
  const b = [
    0.31938153, -0.356563782, 1.781477937,
    -1.821255978, 1.330274429,
  ];
  const p = 0.2316419;
  const t = 1 / (1 + p * Math.abs(z));
  const poly = t * (b[0] + t * (b[1] + t * (b[2] + t * (b[3] + t * b[4]))));
  const pdf = Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
  const cdf = 1 - pdf * poly;
  return z >= 0 ? cdf : 1 - cdf;
}

// ─── Z-score from measurement (WHO LMS method)
export function measurementToZ(x: number, L: number, M: number, S: number): number {
  if (Math.abs(L) < 1e-6) {
    return Math.log(x / M) / S;
  }
  return (Math.pow(x / M, L) - 1) / (L * S);
}

// ─── Measurement at a given Z-score
export function zToMeasurement(z: number, L: number, M: number, S: number): number {
  if (Math.abs(L) < 1e-6) {
    return M * Math.exp(S * z);
  }
  return M * Math.pow(1 + L * S * z, 1 / L);
}

// ─── Percentile from Z (0–100)
export function zToPercentile(z: number): number {
  return normalCDF(z) * 100;
}

// ─── Interpolate LMS at fractional age
function interpolateLMS(table: LMSEntry[], ageMo: number): LMSEntry | null {
  if (table.length === 0) return null;
  const maxAge = table[table.length - 1].age;
  if (ageMo < 0 || ageMo > maxAge + 0.5) return null;

  const clamped = Math.min(ageMo, maxAge);
  const lower = Math.floor(clamped);
  const upper = Math.min(lower + 1, maxAge);
  const t = clamped - lower;

  const lo = table.find(e => e.age === lower);
  const hi = table.find(e => e.age === upper);
  if (!lo) return hi ?? null;
  if (!hi || lower === upper) return lo;

  return {
    age: clamped,
    L: lo.L + t * (hi.L - lo.L),
    M: lo.M + t * (hi.M - lo.M),
    S: lo.S + t * (hi.S - lo.S),
  };
}

// ─── Calculate patient's z-score and percentile
export interface GrowthResult {
  z: number;
  percentile: number;
  interpretation: string;
  color: string;
}

export function calculateGrowthResult(
  measurement: number,
  ageMo: number,
  type: ChartType,
  sex: Sex,
): GrowthResult | null {
  const table = getLMSTable(type, sex);
  const lms = interpolateLMS(table, ageMo);
  if (!lms) return null;

  const z = measurementToZ(measurement, lms.L, lms.M, lms.S);
  const percentile = zToPercentile(z);

  let interpretation: string;
  let color: string;
  if (z < -3) { interpretation = 'Severely below normal (< -3 SD)'; color = '#dc2626'; }
  else if (z < -2) { interpretation = 'Below normal (< -2 SD)'; color = '#ea580c'; }
  else if (z < -1) { interpretation = 'Low normal (< -1 SD)'; color = '#ca8a04'; }
  else if (z <= 1) { interpretation = 'Normal range'; color = '#16a34a'; }
  else if (z <= 2) { interpretation = 'High normal (> +1 SD)'; color = '#ca8a04'; }
  else if (z <= 3) { interpretation = 'Above normal (> +2 SD)'; color = '#ea580c'; }
  else { interpretation = 'Severely above normal (> +3 SD)'; color = '#dc2626'; }

  return { z, percentile, interpretation, color };
}

// ─── Build percentile curve data for recharts
export interface CurvePoint {
  age: number;
  p3: number;
  p10: number;
  p25: number;
  p50: number;
  p75: number;
  p90: number;
  p97: number;
}

const Z_VALUES = { p3: -1.881, p10: -1.282, p25: -0.674, p50: 0, p75: 0.674, p90: 1.282, p97: 1.881 };

export function buildCurveData(type: ChartType, sex: Sex): CurvePoint[] {
  const table = getLMSTable(type, sex);
  return table.map(({ age, L, M, S }) => ({
    age,
    p3: +zToMeasurement(Z_VALUES.p3, L, M, S).toFixed(2),
    p10: +zToMeasurement(Z_VALUES.p10, L, M, S).toFixed(2),
    p25: +zToMeasurement(Z_VALUES.p25, L, M, S).toFixed(2),
    p50: +zToMeasurement(Z_VALUES.p50, L, M, S).toFixed(2),
    p75: +zToMeasurement(Z_VALUES.p75, L, M, S).toFixed(2),
    p90: +zToMeasurement(Z_VALUES.p90, L, M, S).toFixed(2),
    p97: +zToMeasurement(Z_VALUES.p97, L, M, S).toFixed(2),
  }));
}
