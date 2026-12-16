import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional, Matches } from 'class-validator';
import { HEX_COLOR_REGEX } from '@trackit/types';
import { PLATFORM_SETTINGS_DTO_SWAGGER } from '../platform-settings.constants';

export class UpdatePlatformSettingsDto {
  @ApiPropertyOptional({
    description: PLATFORM_SETTINGS_DTO_SWAGGER.REQUIRE_ORG_APPROVAL_DESCRIPTION,
    example: PLATFORM_SETTINGS_DTO_SWAGGER.REQUIRE_ORG_APPROVAL_EXAMPLE,
  })
  @IsOptional()
  @IsBoolean()
  requireOrgApproval?: boolean;

  @ApiPropertyOptional({
    description: PLATFORM_SETTINGS_DTO_SWAGGER.DEFAULT_BRAND_COLOR_DESCRIPTION,
    example: PLATFORM_SETTINGS_DTO_SWAGGER.DEFAULT_BRAND_COLOR_EXAMPLE,
  })
  @IsOptional()
  @Matches(HEX_COLOR_REGEX, {
    message: PLATFORM_SETTINGS_DTO_SWAGGER.INVALID_COLOR_MESSAGE,
  })
  defaultBrandColor?: string;

  @ApiPropertyOptional({
    description: PLATFORM_SETTINGS_DTO_SWAGGER.DEFAULT_ACCENT_COLOR_DESCRIPTION,
    example: PLATFORM_SETTINGS_DTO_SWAGGER.DEFAULT_ACCENT_COLOR_EXAMPLE,
  })
  @IsOptional()
  @Matches(HEX_COLOR_REGEX, {
    message: PLATFORM_SETTINGS_DTO_SWAGGER.INVALID_ACCENT_COLOR_MESSAGE,
  })
  defaultAccentColor?: string;
}
