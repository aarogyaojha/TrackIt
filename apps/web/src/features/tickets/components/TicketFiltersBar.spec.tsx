/**
 * @jest-environment jsdom
 */
import * as React from 'react';
import { render, screen } from '@testing-library/react';
import { StatusCategory } from '@trackit/types';
import { TicketFiltersBar } from './TicketFiltersBar';

describe('TicketFiltersBar', () => {
  it('renders primary lifecycle tabs (Active, Completed, Cancelled) and nested Active stage tabs', () => {
    render(
      <TicketFiltersBar
        search=""
        lifecycle="active"
        statusCategory={undefined}
        onSearchChange={jest.fn()}
        onLifecycleChange={jest.fn()}
        onStatusCategoryChange={jest.fn()}
      />,
    );

    expect(screen.getByRole('tab', { name: 'Active' })).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Completed' })).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Cancelled' })).toBeTruthy();

    expect(screen.getByRole('tab', { name: 'All Active' })).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Received' })).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'In Progress' })).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Ready' })).toBeTruthy();
  });

  it('hides nested Active stage tabs when Completed or Cancelled is selected', () => {
    const { rerender } = render(
      <TicketFiltersBar
        search=""
        lifecycle="completed"
        statusCategory={undefined}
        onSearchChange={jest.fn()}
        onLifecycleChange={jest.fn()}
        onStatusCategoryChange={jest.fn()}
      />,
    );

    expect(screen.queryByRole('tab', { name: 'All Active' })).toBeNull();

    rerender(
      <TicketFiltersBar
        search=""
        lifecycle="cancelled"
        statusCategory={StatusCategory.INITIAL}
        onSearchChange={jest.fn()}
        onLifecycleChange={jest.fn()}
        onStatusCategoryChange={jest.fn()}
      />,
    );

    expect(screen.queryByRole('tab', { name: 'All Active' })).toBeNull();
  });
});
