import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
  Query,
  HttpCode,
  Req,
} from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { AnalyticEventIngestDto } from '../common/dtos';
import { JwtGuard } from '../common/guards';

@Controller('v1/analytics')
export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  @Post('ingest')
  @HttpCode(202) // Accepted - async processing
  async ingestEvents(@Body() ingestDto: AnalyticEventIngestDto) {
    await this.analyticsService.ingestEvents(ingestDto.events);
    return { message: 'Events queued for processing' };
  }

  @Get('metrics/:projectId')
  @UseGuards(JwtGuard)
  async getMetrics(
    @Param('projectId') projectId: string,
    @Query('guideId') guideId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.analyticsService.getMetrics(
      projectId,
      guideId,
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  @Get('summaries/:projectId')
  @UseGuards(JwtGuard)
  async getSummaries(
    @Param('projectId') projectId: string,
    @Query('guideId') guideId?: string,
    @Query('limit') limit: number = 30,
  ) {
    return this.analyticsService.getSummaries(projectId, guideId, limit);
  }
}
