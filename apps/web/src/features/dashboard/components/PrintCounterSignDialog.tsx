'use client';

import * as React from 'react';
import Image from 'next/image';
import { PrinterIcon } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { COUNTER_QR_COPY } from '../dashboard.constants';
import { BRAND_NAME } from '@/constants/app.constants';

export interface PrintCounterSignDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  orgName: string;
  checkInUrl: string;
  qrCodeDataUrl: string;
}

export function PrintCounterSignDialog({
  open,
  onOpenChange,
  orgName,
  checkInUrl,
  qrCodeDataUrl,
}: PrintCounterSignDialogProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100vw-2rem)] sm:max-w-xl p-6">
        <DialogHeader>
          <DialogTitle>{COUNTER_QR_COPY.PRINT_DIALOG_TITLE}</DialogTitle>
          <DialogDescription>
            {COUNTER_QR_COPY.PRINT_DIALOG_DESC}
          </DialogDescription>
        </DialogHeader>

        {/* Printable Counter Stand Poster */}
        <div
          id="counter-sign-printable"
          className="my-2 flex flex-col items-center space-y-5 rounded-2xl border border-border bg-background p-8 text-center print:border-none print:p-8"
        >
          {/* Header */}
          <div className="space-y-1">
            <div className="mb-1 inline-flex items-center rounded-full bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary-text">
              <span>{COUNTER_QR_COPY.SIGN_BADGE}</span>
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-foreground print:text-black">
              {orgName}
            </h2>
            <p className="mx-auto max-w-sm text-sm font-medium text-muted-foreground print:text-gray-600">
              {COUNTER_QR_COPY.INSTRUCTIONS}
            </p>
          </div>

          {/* QR Code Container */}
          <div className="inline-flex flex-col items-center rounded-2xl border border-border bg-qr-background p-4">
            <Image
              src={qrCodeDataUrl}
              alt={`${orgName} Tracking QR Code`}
              width={220}
              height={220}
              className="rounded-md"
              priority
              unoptimized
            />
          </div>

          {/* Direct URL for customers who cannot scan the code */}
          <div className="text-center">
            <p className="text-xs font-mono font-medium text-foreground print:text-black break-all">
              {checkInUrl}
            </p>
          </div>

          {/* Brand Attribution */}
          <div className="pt-2 border-t border-border/30 w-full">
            <p className="mb-1 text-[11px] text-muted-foreground print:text-gray-600">
              {COUNTER_QR_COPY.FOOTER_BRAND_PREFIX}
            </p>
            <Logo name={BRAND_NAME} className="mx-auto text-sm text-foreground" />
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0 pt-2 border-t border-border/40">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {COUNTER_QR_COPY.CLOSE_BUTTON}
          </Button>
          <Button onClick={handlePrint} className="gap-2">
            <PrinterIcon className="size-4" />
            {COUNTER_QR_COPY.PRINT_BUTTON}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
