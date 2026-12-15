import * as React from 'react';
import Link from 'next/link';
import { CalendarDaysIcon, UserRoundIcon, WrenchIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useWorkflow } from '@/features/workflows/api/useWorkflow';
import { Ticket } from '../api/types';
import { TICKETS_LIST_COPY } from '../tickets.constants';
import { StatusBadge } from './StatusBadge';
import { StatusUpdateControl } from './StatusUpdateControl';
import { TicketPaymentControl } from './TicketPaymentControl';

export interface TicketCardsProps {
  tickets: Ticket[];
}

export function TicketCards({ tickets }: TicketCardsProps) {
  const [initialTicketIds] = React.useState(() => tickets.slice(0, 8).map((ticket) => ticket.id));
  if (tickets.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-card p-12 text-center">
        <h3 className="text-base font-semibold text-foreground">
          {TICKETS_LIST_COPY.EMPTY_STATE_TITLE}
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {TICKETS_LIST_COPY.EMPTY_STATE_DESCRIPTION}
        </p>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {tickets.map((ticket) => {
        const staggerIndex = initialTicketIds.indexOf(ticket.id);
        return <TicketCard key={ticket.id} ticket={ticket} staggerIndex={staggerIndex} />;
      })}
    </div>
  );
}

function TicketCard({ ticket, staggerIndex }: { ticket: Ticket; staggerIndex: number }) {
  // The ticket list response may omit workflow details; status controls load
  // the same workflow query, which provides a category for legacy tickets.
  const { data: workflow } = useWorkflow(ticket.workflowId);
  const currentStage = workflow?.statuses.find(
    (stage) => stage.key.toLowerCase() === ticket.status.toLowerCase(),
  );
  const formattedDate = ticket.createdAt
    ? new Date(ticket.createdAt).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : '—';

  return (
    <Card className={`ticket-card-container flex flex-col ${staggerIndex >= 0 ? 'stagger-enter' : ''}`} style={staggerIndex >= 0 ? ({ '--stagger-index': staggerIndex } as React.CSSProperties) : undefined}>
      <CardHeader className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <CardTitle className="font-mono text-base font-bold text-primary-text">
            {ticket.code}
          </CardTitle>
          <StatusBadge
            status={ticket.status}
            category={ticket.statusCategory ?? currentStage?.category}
            label={currentStage?.customerLabel ?? currentStage?.name}
            neutral
          />
        </div>
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <UserRoundIcon className="size-4 shrink-0 text-muted-foreground" />
          <span className="truncate">{ticket.customerName}</span>
        </div>
        <p className="pl-6 text-xs text-muted-foreground">
          {ticket.customerPhone}
        </p>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 p-4 pt-0">
        <div className="flex items-start gap-2 text-sm text-muted-foreground">
          <WrenchIcon className="mt-0.5 size-4 shrink-0" />
          <span className="line-clamp-2">{ticket.itemDescription}</span>
        </div>
        <div>
          <TicketPaymentControl ticket={ticket} compact />
        </div>
        <div className="space-y-3 border-t border-border pt-4">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <CalendarDaysIcon className="size-3.5" />
            {formattedDate}
          </div>
          <div className="ticket-card-action-row flex flex-wrap items-center gap-2">
            <StatusUpdateControl
              ticketId={ticket.id}
              currentStatus={ticket.status}
              workflowId={ticket.workflowId}
              price={ticket.price}
              compact
            />
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="ticket-card-view-action font-medium"
            >
              <Link href={`/dashboard/tickets/${ticket.id}`}>
                {TICKETS_LIST_COPY.VIEW_DETAILS_BUTTON}
              </Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
