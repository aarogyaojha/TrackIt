'use client';

import * as React from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { DayPicker } from 'react-day-picker';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn('p-1', className)}
      classNames={{
        months: 'flex flex-col gap-4 sm:flex-row',
        month: 'flex flex-col gap-3',
        month_caption: 'relative flex h-10 items-center justify-center',
        caption_label: 'text-sm font-semibold text-foreground',
        nav: 'flex items-center justify-between',
        button_previous: cn(
          buttonVariants({ variant: 'outline', size: 'icon' }),
          'absolute left-0 top-0 size-10 rounded-full p-0',
        ),
        button_next: cn(
          buttonVariants({ variant: 'outline', size: 'icon' }),
          'absolute right-0 top-0 size-10 rounded-full p-0',
        ),
        month_grid: 'w-full border-collapse',
        weekdays: 'flex',
        weekday:
          'text-muted-foreground w-10 sm:w-9 rounded-md text-xs font-medium text-center py-1',
        week: 'mt-1 flex w-full',
        day: 'relative p-0 text-center text-sm focus-within:relative focus-within:z-20 [&:has([aria-selected])]:bg-accent [&:has([aria-selected].day-range-end)]:rounded-r-full [&:has([aria-selected].day-range-start)]:rounded-l-full',
        day_button: cn(
          buttonVariants({ variant: 'ghost' }),
          'size-10 sm:size-9 min-h-10 sm:min-h-9 rounded-full p-0 font-normal aria-selected:opacity-100',
        ),
        range_start: 'day-range-start rounded-l-full',
        range_end: 'day-range-end rounded-r-full',
        selected:
          'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground rounded-full',
        today: 'bg-accent text-accent-foreground font-semibold rounded-full',
        outside: 'text-muted-foreground opacity-50',
        disabled: 'text-muted-foreground opacity-40 pointer-events-none',
        range_middle:
          'aria-selected:bg-accent aria-selected:text-accent-foreground rounded-none',
        hidden: 'invisible',
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) =>
          orientation === 'left' ? (
            <ChevronLeftIcon className="size-4" />
          ) : (
            <ChevronRightIcon className="size-4" />
          ),
      }}
      {...props}
    />
  );
}

export { Calendar };
