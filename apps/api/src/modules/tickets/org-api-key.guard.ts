import {
  CanActivate,
  ExecutionContext,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import type { Request } from 'express';
import { AppException } from '../../common/exceptions/app.exception';
import { ErrorCode, ErrorMessages } from '../../constants';
import { OrganizationsService } from '../organizations/organization.service';

@Injectable()
export class OrgApiKeyGuard implements CanActivate {
  constructor(private readonly organizationsService: OrganizationsService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const orgSlug = request.params?.orgSlug;
    const headerKey = request.headers['x-api-key'];
    const authHeader = request.headers.authorization;

    let rawKey = Array.isArray(headerKey) ? headerKey[0] : headerKey;
    if (!rawKey && typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
      rawKey = authHeader.slice(7).trim();
    }

    if (!orgSlug || typeof orgSlug !== 'string' || !rawKey) {
      throw new AppException(
        HttpStatus.UNAUTHORIZED,
        ErrorCode.UNAUTHORIZED,
        ErrorMessages[ErrorCode.UNAUTHORIZED],
      );
    }

    const org = await this.organizationsService.verifyApiKey(orgSlug, rawKey);
    if (!org) {
      throw new AppException(
        HttpStatus.UNAUTHORIZED,
        ErrorCode.UNAUTHORIZED,
        ErrorMessages[ErrorCode.UNAUTHORIZED],
      );
    }

    return true;
  }
}
