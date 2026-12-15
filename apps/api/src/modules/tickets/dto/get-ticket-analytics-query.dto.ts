import { ApiPropertyOptional } from '@nestjs/swagger';
import type { AnalyticsBucket } from '@trackit/types';
import { IsIn, IsOptional, IsString, Matches } from 'class-validator';
import {
  ANALYTICS_DEFAULT_TIMEZONE,
  ANALYTICS_VALIDATION_MESSAGES,
  TICKETS_DTO_SWAGGER,
} from '../ticket.constants';

const DATE_YYYY_MM_DD_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export class GetTicketAnalyticsQueryDto {
  @ApiPropertyOptional({
    description: TICKETS_DTO_SWAGGER.ANALYTICS_FROM_DESCRIPTION,
    example: TICKETS_DTO_SWAGGER.ANALYTICS_FROM_EXAMPLE,
  })
  @IsOptional()
  @IsString()
  @Matches(DATE_YYYY_MM_DD_PATTERN, {
    message: ANALYTICS_VALIDATION_MESSAGES.INVALID_DATE_FORMAT,
  })
  from?: string;

  @ApiPropertyOptional({
    description: TICKETS_DTO_SWAGGER.ANALYTICS_TO_DESCRIPTION,
    example: TICKETS_DTO_SWAGGER.ANALYTICS_TO_EXAMPLE,
  })
  @IsOptional()
  @IsString()
  @Matches(DATE_YYYY_MM_DD_PATTERN, {
    message: ANALYTICS_VALIDATION_MESSAGES.INVALID_DATE_FORMAT,
  })
  to?: string;

  @ApiPropertyOptional({
    description: TICKETS_DTO_SWAGGER.ANALYTICS_BUCKET_DESCRIPTION,
    example: TICKETS_DTO_SWAGGER.ANALYTICS_BUCKET_EXAMPLE,
    enum: ['day', 'week'],
  })
  @IsOptional()
  @IsIn(['day', 'week'], {
    message: ANALYTICS_VALIDATION_MESSAGES.INVALID_BUCKET,
  })
  bucket?: AnalyticsBucket;

  @ApiPropertyOptional({
    description: TICKETS_DTO_SWAGGER.ANALYTICS_TIMEZONE_DESCRIPTION,
    example: TICKETS_DTO_SWAGGER.ANALYTICS_TIMEZONE_EXAMPLE,
    default: ANALYTICS_DEFAULT_TIMEZONE,
  })
  @IsOptional()
  @IsString()
  timezone?: string;
}
