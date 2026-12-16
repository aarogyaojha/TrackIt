'use client';

import * as React from 'react';
import { StatusCategory } from '@trackit/types';
import { SearchIcon, XIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TicketLifecycleTab } from '../api/types';
import { TICKETS_LIST_COPY } from '../tickets.constants';

export interface TicketFiltersBarProps {
  search: string;
  lifecycle: TicketLifecycleTab;
  statusCategory?: StatusCategory;
  onSearchChange: (search: string) => void;
  onLifecycleChange: (lifecycle: TicketLifecycleTab) => void;
  onStatusCategoryChange: (category?: StatusCategory) => void;
}

const ALL_ACTIVE_VALUE = 'ALL';

export function TicketFiltersBar({
  search,
  lifecycle,
  statusCategory,
  onSearchChange,
  onLifecycleChange,
  onStatusCategoryChange,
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

  const currentSubTab = statusCategory ?? ALL_ACTIVE_VALUE;

  const handleSubTabChange = (val: string) => {
    if (val === ALL_ACTIVE_VALUE) {
      onStatusCategoryChange(undefined);
    } else {
      onStatusCategoryChange(val as StatusCategory);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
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

        {/* Primary 3-tab lifecycle filter: Active | Completed | Cancelled */}
        <Tabs
          value={lifecycle}
          onValueChange={(val) => onLifecycleChange(val as TicketLifecycleTab)}
          className="w-full md:w-auto"
        >
          <TabsList
            aria-label={TICKETS_LIST_COPY.LIFECYCLE_TABS_LABEL}
            className="grid w-full grid-cols-3 md:inline-flex md:w-auto"
          >
            {TICKETS_LIST_COPY.LIFECYCLE_TABS.map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="px-4"
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {/* Nested stage tabs under Active */}
      {lifecycle === 'active' ? (
        <Tabs
          value={currentSubTab}
          onValueChange={handleSubTabChange}
          className="w-full"
        >
          <TabsList
            aria-label={TICKETS_LIST_COPY.ACTIVE_SUBTABS_LABEL}
            className="flex h-auto w-full flex-wrap justify-start gap-1 rounded-2xl bg-muted/60 p-1.5 sm:inline-flex sm:w-auto sm:rounded-full sm:p-1"
          >
            {TICKETS_LIST_COPY.ACTIVE_SUBTABS.map((sub) => (
              <TabsTrigger
                key={sub.value}
                value={sub.value}
                className="px-3.5 text-xs sm:text-sm"
              >
                {sub.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      ) : null}
    </div>
  );
}
