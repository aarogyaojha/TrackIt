import * as React from 'react';
import {
  PlatformBrandThemeCard,
  PlatformSettingsToggle,
} from '@/features/superadmin/components';

export default function SuperAdminSettingsPage() {
  return (
    <div className="space-y-8">
      <PlatformSettingsToggle />
      <PlatformBrandThemeCard />
    </div>
  );
}
