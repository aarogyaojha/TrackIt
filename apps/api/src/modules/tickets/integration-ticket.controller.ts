import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiSecurity, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { ApiStandardErrors } from '../../common/decorators/api-standard-errors.decorator';
import { ErrorCode } from '../../constants';
import { Public } from '../auth/decorators/public.decorator';
import { LookupPublicQueryDto } from './dto/lookup-public-query.dto';
import { OrgApiKeyGuard } from './org-api-key.guard';
import { toPublicTicketResponse } from './ticket.response';
import { TicketsService } from './ticket.service';

@ApiTags('Integrations')
@ApiSecurity('x-api-key')
@Public()
@UseGuards(OrgApiKeyGuard)
@SkipThrottle({ public: true })
@Controller('integrations/v1/orgs/:orgSlug')
export class IntegrationTicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Get('lookup')
  @ApiOperation({
    summary: 'Integration: lookup tickets by code or phone for an org',
  })
  @ApiOkResponse({ description: 'Matching public ticket summaries' })
  @ApiStandardErrors(
    ErrorCode.UNAUTHORIZED,
    ErrorCode.VALIDATION_ERROR,
    ErrorCode.NOT_FOUND,
  )
  async lookup(
    @Param('orgSlug') orgSlug: string,
    @Query() queryDto: LookupPublicQueryDto,
  ) {
    const { tickets } = await this.ticketsService.lookupPublic(
      orgSlug,
      queryDto.query,
    );
    return tickets.map((t) =>
      toPublicTicketResponse(
        t.ticket,
        t.orgName,
        t.workflow,
        t.brandColor,
        t.accentColor,
      ),
    );
  }

  @Get('tickets/:code')
  @ApiOperation({
    summary: 'Integration: get single ticket status by code for an org',
  })
  @ApiOkResponse({ description: 'Public ticket status details' })
  @ApiStandardErrors(ErrorCode.UNAUTHORIZED, ErrorCode.NOT_FOUND)
  async getTicket(
    @Param('orgSlug') orgSlug: string,
    @Param('code') code: string,
  ) {
    const { ticket, orgName, workflow, brandColor, accentColor } =
      await this.ticketsService.getPublicByOrgSlugAndCode(orgSlug, code);

    return toPublicTicketResponse(
      ticket,
      orgName,
      workflow,
      brandColor,
      accentColor,
    );
  }
}
