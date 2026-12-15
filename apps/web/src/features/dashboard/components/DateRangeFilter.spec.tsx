/**
 * @jest-environment jsdom
 */
import * as React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { ResolvedDateRange } from '../utils/analytics.utils';
import { DateRangeFilter } from './DateRangeFilter';

const baseRange: ResolvedDateRange = {
  preset: '30d',
  from: '2026-11-16',
  to: '2026-12-15',
  previousFrom: '2026-10-17',
  previousTo: '2026-11-15',
  bucket: 'day',
  timezone: 'Asia/Kathmandu',
  totalDays: 30,
};

function mockMatchMedia(matches: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: jest.fn().mockImplementation((query: string) => ({
      matches,
      media: query,
      onchange: null,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      addListener: jest.fn(),
      removeListener: jest.fn(),
      dispatchEvent: jest.fn(),
    })),
  });
}

describe('DateRangeFilter', () => {
  it('displays resolved range and comparison period, and allows selecting presets on desktop', () => {
    mockMatchMedia(false);
    const onSelectPreset = jest.fn();

    render(
      <DateRangeFilter
        resolvedRange={baseRange}
        onSelectPreset={onSelectPreset}
        onApplyCustomRange={jest.fn()}
      />,
    );

    expect(screen.getByText('Nov 16 to Dec 15, 2026')).toBeTruthy();
    expect(screen.getByText(/vs Oct 17 to Nov 15/)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /analytics date range/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Last month' }));
    expect(onSelectPreset).toHaveBeenCalledWith('last-month');
  });

  it('opens custom calendar view and applies custom range in mobile dialog layout', () => {
    mockMatchMedia(true);
    const onApplyCustomRange = jest.fn();

    render(
      <DateRangeFilter
        resolvedRange={{
          ...baseRange,
          preset: 'custom',
          from: '2026-12-01',
          to: '2026-12-15',
          previousFrom: '2026-11-16',
          previousTo: '2026-11-30',
          totalDays: 15,
        }}
        onSelectPreset={jest.fn()}
        onApplyCustomRange={onApplyCustomRange}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /analytics date range/i }));
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Apply range' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Apply range' }));
    expect(onApplyCustomRange).toHaveBeenCalledWith('2026-12-01', '2026-12-15');
  });
});
