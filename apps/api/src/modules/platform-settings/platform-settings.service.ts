import { Injectable } from '@nestjs/common';
import { DEFAULT_ACCENT_COLOR, DEFAULT_BRAND_COLOR } from '@trackit/types';
import { UpdatePlatformSettingsDto } from './dto/update-platform-settings.dto';
import { PlatformSettingsRepository } from './platform-settings.repository';
import { PlatformSettingsDocument } from './platform-settings.schema';

@Injectable()
export class PlatformSettingsService {
  constructor(
    private readonly platformSettingsRepository: PlatformSettingsRepository,
  ) {}

  async getSettings(): Promise<PlatformSettingsDocument> {
    const existing = await this.platformSettingsRepository.findOne({});
    if (existing) {
      return existing;
    }

    return this.platformSettingsRepository.create({
      requireOrgApproval: true,
      defaultBrandColor: DEFAULT_BRAND_COLOR,
      defaultAccentColor: DEFAULT_ACCENT_COLOR,
    });
  }

  async updateSettings(
    dto: UpdatePlatformSettingsDto,
  ): Promise<PlatformSettingsDocument> {
    const current = await this.getSettings();
    const updates: Partial<PlatformSettingsDocument> = {};
    if (dto.requireOrgApproval !== undefined) {
      updates.requireOrgApproval = dto.requireOrgApproval;
    }
    if (dto.defaultBrandColor !== undefined) {
      updates.defaultBrandColor = dto.defaultBrandColor.toUpperCase();
    }
    if (dto.defaultAccentColor !== undefined) {
      updates.defaultAccentColor = dto.defaultAccentColor.toUpperCase();
    }
    if (Object.keys(updates).length === 0) {
      return current;
    }
    const updated = await this.platformSettingsRepository.updateById(
      current._id.toString(),
      { $set: updates },
    );
    return updated || current;
  }
}
