import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsNumber,
  IsOptional,
  Max,
  Min,
} from 'class-validator';
import { PaymentStatus } from '@trackit/types';
import { MAX_TICKET_PRICE, TICKETS_DTO_SWAGGER } from '../ticket.constants';

export class UpdateTicketPaymentDto {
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
