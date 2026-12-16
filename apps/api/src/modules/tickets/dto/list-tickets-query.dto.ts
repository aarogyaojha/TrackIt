import { ApiPropertyOptional } from '@nestjs/swagger';
import { StatusCategory } from '@trackit/types';
import {
  IsEnum,
  IsIn,
  IsMongoId,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';
import { TICKETS_DTO_SWAGGER } from '../ticket.constants';

export type TicketLifecycleFilter = 'active' | 'completed' | 'cancelled';

export class ListTicketsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    description: TICKETS_DTO_SWAGGER.STATUS_QUERY_DESCRIPTION,
  })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  status?: string;

  @ApiPropertyOptional({
    description: TICKETS_DTO_SWAGGER.LIFECYCLE_QUERY_DESCRIPTION,
    enum: ['active', 'completed', 'cancelled'],
  })
  @IsOptional()
  @IsIn(['active', 'completed', 'cancelled'])
  lifecycle?: TicketLifecycleFilter;

  @ApiPropertyOptional({
    description: TICKETS_DTO_SWAGGER.STATUS_CATEGORY_QUERY_DESCRIPTION,
    enum: StatusCategory,
  })
  @IsOptional()
  @IsEnum(StatusCategory)
  statusCategory?: StatusCategory;

  @ApiPropertyOptional({
    description: 'Filter tickets by associated workflow ID',
  })
  @IsOptional()
  @IsMongoId()
  workflowId?: string;

  @ApiPropertyOptional({
    description: TICKETS_DTO_SWAGGER.SEARCH_QUERY_DESCRIPTION,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;
}

