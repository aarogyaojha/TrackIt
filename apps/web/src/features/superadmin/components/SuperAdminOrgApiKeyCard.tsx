'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { OrgApiKeyCard } from '@/components/OrgApiKeyCard';
import {
  ORG_API_KEY_TOAST,
  SHARED_API_KEY_COPY,
} from '@/features/organization/organization.constants';
import {
  SuperAdminOrganization,
  useGenerateOrgApiKey,
  useRevokeOrgApiKey,
} from '../api';

export interface SuperAdminOrgApiKeyCardProps {
  org: SuperAdminOrganization;
}

export function SuperAdminOrgApiKeyCard({ org }: SuperAdminOrgApiKeyCardProps) {
  const generateKey = useGenerateOrgApiKey(org.id);
  const revokeKey = useRevokeOrgApiKey(org.id);

  const handleGenerate = async () => {
    try {
      const result = await generateKey.mutateAsync();
      toast.success(ORG_API_KEY_TOAST.GENERATE_SUCCESS);
      return result;
    } catch {
      toast.error(ORG_API_KEY_TOAST.GENERATE_ERROR);
      return undefined;
    }
  };

  const handleRevoke = async () => {
    try {
      await revokeKey.mutateAsync();
      toast.success(ORG_API_KEY_TOAST.REVOKE_SUCCESS);
    } catch {
      toast.error(ORG_API_KEY_TOAST.REVOKE_ERROR);
    }
  };

  return (
    <OrgApiKeyCard
      orgSlug={org.slug}
      apiKeyPrefix={org.apiKeyPrefix ?? null}
      isGenerating={generateKey.isPending}
      isRevoking={revokeKey.isPending}
      copy={SHARED_API_KEY_COPY}
      onGenerate={handleGenerate}
      onRevoke={handleRevoke}
    />
  );
}
