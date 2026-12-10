import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { PaymentStatus } from '@trackit/types';
import {
  MAX_CUSTOMER_NAME_LENGTH,
  MAX_ITEM_DESCRIPTION_LENGTH,
  MAX_TICKET_PRICE,
  MIN_CUSTOMER_NAME_LENGTH,
  PHONE_NUMBER_PATTERN,
  PHONE_NUMBER_PATTERN_MESSAGE,
  TICKETS_DTO_SWAGGER,
} from '../ticket.constants';

export class CreateTicketDto {
  @ApiPropertyOptional({
    description: 'ID of the workflow defining the status lifecycle for this ticket',
    example: '60c72b2f9b1d8b2bad8e8910',
  })
  @IsOptional()
  @IsMongoId()
  workflowId?: string;

  @ApiProperty({
    description: TICKETS_DTO_SWAGGER.CODE_DESCRIPTION,
    example: TICKETS_DTO_SWAGGER.CODE_EXAMPLE,
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsNotEmpty()
  @IsString()
  @Length(1, 50)
  code: string;

  @ApiProperty({
    description: TICKETS_DTO_SWAGGER.CUSTOMER_NAME_DESCRIPTION,
    example: TICKETS_DTO_SWAGGER.CUSTOMER_NAME_EXAMPLE,
    minLength: MIN_CUSTOMER_NAME_LENGTH,
    maxLength: MAX_CUSTOMER_NAME_LENGTH,
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsNotEmpty()
  @IsString()
  @Length(MIN_CUSTOMER_NAME_LENGTH, MAX_CUSTOMER_NAME_LENGTH)
  customerName: string;

  @ApiProperty({
    description: TICKETS_DTO_SWAGGER.CUSTOMER_PHONE_DESCRIPTION,
    example: TICKETS_DTO_SWAGGER.CUSTOMER_PHONE_EXAMPLE,
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsNotEmpty()
  @IsString()
  @Matches(PHONE_NUMBER_PATTERN, { message: PHONE_NUMBER_PATTERN_MESSAGE })
  customerPhone: string;

  @ApiProperty({
    description: TICKETS_DTO_SWAGGER.ITEM_DESCRIPTION_DESCRIPTION,
    example: TICKETS_DTO_SWAGGER.ITEM_DESCRIPTION_EXAMPLE,
    maxLength: MAX_ITEM_DESCRIPTION_LENGTH,
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsNotEmpty()
  @IsString()
  @MaxLength(MAX_ITEM_DESCRIPTION_LENGTH)
  itemDescription: string;

  @ApiPropertyOptional({
    description: TICKETS_DTO_SWAGGER.PRICE_DESCRIPTION,
    example: TICKETS_DTO_SWAGGER.PRICE_EXAMPLE,
    minimum: 0,
    maximum: MAX_TICKET_PRICE,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(MAX_TICKET_PRICE)
  price?: number;

  @ApiPropertyOptional({
    description: TICKETS_DTO_SWAGGER.PAYMENT_STATUS_DESCRIPTION,
    enum: PaymentStatus,
    example: TICKETS_DTO_SWAGGER.PAYMENT_STATUS_EXAMPLE,
  })
  @IsOptional()
  @IsEnum(PaymentStatus)
  paymentStatus?: PaymentStatus;

  @ApiPropertyOptional({
    description: TICKETS_DTO_SWAGGER.PAID_AMOUNT_DESCRIPTION,
    example: TICKETS_DTO_SWAGGER.PAID_AMOUNT_EXAMPLE,
    minimum: 0,
    maximum: MAX_TICKET_PRICE,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(MAX_TICKET_PRICE)
  paidAmount?: number;
}
