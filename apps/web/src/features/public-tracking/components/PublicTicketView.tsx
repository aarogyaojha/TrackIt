import * as React from 'react';
import Link from 'next/link';
import { PaymentStatus } from '@trackit/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ROUTES } from '@/constants/app.constants';
import { PaymentStatusBadge } from '@/features/tickets/components/PaymentStatusBadge';
import { StatusBadge } from '@/features/tickets/components/StatusBadge';
import { formatCurrency } from '@/lib/utils';
import { PublicTicketData } from '../api/usePublicTicket';
import { PUBLIC_TRACKING_COPY } from '../public-tracking.constants';
import { TicketStatusStepper } from './TicketStatusStepper';

interface PublicTicketViewProps {
  ticket: PublicTicketData;
}

export function PublicTicketView({ ticket }: PublicTicketViewProps) {
  const createdDateFormatted = ticket.createdAt
    ? new Date(ticket.createdAt).toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : null;
  const lastUpdatedAt = ticket.statusHistory.reduce<Date | undefined>(
    (latest, item) => {
      const changedAt = new Date(item.changedAt);
      return !latest || changedAt > latest ? changedAt : latest;
    },
    undefined,
  );
  const lastUpdatedFormatted = lastUpdatedAt?.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  const currentStatusLabel =
    ticket.customerLabel || ticket.status || PUBLIC_TRACKING_COPY.LIVE_UPDATE_BADGE;

  return (
    <div className="customer-ticket-fade mx-auto w-full max-w-3xl space-y-5 px-4 py-8 sm:py-12">
      <Card className="text-center">
        <CardContent className="space-y-2 pt-6">
          <StatusBadge
            status={ticket.status || ''}
            category={ticket.category || ticket.statusCategory}
            label={currentStatusLabel}
            className="px-4 py-2 text-base !duration-0"
          />
          <p className="mx-auto max-w-lg text-sm text-muted-foreground">
            {ticket.customerDescription ||
              PUBLIC_TRACKING_COPY.CURRENT_STATUS_SENTENCE(currentStatusLabel)}
          </p>
        </CardContent>
      </Card>

      {/* Stepper Card */}
      <Card>
        <CardContent>
          <TicketStatusStepper
            status={ticket.status}
            category={ticket.category || ticket.statusCategory}
            customerLabel={ticket.customerLabel}
            stages={ticket.stages}
            workflow={ticket.workflow}
            animateCurrentStage={false}
          />
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4 text-sm">
        <p className="text-muted-foreground">
          {PUBLIC_TRACKING_COPY.TICKET_CODE_LABEL}:{' '}
          <span className="font-mono font-semibold text-foreground">
            {ticket.code}
          </span>
        </p>
        {lastUpdatedFormatted && (
          <p className="text-xs text-muted-foreground">
            {PUBLIC_TRACKING_COPY.LAST_UPDATED_LABEL}: {lastUpdatedFormatted}
          </p>
        )}
      </div>

      {/* Ticket Details Grid */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">
            {PUBLIC_TRACKING_COPY.DETAILS_TITLE}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">
                {PUBLIC_TRACKING_COPY.CUSTOMER_LABEL}
              </p>
              <p className="text-sm font-semibold text-foreground">
                {ticket.customerName}
              </p>
            </div>

            {createdDateFormatted && (
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">
                  {PUBLIC_TRACKING_COPY.CREATED_LABEL}
                </p>
                <p className="text-sm font-semibold text-foreground">
                  {createdDateFormatted}
                </p>
              </div>
            )}

            <div className="sm:col-span-2 space-y-1 pt-2 border-t border-border">
              <p className="text-xs font-medium text-muted-foreground">
                {PUBLIC_TRACKING_COPY.ITEM_LABEL}
              </p>
              <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                {ticket.itemDescription}
              </p>
            </div>

            <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-border">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">
                  {PUBLIC_TRACKING_COPY.PRICE_LABEL}
                </p>
                <p className="text-sm font-semibold tabular-nums text-foreground">
                  {ticket.price !== null && ticket.price !== undefined
                    ? formatCurrency(ticket.price)
                    : PUBLIC_TRACKING_COPY.PRICE_PENDING_LABEL}
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">
                  {PUBLIC_TRACKING_COPY.PAYMENT_STATUS_LABEL}
                </p>
                <div>
                  <PaymentStatusBadge status={ticket.paymentStatus} />
                </div>
              </div>

              {ticket.price !== null &&
                ticket.price !== undefined &&
                ticket.paymentStatus === PaymentStatus.PARTIAL && (
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-muted-foreground">
                      {PUBLIC_TRACKING_COPY.PAID_AMOUNT_LABEL} /{' '}
                      {PUBLIC_TRACKING_COPY.BALANCE_DUE_LABEL}
                    </p>
                    <p className="text-sm font-semibold tabular-nums text-foreground">
                      {formatCurrency(ticket.paidAmount ?? 0)} /{' '}
                      {formatCurrency(
                        Math.max(0, ticket.price - (ticket.paidAmount ?? 0)),
                      )}
                    </p>
                  </div>
                )}
            </div>
          </div>
        </CardContent>
      </Card>

      <details className="rounded-2xl border border-border bg-card p-4">
        <summary className="cursor-pointer list-none font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {PUBLIC_TRACKING_COPY.HISTORY_TOGGLE}
        </summary>
        <div className="pt-4">
          <h2 className="mb-3 text-sm font-medium text-muted-foreground">
            {PUBLIC_TRACKING_COPY.STATUS_TIMELINE_TITLE}
          </h2>
          {ticket.statusHistory && ticket.statusHistory.length > 0 ? (
            <div className="space-y-3">
              {ticket.statusHistory.map((item, index) => {
                const historyLabel = (item.customerLabel || '').trim().toLowerCase();
                const matchingWorkflowStatus = ticket.workflow?.statuses.find(
                  (stage) =>
                    stage.key.toLowerCase() === (item.status || '').toLowerCase(),
                );
                const matchingStage = ticket.stages?.find(
                  (stage) =>
                    stage.customerLabel.trim().toLowerCase() === historyLabel,
                );
                const timeString = new Date(item.changedAt).toLocaleString(
                  undefined,
                  {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  },
                );

                return (
                  <div key={index} className="flex flex-wrap items-center justify-between gap-2">
                    <StatusBadge
                      status={item.status || item.customerLabel || ''}
                      label={item.customerLabel}
                      className="!duration-0"
                      category={
                        matchingWorkflowStatus?.category ||
                        matchingStage?.category
                      }
                    />
                    <span className="text-xs text-muted-foreground">
                      {timeString}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              {PUBLIC_TRACKING_COPY.TIMELINE_EMPTY}
            </p>
          )}
        </div>
      </details>

      {/* Footer attribution */}
      <div className="text-center pt-4 pb-2">
        <p className="text-xs text-muted-foreground">
          {PUBLIC_TRACKING_COPY.FOOTER_ATTRIBUTION_PREFIX}{' '}
          <Link
            href={ROUTES.HOME}
            className="font-semibold text-foreground hover:underline transition-colors"
          >
            {PUBLIC_TRACKING_COPY.FOOTER_ATTRIBUTION_BRAND}
          </Link>
        </p>
      </div>
    </div>
  );
}
