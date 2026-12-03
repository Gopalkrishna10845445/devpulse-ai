/**
 * Centralized Mineral Steel Chart & Visualization Token References
 *
 * Exposes CSS custom properties so Recharts and visualization components
 * consume design tokens without scattering raw hex values across TSX files.
 */

export const CHART_SERIES_COLORS = [
  'var(--chart-1)', // Steel Blue (#52758E)
  'var(--chart-2)', // Muted Teal (#4D8179)
  'var(--chart-3)', // Warm Amber (#B88A55)
  'var(--chart-4)', // Muted Violet (#887BA2)
  'var(--chart-5)', // Soft Coral (#C45D58)
  'var(--chart-6)', // Blue Gray (#71899B)
] as const;

export const CHART_TOKENS = {
  primary: 'var(--chart-1)',
  secondary: 'var(--chart-2)',
  amber: 'var(--chart-3)',
  violet: 'var(--chart-4)',
  coral: 'var(--chart-5)',
  blueGray: 'var(--chart-6)',
  grid: 'var(--chart-grid)',
  axis: 'var(--chart-axis)',
  cursor: 'var(--chart-cursor)',
} as const;

export const SEVERITY_CHART_COLORS = {
  critical: 'var(--danger)',
  high: 'var(--chart-5)',
  medium: 'var(--warning)',
  low: 'var(--chart-1)',
  info: 'var(--chart-6)',
} as const;

export const JOB_STATUS_CHART_COLORS = {
  completed: 'var(--success)',
  processing: 'var(--chart-1)',
  queued: 'var(--chart-3)',
  failed: 'var(--danger)',
  duplicate: 'var(--chart-6)',
} as const;
