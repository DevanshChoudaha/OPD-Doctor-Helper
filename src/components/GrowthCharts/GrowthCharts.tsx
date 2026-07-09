import { useState, useEffect, useMemo } from 'react';
import {
  ComposedChart, Line, Scatter, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, ReferenceLine, Label,
} from 'recharts';
import type { ChartType, Sex } from '../../config/whoGrowthData';
import { CHART_META } from '../../config/whoGrowthData';
import { buildCurveData, calculateGrowthResult } from '../../utils/growthCalc';
import { calculateAge } from '../../hooks/useAgeCalc';
import { db, getVisitsForPatient } from '../../db';
import type { ConsultationState } from '../../types';

interface Props {
  state: ConsultationState;
}

interface TrendPoint {
  age: number;
  value: number;
  date: string;
  label: string;
}

const PERCENTILE_LINES = [
  { key: 'p3', color: '#f87171', dash: '4 4', label: 'P3' },
  { key: 'p10', color: '#fb923c', dash: '4 4', label: 'P10' },
  { key: 'p25', color: '#fbbf24', dash: '2 2', label: 'P25' },
  { key: 'p50', color: '#22c55e', dash: '', label: 'P50' },
  { key: 'p75', color: '#fbbf24', dash: '2 2', label: 'P75' },
  { key: 'p90', color: '#fb923c', dash: '4 4', label: 'P90' },
  { key: 'p97', color: '#f87171', dash: '4 4', label: 'P97' },
];

// Custom dot for patient's current measurement
function PatientDot(props: {
  cx?: number; cy?: number; value?: [number, number];
}) {
  const { cx, cy } = props;
  if (!cx || !cy) return null;
  return (
    <g>
      <circle cx={cx} cy={cy} r={8} fill="#1d4ed8" stroke="white" strokeWidth={2} />
      <circle cx={cx} cy={cy} r={3} fill="white" />
    </g>
  );
}

function TrendDot(props: { cx?: number; cy?: number }) {
  const { cx, cy } = props;
  if (!cx || !cy) return null;
  return <circle cx={cx} cy={cy} r={5} fill="#7c3aed" stroke="white" strokeWidth={2} />;
}

export function GrowthCharts({ state }: Props) {
  const { patient, vitals } = state;
  const [chartType, setChartType] = useState<ChartType>('wfa');
  const [sex, setSex] = useState<Sex>(patient.sex === 'F' ? 'F' : 'M');
  const [trendPoints, setTrendPoints] = useState<TrendPoint[]>([]);

  const meta = CHART_META.find(m => m.id === chartType)!;

  // When patient sex changes, sync the toggle
  useEffect(() => {
    if (patient.sex === 'M' || patient.sex === 'F') setSex(patient.sex);
  }, [patient.sex]);

  // Load prior visits for trend line
  useEffect(() => {
    if (!state.savedVisitId) return;

    const loadTrend = async () => {
      // Get visits for current patient via DB
      const visit = await db.visits.get(state.savedVisitId!);
      if (!visit) return;
      const visits = await getVisitsForPatient(visit.patientId);

      const points: TrendPoint[] = visits
        .map(v => {
          const dob = patient.dob;
          const age = calculateAge(dob, v.date);
          if (!age) return null;
          let value: number | undefined;
          if (chartType === 'wfa') value = parseFloat(v.vitals.weight || v.prescriptions[0]?.weight?.toString() || '');
          if (chartType === 'lhfa') value = parseFloat(patient.height || '');
          if (chartType === 'hcfa') value = parseFloat(patient.headCircumference || '');
          if (!value || isNaN(value)) return null;
          return {
            age: age.totalMonths,
            value,
            date: v.date,
            label: v.date,
          };
        })
        .filter(Boolean) as TrendPoint[];

      setTrendPoints(points);
    };

    loadTrend();
  }, [state.savedVisitId, chartType, patient.dob]);

  // Derive current patient's measurement and age
  const currentAge = useMemo(() => calculateAge(patient.dob, patient.date), [patient.dob, patient.date]);

  const currentMeasurement = useMemo(() => {
    const effectiveWeight = parseFloat(vitals.weight || patient.weight || '');
    if (chartType === 'wfa') return isNaN(effectiveWeight) ? undefined : effectiveWeight;
    if (chartType === 'lhfa') return parseFloat(patient.height || '') || undefined;
    if (chartType === 'hcfa') return parseFloat(patient.headCircumference || '') || undefined;
  }, [chartType, vitals.weight, patient.weight, patient.height, patient.headCircumference]);

  const growthResult = useMemo(() => {
    if (!currentMeasurement || !currentAge) return null;
    if (currentAge.totalMonths > meta.maxAge) return null;
    return calculateGrowthResult(currentMeasurement, currentAge.totalMonths, chartType, sex);
  }, [currentMeasurement, currentAge, chartType, sex, meta.maxAge]);

  const curveData = useMemo(() => buildCurveData(chartType, sex), [chartType, sex]);

  // Patient's scatter point (merged into curve data so recharts can place it)
  const patientScatter = useMemo(() => {
    if (!currentMeasurement || !currentAge) return [];
    if (currentAge.totalMonths > meta.maxAge) return [];
    return [{ age: currentAge.totalMonths, value: currentMeasurement }];
  }, [currentMeasurement, currentAge, meta.maxAge]);

  // Missing data message
  let missingMsg = '';
  if (!patient.dob) missingMsg = 'Enter Date of Birth in Patient Details to plot on growth chart.';
  else if (!currentMeasurement) {
    const needed = chartType === 'wfa' ? 'weight' : chartType === 'lhfa' ? 'height (cm)' : 'head circumference (cm)';
    missingMsg = `Enter ${needed} in Patient Details or Vitals to plot on this chart.`;
  } else if (currentAge && currentAge.totalMonths > meta.maxAge) {
    missingMsg = `This chart covers 0–${meta.maxAge} months. Patient is ${currentAge.display} old.`;
  }

  const chartLabel = `${meta.label} — ${sex === 'M' ? 'Boys' : 'Girls'} (0–${meta.maxAge} months)`;

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <div className="flex flex-wrap items-center gap-4">
          {/* Chart type tabs */}
          <div className="flex rounded-lg border border-slate-200 overflow-hidden">
            {CHART_META.map(m => (
              <button
                key={m.id}
                onClick={() => setChartType(m.id)}
                className={`px-3 py-2 text-sm font-medium transition-colors ${
                  chartType === m.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Sex toggle */}
          <div className="flex rounded-lg border border-slate-200 overflow-hidden">
            <button
              onClick={() => setSex('M')}
              className={`px-4 py-2 text-sm font-medium transition-colors ${sex === 'M' ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
            >
              ♂ Boys
            </button>
            <button
              onClick={() => setSex('F')}
              className={`px-4 py-2 text-sm font-medium transition-colors ${sex === 'F' ? 'bg-pink-500 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
            >
              ♀ Girls
            </button>
          </div>

          {/* Patient info summary */}
          {currentAge && currentMeasurement && (
            <div className="text-sm text-slate-600">
              <span className="font-medium">{patient.name || 'Patient'}</span>
              {' — '}Age: <span className="font-semibold text-blue-600">{currentAge.display}</span>
              {' · '}{meta.yLabel}: <span className="font-semibold text-blue-600">{currentMeasurement} {meta.unit}</span>
            </div>
          )}
        </div>
      </div>

      {/* Percentile result badge */}
      {growthResult && (
        <div
          className="rounded-xl border px-4 py-3 flex flex-wrap items-center gap-4"
          style={{ borderColor: growthResult.color, backgroundColor: growthResult.color + '18' }}
        >
          <div>
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Percentile</span>
            <p className="text-2xl font-bold" style={{ color: growthResult.color }}>
              {growthResult.percentile.toFixed(1)}th
            </p>
          </div>
          <div>
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Z-score</span>
            <p className="text-2xl font-bold" style={{ color: growthResult.color }}>
              {growthResult.z > 0 ? '+' : ''}{growthResult.z.toFixed(2)}
            </p>
          </div>
          <div className="flex-1">
            <p className="font-semibold" style={{ color: growthResult.color }}>
              {growthResult.interpretation}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              WHO Growth Standard · {sex === 'M' ? 'Boys' : 'Girls'} {meta.label}
            </p>
          </div>
        </div>
      )}

      {/* Missing data message */}
      {missingMsg && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-800">
          ℹ️ {missingMsg}
        </div>
      )}

      {/* Chart */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <h3 className="text-sm font-semibold text-slate-600 mb-3">{chartLabel}</h3>
        <div className="w-full" style={{ height: 420 }}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={curveData} margin={{ top: 10, right: 30, bottom: 30, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />

              <XAxis
                dataKey="age"
                type="number"
                domain={[0, meta.maxAge]}
                tickCount={meta.maxAge === 36 ? 7 : 13}
                tick={{ fontSize: 11, fill: '#64748b' }}
              >
                <Label value="Age (months)" position="insideBottom" offset={-15} style={{ fontSize: 11, fill: '#64748b' }} />
              </XAxis>

              <YAxis
                domain={meta.yDomain}
                tick={{ fontSize: 11, fill: '#64748b' }}
                width={45}
              >
                <Label
                  value={`${meta.yLabel} (${meta.unit})`}
                  angle={-90}
                  position="insideLeft"
                  offset={10}
                  style={{ fontSize: 11, fill: '#64748b' }}
                />
              </YAxis>

              <Tooltip
                formatter={(value, name) => {
                  const labels: Record<string, string> = {
                    p3: 'P3', p10: 'P10', p25: 'P25', p50: 'P50 (median)',
                    p75: 'P75', p90: 'P90', p97: 'P97',
                  };
                  return [`${value} ${meta.unit}`, labels[String(name)] ?? String(name)];
                }}
                labelFormatter={age => `Age: ${age} months`}
                contentStyle={{ fontSize: 12, borderRadius: 8 }}
              />

              <Legend
                wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
                formatter={(value) => {
                  const labels: Record<string, string> = {
                    p3: 'P3', p10: 'P10', p25: 'P25', p50: 'P50 (median)',
                    p75: 'P75', p90: 'P90', p97: 'P97',
                    patient: '● Patient now', trend: '▪ Prior visits',
                  };
                  return labels[value] ?? value;
                }}
              />

              {/* Percentile curves */}
              {PERCENTILE_LINES.map(({ key, color, dash }) => (
                <Line
                  key={key}
                  dataKey={key}
                  stroke={color}
                  strokeWidth={key === 'p50' ? 2.5 : 1.5}
                  strokeDasharray={dash || undefined}
                  dot={false}
                  activeDot={false}
                  legendType={key === 'p50' ? 'line' : 'none'}
                  name={key}
                  isAnimationActive={false}
                />
              ))}

              {/* Trend dots (prior visits) — only if data exists */}
              {trendPoints.length > 1 && (
                <Scatter
                  name="trend"
                  data={trendPoints.map(p => ({ age: p.age, value: p.value }))}
                  dataKey="value"
                  fill="#7c3aed"
                  shape={<TrendDot />}
                  line={{ stroke: '#7c3aed', strokeWidth: 1.5, strokeDasharray: '3 3' }}
                />
              )}

              {/* Patient's current point */}
              {patientScatter.length > 0 && (
                <Scatter
                  name="patient"
                  data={patientScatter}
                  dataKey="value"
                  shape={<PatientDot />}
                />
              )}

              {/* Age reference line at current age */}
              {currentAge && currentAge.totalMonths <= meta.maxAge && (
                <ReferenceLine
                  x={currentAge.totalMonths}
                  stroke="#1d4ed8"
                  strokeDasharray="4 4"
                  strokeOpacity={0.5}
                />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Legend note */}
        <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-400">
          <span className="flex items-center gap-1">
            <span className="inline-block w-4 h-0.5 bg-green-500"></span> P50 (median)
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block w-4 h-0.5 bg-red-400" style={{ borderTop: '2px dashed' }}></span> P3/P97
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block w-3 h-3 rounded-full bg-blue-600 border-2 border-white" style={{ boxShadow: '0 0 0 1px #1d4ed8' }}></span> Patient (now)
          </span>
          {trendPoints.length > 1 && (
            <span className="flex items-center gap-1">
              <span className="inline-block w-3 h-3 rounded-full bg-purple-600"></span> Prior visits
            </span>
          )}
        </div>
      </div>

      {/* Disclaimer */}
      <div className="text-xs text-slate-400 px-1">
        ⚠️ WHO Child Growth Standards (2006). Plotted LMS values — verify against official WHO tables before clinical decisions.
        <a
          href="https://www.who.int/childgrowth/standards/"
          target="_blank"
          rel="noreferrer"
          className="ml-1 text-blue-400 underline"
        >
          WHO source
        </a>
      </div>
    </div>
  );
}
