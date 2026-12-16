import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, Matches, ValidateIf } from 'class-validator';
import { HEX_COLOR_REGEX } from '@trackit/types';
import { UPDATE_ORG_THEME_DTO_SWAGGER } from '../organization.constants';

export class UpdateOrganizationThemeDto {
  @ApiPropertyOptional({
    description: UPDATE_ORG_THEME_DTO_SWAGGER.BRAND_COLOR_DESCRIPTION,
    example: UPDATE_ORG_THEME_DTO_SWAGGER.BRAND_COLOR_EXAMPLE,
    nullable: true,
    type: String,
  })
  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @Matches(HEX_COLOR_REGEX, {
    message: UPDATE_ORG_THEME_DTO_SWAGGER.INVALID_COLOR_MESSAGE,
  })
  brandColor?: string | null;

  @ApiPropertyOptional({
    description: UPDATE_ORG_THEME_DTO_SWAGGER.ACCENT_COLOR_DESCRIPTION,
    example: UPDATE_ORG_THEME_DTO_SWAGGER.ACCENT_COLOR_EXAMPLE,
    nullable: true,
    type: String,
  })
  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @Matches(HEX_COLOR_REGEX, {
    message: UPDATE_ORG_THEME_DTO_SWAGGER.INVALID_ACCENT_COLOR_MESSAGE,
  })
  accentColor?: string | null;
}
