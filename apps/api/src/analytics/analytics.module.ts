import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AnalyticsService } from './analytics.service';
import { AnalyticsController } from './analytics.controller';
import {
  AnalyticEventSchema,
  AnalyticsSummarySchema,
} from '../database/schemas';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'AnalyticEvent', schema: AnalyticEventSchema },
      { name: 'AnalyticsSummary', schema: AnalyticsSummarySchema },
    ]),
  ],
  controllers: [AnalyticsController],
  providers: [AnalyticsService],
  exports: [AnalyticsService],
})
export class AnalyticsModule {}
