'use client';

import * as React from 'react';
import { useTheme } from 'next-themes';
import { Palette, RotateCcw } from 'lucide-react';
import { BRAND_COLOR_PRESETS, HEX_COLOR_REGEX } from '@trackit/types';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { deriveBrandTokens } from '@/lib/theme/brand-theme';

export interface BrandColorPickerCardCopy {
  PRESETS_LABEL: string;
  PRIMARY_COLOR_LABEL: string;
  SECONDARY_COLOR_LABEL: string;
  HEX_PLACEHOLDER: string;
  SECONDARY_HEX_PLACEHOLDER: string;
  HEX_INVALID_ERROR: string;
  PREVIEW_LABEL: string;
  PREVIEW_BUTTON: string;
  PREVIEW_BADGE: string;
  SAVE_BUTTON: string;
  SAVING_BUTTON: string;
  RESET_BUTTON: string;
}

export interface BrandThemeSelection {
  brandColor: string | null;
  accentColor: string | null;
}

export interface BrandColorPickerCardProps {
  title: string;
  description: string;
  currentColor: string | null | undefined;
  currentAccentColor: string | null | undefined;
  fallbackColor: string;
  fallbackAccentColor: string;
  allowReset?: boolean;
  isSaving?: boolean;
  copy: BrandColorPickerCardCopy;
  onSave: (colors: BrandThemeSelection) => Promise<void> | void;
}

export function BrandColorPickerCard({
  title,
  description,
  currentColor,
  currentAccentColor,
  fallbackColor,
  fallbackAccentColor,
  allowReset = false,
  isSaving = false,
  copy,
  onSave,
}: BrandColorPickerCardProps) {
  const { resolvedTheme } = useTheme();
  const effectiveSavedPrimary = (currentColor || fallbackColor).toUpperCase();
  const effectiveSavedSecondary = (
    currentAccentColor || fallbackAccentColor
  ).toUpperCase();

  const [draftPrimary, setDraftPrimary] = React.useState(effectiveSavedPrimary);
  const [primaryInput, setPrimaryInput] = React.useState(effectiveSavedPrimary);
  const [draftSecondary, setDraftSecondary] = React.useState(
    effectiveSavedSecondary,
  );
  const [secondaryInput, setSecondaryInput] = React.useState(
    effectiveSavedSecondary,
  );

  React.useEffect(() => {
    setDraftPrimary(effectiveSavedPrimary);
    setPrimaryInput(effectiveSavedPrimary);
  }, [effectiveSavedPrimary]);

  React.useEffect(() => {
    setDraftSecondary(effectiveSavedSecondary);
    setSecondaryInput(effectiveSavedSecondary);
  }, [effectiveSavedSecondary]);

  const isPrimaryValid = HEX_COLOR_REGEX.test(primaryInput);
  const isSecondaryValid = HEX_COLOR_REGEX.test(secondaryInput);
  const isFormValid = isPrimaryValid && isSecondaryValid;

  const previewPrimary = isPrimaryValid
    ? primaryInput.toUpperCase()
    : draftPrimary;
  const previewSecondary = isSecondaryValid
    ? secondaryInput.toUpperCase()
    : draftSecondary;

  const previewTokens = React.useMemo(
    () =>
      deriveBrandTokens(
        previewPrimary,
        previewSecondary,
        resolvedTheme === 'dark',
      ),
    [previewPrimary, previewSecondary, resolvedTheme],
  );

  const hasChanges =
    previewPrimary !== effectiveSavedPrimary ||
    previewSecondary !== effectiveSavedSecondary ||
    (currentColor == null && previewPrimary !== fallbackColor.toUpperCase()) ||
    (currentAccentColor == null &&
      previewSecondary !== fallbackAccentColor.toUpperCase());

  const handleSelectPreset = (hex: string, accentHex: string) => {
    const upperPrimary = hex.toUpperCase();
    const upperSecondary = accentHex.toUpperCase();
    setDraftPrimary(upperPrimary);
    setPrimaryInput(upperPrimary);
    setDraftSecondary(upperSecondary);
    setSecondaryInput(upperSecondary);
  };

  const handleNativePrimaryChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const upper = e.target.value.toUpperCase();
    setDraftPrimary(upper);
    setPrimaryInput(upper);
  };

  const handlePrimaryInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.toUpperCase();
    setPrimaryInput(val);
    if (HEX_COLOR_REGEX.test(val)) {
      setDraftPrimary(val);
    }
  };

  const handleNativeSecondaryChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const upper = e.target.value.toUpperCase();
    setDraftSecondary(upper);
    setSecondaryInput(upper);
  };

  const handleSecondaryInputChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const val = e.target.value.toUpperCase();
    setSecondaryInput(val);
    if (HEX_COLOR_REGEX.test(val)) {
      setDraftSecondary(val);
    }
  };

  const handleSave = async () => {
    if (!isFormValid) return;
    await onSave({
      brandColor: previewPrimary,
      accentColor: previewSecondary,
    });
  };

  const handleReset = async () => {
    await onSave({ brandColor: null, accentColor: null });
  };

  const hasCustomOverride = currentColor != null || currentAccentColor != null;

  return (
    <Card className="shadow-xs">
      <CardHeader className="p-6 pb-5 border-b">
        <div className="flex items-center gap-2">
          <Palette className="size-5 text-primary-text" />
          <CardTitle className="text-xl font-bold">{title}</CardTitle>
        </div>
        <CardDescription className="text-sm text-muted-foreground mt-1">
          {description}
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6 pt-5 space-y-6">
        <div className="space-y-2.5">
          <Label className="text-xs font-medium text-muted-foreground">
            {copy.PRESETS_LABEL}
          </Label>
          <div className="flex flex-wrap gap-2.5">
            {BRAND_COLOR_PRESETS.map((preset) => {
              const isSelected =
                previewPrimary === preset.hex.toUpperCase() &&
                previewSecondary === preset.accentHex.toUpperCase();
              return (
                <button
                  key={preset.name}
                  type="button"
                  title={preset.name}
                  aria-label={preset.name}
                  aria-pressed={isSelected}
                  onClick={() => handleSelectPreset(preset.hex, preset.accentHex)}
                  className={`h-9 w-9 rounded-full border-2 transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                    isSelected
                      ? 'border-foreground scale-110 shadow-sm'
                      : 'border-transparent'
                  }`}
                  style={{
                    backgroundImage: `linear-gradient(135deg, ${preset.hex}, ${preset.accentHex})`,
                  }}
                />
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-xl">
          <div className="space-y-2">
            <Label
              htmlFor="brand-color-hex"
              className="text-xs font-medium text-muted-foreground"
            >
              {copy.PRIMARY_COLOR_LABEL}
            </Label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                aria-label={copy.PRIMARY_COLOR_LABEL}
                value={previewPrimary}
                onChange={handleNativePrimaryChange}
                className="h-10 w-12 shrink-0 cursor-pointer rounded-md border border-input bg-transparent p-1"
              />
              <Input
                id="brand-color-hex"
                value={primaryInput}
                onChange={handlePrimaryInputChange}
                placeholder={copy.HEX_PLACEHOLDER}
                maxLength={7}
                className="font-mono uppercase"
              />
            </div>
            {!isPrimaryValid && (
              <p className="text-xs text-destructive">
                {copy.HEX_INVALID_ERROR}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="accent-color-hex"
              className="text-xs font-medium text-muted-foreground"
            >
              {copy.SECONDARY_COLOR_LABEL}
            </Label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                aria-label={copy.SECONDARY_COLOR_LABEL}
                value={previewSecondary}
                onChange={handleNativeSecondaryChange}
                className="h-10 w-12 shrink-0 cursor-pointer rounded-md border border-input bg-transparent p-1"
              />
              <Input
                id="accent-color-hex"
                value={secondaryInput}
                onChange={handleSecondaryInputChange}
                placeholder={copy.SECONDARY_HEX_PLACEHOLDER}
                maxLength={7}
                className="font-mono uppercase"
              />
            </div>
            {!isSecondaryValid && (
              <p className="text-xs text-destructive">
                {copy.HEX_INVALID_ERROR}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-xs font-medium text-muted-foreground">
            {copy.PREVIEW_LABEL}
          </Label>
          <div className="rounded-xl border border-border overflow-hidden bg-card">
            <div
              className="h-2 w-full"
              style={{ backgroundImage: previewTokens.brandGradient }}
            />
            <div className="p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium"
                  style={{
                    backgroundColor: previewTokens.accent,
                    color: previewTokens.primaryText,
                  }}
                >
                  {copy.PREVIEW_BADGE}
                </span>
              </div>
              <button
                type="button"
                tabIndex={-1}
                className="inline-flex items-center justify-center rounded-lg px-4 h-9 text-sm font-medium pointer-events-none"
                style={{
                  backgroundColor: previewTokens.primary,
                  color: previewTokens.primaryForeground,
                }}
              >
                {copy.PREVIEW_BUTTON}
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Button
            type="button"
            disabled={!isFormValid || isSaving || !hasChanges}
            onClick={handleSave}
          >
            {isSaving ? copy.SAVING_BUTTON : copy.SAVE_BUTTON}
          </Button>
          {allowReset && hasCustomOverride && (
            <Button
              type="button"
              variant="outline"
              disabled={isSaving}
              onClick={handleReset}
            >
              <RotateCcw className="size-4 mr-1.5" />
              {copy.RESET_BUTTON}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
