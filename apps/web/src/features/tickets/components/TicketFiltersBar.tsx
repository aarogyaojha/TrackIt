'use client';

import * as React from 'react';
import { TicketStatus } from '@trackit/types';
import { SearchIcon, XIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  TICKET_STATUS_LABELS,
  TICKETS_LIST_COPY,
} from '../tickets.constants';

export interface TicketFiltersBarProps {
  search: string;
  status?: TicketStatus;
  onSearchChange: (search: string) => void;
  onStatusChange: (status?: TicketStatus) => void;
}

const ALL_STATUS_VALUE = 'ALL';

export function TicketFiltersBar({
  search,
  status,
  onSearchChange,
  onStatusChange,
}: TicketFiltersBarProps) {
  const [localSearch, setLocalSearch] = React.useState(search);
  const [prevSearch, setPrevSearch] = React.useState(search);

  // Synchronize local search state during render when prop changes
  if (prevSearch !== search) {
    setPrevSearch(search);
    setLocalSearch(search);
  }

  // Debounce search input changes by ~350ms
  React.useEffect(() => {
    const timer = setTimeout(() => {
      if (localSearch !== search) {
        onSearchChange(localSearch);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [localSearch, search, onSearchChange]);

  const handleStatusSelect = (val: string | null) => {
    if (!val || val === ALL_STATUS_VALUE) {
      onStatusChange(undefined);
    } else {
      onStatusChange(val as TicketStatus);
    }
  };

  const currentSelectValue = status || ALL_STATUS_VALUE;

  return (
    <div className="flex w-full items-center gap-3">
      <div className="relative min-w-0 flex-1">
        <SearchIcon
          aria-hidden="true"
          className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          placeholder={TICKETS_LIST_COPY.SEARCH_PLACEHOLDER}
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          className="w-full pl-9 pr-12 [&::-webkit-search-cancel-button]:hidden"
        />
        {localSearch && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute right-0.5 top-1/2 -translate-y-1/2"
            aria-label={TICKETS_LIST_COPY.SEARCH_CLEAR_LABEL}
            onClick={() => setLocalSearch('')}
          >
            <XIcon aria-hidden="true" className="size-4" />
          </Button>
        )}
      </div>

      <div className="w-fit shrink-0">
        <Select
          value={currentSelectValue}
          onValueChange={handleStatusSelect}
        >
          <SelectTrigger className="w-fit min-w-[8.5rem]">
            <SelectValue placeholder={TICKETS_LIST_COPY.STATUS_FILTER_ALL}>
              {(val: string | null) => {
                if (!val || val === ALL_STATUS_VALUE) {
                  return TICKETS_LIST_COPY.STATUS_FILTER_ALL;
                }
                return TICKET_STATUS_LABELS[val as TicketStatus] || val;
              }}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_STATUS_VALUE}>
              {TICKETS_LIST_COPY.STATUS_FILTER_ALL}
            </SelectItem>
            {Object.values(TicketStatus).map((st) => (
              <SelectItem key={st} value={st}>
                {TICKET_STATUS_LABELS[st]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
