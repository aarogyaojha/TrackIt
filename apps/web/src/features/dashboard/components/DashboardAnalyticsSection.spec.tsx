/**
 * @jest-environment jsdom
 */
import * as React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { TicketAnalyticsResponse } from '@trackit/types';
import { ResolvedDateRange } from '../utils/analytics.utils';
import { DashboardAnalyticsView } from './DashboardAnalyticsSection';

jest.mock('recharts', () => {
  const Mock = ({ children }: { children?: React.ReactNode }) =>
    React.createElement('div', { 'data-testid': 'recharts-mock' }, children);
  return {
    ResponsiveContainer: Mock,
    LineChart: Mock,
    BarChart: Mock,
    Line: () => null,
    Bar: () => null,
    XAxis: () => null,
    YAxis: () => null,
    CartesianGrid: () => null,
    Tooltip: () => null,
    Legend: () => null,
  };
});

const sampleResolvedRange: ResolvedDateRange = {
  preset: '7d',
  from: '2026-12-09',
  to: '2026-12-15',
  previousFrom: '2026-12-02',
  previousTo: '2026-12-08',
  bucket: 'day',
  timezone: 'Asia/Kathmandu',
  totalDays: 7,
};

const emptyAnalyticsData: TicketAnalyticsResponse = {
  range: {
    from: '2026-12-09',
    to: '2026-12-15',
    previousFrom: '2026-12-02',
    previousTo: '2026-12-08',
    bucket: 'day',
    timezone: 'Asia/Kathmandu',
  },
  kpis: {
    created: { current: 0, previous: 0, delta: null },
    completed: { current: 0, previous: 0, delta: null },
    cancelled: { current: 0, previous: 0, delta: null },
    completionRate: { current: 0, previous: 0, deltaPoints: null },
  },
  series: [{ bucketStart: '2026-12-15', created: 0, completed: 0 }],
};

describe('DashboardAnalyticsView', () => {
  it('renders empty state and omits collections card when collections is undefined', () => {
    render(
      <DashboardAnalyticsView
        resolvedRange={sampleResolvedRange}
        onSelectPreset={jest.fn()}
        onApplyCustomRange={jest.fn()}
        data={emptyAnalyticsData}
        isLoading={false}
        isError={false}
        onRetry={jest.fn()}
        canViewRevenue={false}
      />,
    );

    expect(screen.getByText('No ticket activity in this range')).toBeTruthy();
    expect(screen.queryByText('Collected (payments received)')).toBeNull();
    expect(screen.getByText('Dec 9 to Dec 15, 2026')).toBeTruthy();
  });

  it('renders error state with retry button and triggers onRetry', () => {
    const onRetry = jest.fn();
    render(
      <DashboardAnalyticsView
        resolvedRange={sampleResolvedRange}
        onSelectPreset={jest.fn()}
        onApplyCustomRange={jest.fn()}
        data={undefined}
        isLoading={false}
        isError={true}
        onRetry={onRetry}
        canViewRevenue={true}
      />,
    );

    expect(screen.getByText('Unable to load analytics')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /retry/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('toggles between chart and table view when data is present', () => {
    render(
      <DashboardAnalyticsView
        resolvedRange={sampleResolvedRange}
        onSelectPreset={jest.fn()}
        onApplyCustomRange={jest.fn()}
        data={{
          ...emptyAnalyticsData,
          kpis: {
            ...emptyAnalyticsData.kpis,
            created: { current: 4, previous: 2, delta: 100 },
          },
          series: [{ bucketStart: '2026-12-15', created: 4, completed: 2 }],
        }}
        isLoading={false}
        isError={false}
        onRetry={jest.fn()}
        canViewRevenue={false}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /view as table/i }));
    expect(screen.getByText('Dec 15')).toBeTruthy();
    expect(screen.getByRole('button', { name: /view as chart/i })).toBeTruthy();
  });
});
