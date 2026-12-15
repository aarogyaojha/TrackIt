'use client';

import * as React from 'react';
import { CalendarIcon, ChevronDownIcon } from 'lucide-react';
import { DateRange } from 'react-day-picker';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { DASHBOARD_ANALYTICS_COPY } from '../dashboard.constants';
import {
  ANALYTICS_DEFAULT_TIMEZONE,
  AnalyticsRangePreset,
  calendarDateToLocalDate,
  formatComparisonRangeDisplay,
  formatDateInTimezone,
  formatDateRangeDisplay,
  localDateToCalendarDate,
  ResolvedDateRange,
  validateCustomDateRange,
} from '../utils/analytics.utils';

interface DateRangeFilterProps {
  resolvedRange: ResolvedDateRange;
  onSelectPreset: (preset: Exclude<AnalyticsRangePreset, 'custom'>) => void;
  onApplyCustomRange: (from: string, to: string) => void;
}

function useIsMobileViewport(): boolean {
  const [isMobile, setIsMobile] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return;
    }
    const media = window.matchMedia('(max-width: 639px)');
    const update = () => setIsMobile(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  return isMobile;
}

export function DateRangeFilter({
  resolvedRange,
  onSelectPreset,
  onApplyCustomRange,
}: DateRangeFilterProps) {
  const isMobile = useIsMobileViewport();
  const [open, setOpen] = React.useState(false);
  const [showCustomCalendar, setShowCustomCalendar] = React.useState(
    resolvedRange.preset === 'custom',
  );
  const [draftRange, setDraftRange] = React.useState<DateRange | undefined>(
    () => ({
      from: localDateToCalendarDate(resolvedRange.from),
      to: localDateToCalendarDate(resolvedRange.to),
    }),
  );
  const [customError, setCustomError] = React.useState<string | null>(null);

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (nextOpen) {
        setShowCustomCalendar(resolvedRange.preset === 'custom');
        setDraftRange({
          from: localDateToCalendarDate(resolvedRange.from),
          to: localDateToCalendarDate(resolvedRange.to),
        });
        setCustomError(null);
      }
      setOpen(nextOpen);
    },
    [resolvedRange.from, resolvedRange.to, resolvedRange.preset],
  );

  const activePresetLabel =
    DASHBOARD_ANALYTICS_COPY.PRESETS.find(
      (p) => p.value === resolvedRange.preset,
    )?.label ?? 'Last 30 days';

  const todayLocal = formatDateInTimezone(
    new Date(),
    ANALYTICS_DEFAULT_TIMEZONE,
  );
  const todayCalendarDate = localDateToCalendarDate(todayLocal);

  const handlePresetClick = (preset: AnalyticsRangePreset) => {
    if (preset === 'custom') {
      setShowCustomCalendar(true);
      setCustomError(null);
      return;
    }
    setShowCustomCalendar(false);
    setCustomError(null);
    onSelectPreset(preset);
    setOpen(false);
  };

  const handleApplyCustom = () => {
    if (!draftRange?.from) {
      setCustomError(DASHBOARD_ANALYTICS_COPY.CUSTOM_PICK_PROMPT);
      return;
    }
    const fromStr = calendarDateToLocalDate(draftRange.from);
    const toStr = calendarDateToLocalDate(draftRange.to ?? draftRange.from);
    const validated = validateCustomDateRange(fromStr, toStr, todayLocal);
    if (!validated.ok) {
      setCustomError(validated.error);
      return;
    }
    setCustomError(null);
    onApplyCustomRange(validated.from, validated.to);
    setOpen(false);
  };

  const filterBody = (
    <div className="flex flex-col gap-4 sm:flex-row">
      <div
        role="group"
        aria-label={DASHBOARD_ANALYTICS_COPY.RANGE_GROUP_LABEL}
        className="grid grid-cols-2 gap-1.5 sm:flex sm:w-40 sm:flex-col"
      >
        {DASHBOARD_ANALYTICS_COPY.PRESETS.map((item) => {
          const isActive =
            item.value === 'custom'
              ? showCustomCalendar
              : !showCustomCalendar && resolvedRange.preset === item.value;
          return (
            <Button
              key={item.value}
              type="button"
              variant={isActive ? 'tonal' : 'ghost'}
              size="sm"
              aria-pressed={isActive}
              onClick={() => handlePresetClick(item.value)}
              className="min-h-11 justify-start px-3 text-xs font-medium"
            >
              {item.label}
            </Button>
          );
        })}
      </div>

      {showCustomCalendar ? (
        <div className="flex flex-col gap-3 border-t border-border pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
          <Calendar
            mode="range"
            selected={draftRange}
            onSelect={(range) => {
              setDraftRange(range);
              setCustomError(null);
            }}
            disabled={{ after: todayCalendarDate }}
            defaultMonth={draftRange?.to ?? todayCalendarDate}
            numberOfMonths={1}
          />
          {customError ? (
            <p role="alert" className="text-xs font-medium text-destructive">
              {customError}
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              {DASHBOARD_ANALYTICS_COPY.CUSTOM_PICK_PROMPT}
            </p>
          )}
          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setOpen(false)}
              className="min-h-11 px-4"
            >
              {DASHBOARD_ANALYTICS_COPY.CUSTOM_CANCEL_BUTTON}
            </Button>
            <Button
              type="button"
              variant="default"
              size="sm"
              onClick={handleApplyCustom}
              className="min-h-11 px-4"
            >
              {DASHBOARD_ANALYTICS_COPY.CUSTOM_APPLY_BUTTON}
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );

  const triggerButton = (
    <Button
      type="button"
      variant="outline"
      size="sm"
      aria-label={DASHBOARD_ANALYTICS_COPY.RANGE_GROUP_LABEL}
      aria-expanded={open}
      onClick={isMobile ? () => handleOpenChange(true) : undefined}
      className="min-h-11 gap-2 px-4 text-sm font-medium"
    >
      <CalendarIcon className="size-4 text-primary-text" />
      <span>{activePresetLabel}</span>
      <ChevronDownIcon className="size-4 text-muted-foreground" />
    </Button>
  );

  return (
    <div className="flex flex-col items-start gap-1 sm:items-end">
      {isMobile ? (
        <>
          {triggerButton}
          <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="w-[calc(100vw-1.5rem)] max-w-sm rounded-2xl p-4">
              <DialogHeader>
                <DialogTitle className="text-base">
                  {DASHBOARD_ANALYTICS_COPY.RANGE_GROUP_LABEL}
                </DialogTitle>
              </DialogHeader>
              {filterBody}
            </DialogContent>
          </Dialog>
        </>
      ) : (
        <Popover open={open} onOpenChange={handleOpenChange}>
          <PopoverTrigger asChild>{triggerButton}</PopoverTrigger>
          <PopoverContent align="end" className="max-w-[calc(100vw-2rem)]">
            {filterBody}
          </PopoverContent>
        </Popover>
      )}

      <p className="text-xs text-muted-foreground">
        <span className="font-medium text-foreground">
          {formatDateRangeDisplay(resolvedRange.from, resolvedRange.to)}
        </span>{' '}
        <span>
          (
          {formatComparisonRangeDisplay(
            resolvedRange.previousFrom,
            resolvedRange.previousTo,
          )}
          )
        </span>
      </p>
    </div>
  );
}
