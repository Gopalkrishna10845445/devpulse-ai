'use client';

import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CHART_TOKENS } from '@/lib/colorTokens';

export interface BarDatum {
  name: string;
  value: number;
  color?: string;
  meta?: string;
}

interface TelemetryBarChartProps {
  title: string;
  subtitle?: string;
  data: BarDatum[];
  height?: number;
  valueSuffix?: string;
  emptyMessage?: string;
  barColor?: string;
  layout?: 'horizontal' | 'vertical';
}

const CustomTooltip: React.FC<{
  active?: boolean;
  payload?: Array<{ value: number; payload: BarDatum }>;
  label?: string;
  valueSuffix?: string;
}> = ({ active, payload, label, valueSuffix = '' }) => {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0];
  return (
    <div className="bg-surface border border-input rounded-md px-3 py-2 shadow-dropdown text-caption">
      <p className="font-medium text-foreground">{label || item.payload.name}</p>
      <p className="font-mono text-primary-ink font-semibold mt-0.5 tabular-nums">
        {item.value.toLocaleString()}
        {valueSuffix}
      </p>
      {item.payload.meta && (
        <p className="text-[11px] text-muted-foreground mt-0.5">{item.payload.meta}</p>
      )}
    </div>
  );
};

export const TelemetryBarChart: React.FC<TelemetryBarChartProps> = ({
  title,
  subtitle,
  data,
  height = 220,
  valueSuffix = '',
  emptyMessage = 'Run repository analysis to populate telemetry.',
  barColor = CHART_TOKENS.primary,
  layout = 'horizontal',
}) => {
  const hasData = data.some((d) => d.value > 0);

  return (
    <div className="bg-surface border border-border rounded-lg p-5 flex flex-col justify-between space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-heading-sm text-foreground">{title}</h3>
          {subtitle && <p className="text-caption text-muted-foreground mt-0.5">{subtitle}</p>}
        </div>
        {hasData && (
          <span className="text-[11px] font-mono text-muted-foreground tabular-nums">
            {data.reduce((sum, d) => sum + d.value, 0).toLocaleString()} total
          </span>
        )}
      </div>

      {!hasData ? (
        <div
          style={{ height }}
          className="rounded-md bg-surface-secondary border border-dashed border-input flex items-center justify-center px-6 text-center"
        >
          <p className="text-caption text-muted-foreground max-w-xs">{emptyMessage}</p>
        </div>
      ) : (
        <div style={{ width: '100%', height }} className="min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            {layout === 'vertical' ? (
              <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 4, bottom: 4 }}>
                <CartesianGrid stroke={CHART_TOKENS.grid} strokeDasharray="3 3" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fill: CHART_TOKENS.axis, fontSize: 11, fontFamily: 'var(--font-mono)' }}
                  axisLine={{ stroke: CHART_TOKENS.grid }}
                  tickLine={false}
                  allowDecimals={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={96}
                  tick={{ fill: 'var(--text-secondary)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip valueSuffix={valueSuffix} />} cursor={{ fill: CHART_TOKENS.cursor }} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} maxBarSize={22}>
                  {data.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color || barColor} />
                  ))}
                </Bar>
              </BarChart>
            ) : (
              <BarChart data={data} margin={{ top: 6, right: 8, left: -12, bottom: 2 }}>
                <CartesianGrid stroke={CHART_TOKENS.grid} strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: CHART_TOKENS.axis, fontSize: 11, fontFamily: 'var(--font-mono)' }}
                  axisLine={{ stroke: CHART_TOKENS.grid }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: CHART_TOKENS.axis, fontSize: 11, fontFamily: 'var(--font-mono)' }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip content={<CustomTooltip valueSuffix={valueSuffix} />} cursor={{ fill: CHART_TOKENS.cursor }} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={36}>
                  {data.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color || barColor} />
                  ))}
                </Bar>
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      )}

      {/* Accessible tabular summary beneath chart */}
      {hasData && (
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-2 border-t border-border text-[11px] font-mono">
          {data.map((d) => (
            <div key={d.name} className="flex items-center gap-1.5 text-text-secondary">
              <span
                className="w-2 h-2 rounded-sm flex-shrink-0"
                style={{ backgroundColor: d.color || barColor }}
                aria-hidden="true"
              />
              <span>{d.name}:</span>
              <span className="text-foreground font-medium tabular-nums">
                {d.value.toLocaleString()}
                {valueSuffix}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
