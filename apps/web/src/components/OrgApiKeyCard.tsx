'use client';

import * as React from 'react';
import {
  CheckIcon,
  CopyIcon,
  KeyRoundIcon,
  RefreshCwIcon,
  ShieldAlertIcon,
  Trash2Icon,
} from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export interface OrgApiKeyCardCopy {
  TITLE: string;
  DESCRIPTION: string;
  STATUS_ACTIVE: string;
  STATUS_NONE: string;
  PREFIX_LABEL: string;
  NO_KEY_HINT: string;
  REVEAL_WARNING: string;
  COPY_BUTTON: string;
  COPIED_LABEL: string;
  DISMISS_REVEAL_BUTTON: string;
  GENERATE_BUTTON: string;
  GENERATING_BUTTON: string;
  ROTATE_BUTTON: string;
  ROTATING_BUTTON: string;
  REVOKE_BUTTON: string;
  REVOKING_BUTTON: string;
  ROTATE_DIALOG_TITLE: string;
  ROTATE_DIALOG_DESCRIPTION: string;
  ROTATE_DIALOG_CONFIRM: string;
  REVOKE_DIALOG_TITLE: string;
  REVOKE_DIALOG_DESCRIPTION: string;
  REVOKE_DIALOG_CONFIRM: string;
  CANCEL_BUTTON: string;
  ENDPOINT_LABEL: string;
  HEADER_LABEL: string;
}

export interface OrgApiKeyCardProps {
  orgSlug: string;
  apiKeyPrefix: string | null | undefined;
  isGenerating?: boolean;
  isRevoking?: boolean;
  copy: OrgApiKeyCardCopy;
  onGenerate: () => Promise<{ apiKey: string; apiKeyPrefix: string } | undefined>;
  onRevoke: () => Promise<void>;
}

export function OrgApiKeyCard({
  orgSlug,
  apiKeyPrefix,
  isGenerating = false,
  isRevoking = false,
  copy,
  onGenerate,
  onRevoke,
}: OrgApiKeyCardProps) {
  const [revealedKey, setRevealedKey] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);

  const hasKey = Boolean(apiKeyPrefix);
  const isBusy = isGenerating || isRevoking;

  const handleGenerate = async () => {
    const result = await onGenerate();
    if (result?.apiKey) {
      setRevealedKey(result.apiKey);
      setCopied(false);
    }
  };

  const handleRevoke = async () => {
    await onRevoke();
    setRevealedKey(null);
  };

  const handleCopy = async () => {
    if (!revealedKey) return;
    try {
      await navigator.clipboard.writeText(revealedKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <Card className="shadow-xs">
      <CardHeader className="p-6 pb-5 border-b">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <KeyRoundIcon className="size-5 text-primary-text" />
            <CardTitle className="text-xl font-bold">{copy.TITLE}</CardTitle>
          </div>
          <Badge variant={hasKey ? 'success' : 'secondary'}>
            {hasKey ? copy.STATUS_ACTIVE : copy.STATUS_NONE}
          </Badge>
        </div>
        <CardDescription className="text-sm text-muted-foreground mt-1">
          {copy.DESCRIPTION}
        </CardDescription>
      </CardHeader>

      <CardContent className="p-6 pt-5 space-y-5">
        {revealedKey && (
          <div className="rounded-xl border border-warning/40 bg-warning/10 p-4 space-y-3">
            <div className="flex items-start gap-2 text-xs font-medium text-warning">
              <ShieldAlertIcon className="size-4 shrink-0 mt-0.5" />
              <span>{copy.REVEAL_WARNING}</span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={revealedKey}
                className="flex-1 min-w-0 rounded-lg border border-input bg-background px-3 h-10 text-xs sm:text-sm font-mono text-foreground focus:outline-hidden"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-10 shrink-0"
                onClick={handleCopy}
              >
                {copied ? (
                  <>
                    <CheckIcon className="size-4 mr-1.5 text-success" />
                    {copy.COPIED_LABEL}
                  </>
                ) : (
                  <>
                    <CopyIcon className="size-4 mr-1.5" />
                    {copy.COPY_BUTTON}
                  </>
                )}
              </Button>
            </div>
            <div className="flex justify-end">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setRevealedKey(null)}
              >
                <CheckIcon className="size-4 mr-1.5" />
                {copy.DISMISS_REVEAL_BUTTON}
              </Button>
            </div>
          </div>
        )}

        {hasKey ? (
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              {copy.PREFIX_LABEL}
            </span>
            <p className="text-sm font-mono font-medium text-foreground">
              {apiKeyPrefix}••••••••••••••••••••••••••••••••
            </p>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">{copy.NO_KEY_HINT}</p>
        )}

        <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-muted-foreground">
              {copy.ENDPOINT_LABEL}:
            </span>
            <code className="font-mono text-foreground break-all">
              GET /api/v1/integrations/v1/orgs/{orgSlug}/lookup?query=...
            </code>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-muted-foreground">
              {copy.HEADER_LABEL}:
            </span>
            <code className="font-mono text-foreground">
              x-api-key: &lt;api-key&gt;
            </code>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          {!hasKey ? (
            <Button type="button" disabled={isBusy} onClick={handleGenerate}>
              <KeyRoundIcon className="size-4 mr-1.5" />
              {isGenerating ? copy.GENERATING_BUTTON : copy.GENERATE_BUTTON}
            </Button>
          ) : (
            <>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button type="button" variant="outline" disabled={isBusy}>
                    <RefreshCwIcon className="size-4 mr-1.5" />
                    {isGenerating ? copy.ROTATING_BUTTON : copy.ROTATE_BUTTON}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      {copy.ROTATE_DIALOG_TITLE}
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      {copy.ROTATE_DIALOG_DESCRIPTION}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>{copy.CANCEL_BUTTON}</AlertDialogCancel>
                    <AlertDialogAction onClick={handleGenerate}>
                      {copy.ROTATE_DIALOG_CONFIRM}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    type="button"
                    variant="destructive"
                    disabled={isBusy}
                  >
                    <Trash2Icon className="size-4 mr-1.5" />
                    {isRevoking ? copy.REVOKING_BUTTON : copy.REVOKE_BUTTON}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      {copy.REVOKE_DIALOG_TITLE}
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      {copy.REVOKE_DIALOG_DESCRIPTION}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>{copy.CANCEL_BUTTON}</AlertDialogCancel>
                    <AlertDialogAction
                      className="bg-destructive text-white hover:bg-destructive/90"
                      onClick={handleRevoke}
                    >
                      {copy.REVOKE_DIALOG_CONFIRM}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
