import { OrgStatus } from '@trackit/types';
import { OrganizationDocument } from './organization.schema';

export interface OrganizationResponse {
  id: string;
  name: string;
  slug: string;
  status: OrgStatus;
  brandColor: string | null;
  accentColor: string | null;
  apiKeyPrefix: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export function toOrganizationResponse(
  org: OrganizationDocument,
): OrganizationResponse {
  return {
    id: org._id.toString(),
    name: org.name,
    slug: org.slug,
    status: org.status,
    brandColor: org.brandColor ?? null,
    accentColor: org.accentColor ?? null,
    apiKeyPrefix: org.apiKeyPrefix ?? null,
    createdAt: org.createdAt,
    updatedAt: org.updatedAt,
  };
}
