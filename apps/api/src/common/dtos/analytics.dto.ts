import { IsMongoId, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class AnalyticEventIngestDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AnalyticEventPayloadDto)
  events: AnalyticEventPayloadDto[];
}

export class AnalyticEventPayloadDto {
  @IsMongoId()
  projectId: string;

  @IsMongoId()
  guideId: string;

  @IsMongoId()
  sessionId: string;

  @IsMongoId()
  stepId?: string;

  eventType: string;
  triggerType?: string;
  url: string;
  userAgent: string;
  timestamp: Date;
}

export class AnalyticsMetricsDto {
  projectId: string;
  guideId?: string;
  date: Date;
  metrics: {
    totalImpressions: number;
    totalTriggerActivations: number;
    totalStepsShown: number;
    totalStepsCompleted: number;
    totalGuidesCompleted: number;
    uniqueSessions: number;
    avgCompletionRate: number;
  };
}
