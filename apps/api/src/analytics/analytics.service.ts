import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { AnalyticEvent, AnalyticsSummary } from '../database/schemas';
import { AnalyticEventPayloadDto } from '../common/dtos';
import { RedisClient } from '../database/redis';
import { EventType } from '../common/types';

@Injectable()
export class AnalyticsService {
  private readonly logger = new Logger(AnalyticsService.name);
  private readonly QUEUE_KEY = 'analytics:queue';
  private readonly BATCH_SIZE = 100;

  constructor(
    @InjectModel('AnalyticEvent') private eventModel: Model<AnalyticEvent>,
    @InjectModel('AnalyticsSummary')
    private summaryModel: Model<AnalyticsSummary>,
    private redisClient: RedisClient,
  ) {
    this.startBatchProcessor();
  }

  async ingestEvents(events: AnalyticEventPayloadDto[]): Promise<void> {
    // Push events to Redis queue for async processing
    for (const event of events) {
      await this.redisClient.push(this.QUEUE_KEY, JSON.stringify(event));
    }
    this.logger.debug(`Queued ${events.length} analytics events`);
  }

  async getMetrics(
    projectId: string,
    guideId?: string,
    startDate?: Date,
    endDate?: Date,
  ) {
    const query: any = {
      'metadata.projectId': new Types.ObjectId(projectId),
    };

    if (guideId) {
      query['metadata.guideId'] = new Types.ObjectId(guideId);
    }

    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = startDate;
      if (endDate) query.timestamp.$lte = endDate;
    }

    const events = await this.eventModel.find(query).lean();

    // Aggregate metrics
    const metrics = {
      totalImpressions: events.filter(
        (e) => e.metadata.eventType === EventType.GUIDE_IMPRESSION,
      ).length,
      totalTriggerActivations: events.filter(
        (e) => e.metadata.eventType === EventType.TRIGGER_ACTIVATED,
      ).length,
      totalStepsShown: events.filter(
        (e) => e.metadata.eventType === EventType.STEP_SHOWN,
      ).length,
      totalStepsCompleted: events.filter(
        (e) => e.metadata.eventType === EventType.STEP_COMPLETED,
      ).length,
      totalGuidesCompleted: events.filter(
        (e) => e.metadata.eventType === EventType.GUIDE_COMPLETED,
      ).length,
      uniqueSessions: new Set(events.map((e) => e.metadata.sessionId)).size,
    };

    metrics['avgCompletionRate'] =
      metrics.totalImpressions > 0
        ? (metrics.totalGuidesCompleted / metrics.totalImpressions) * 100
        : 0;

    return metrics;
  }

  async getSummaries(
    projectId: string,
    guideId?: string,
    limit: number = 30,
  ): Promise<AnalyticsSummary[]> {
    const query: any = {
      projectId: new Types.ObjectId(projectId),
    };

    if (guideId) {
      query.guideId = new Types.ObjectId(guideId);
    }

    return this.summaryModel.find(query).sort({ date: -1 }).limit(limit).lean();
  }

  // Background worker - processes batched events
  private async processBatch(): Promise<void> {
    try {
      const events = await this.redisClient.range(
        this.QUEUE_KEY,
        0,
        this.BATCH_SIZE - 1,
      );

      if (events.length === 0) return;

      const parsedEvents = events.map((e) => JSON.parse(e));
      await this.eventModel.insertMany(parsedEvents);

      // Remove processed events from queue
      for (let i = 0; i < events.length; i++) {
        await this.redisClient.pop(this.QUEUE_KEY);
      }

      this.logger.debug(`Processed batch of ${events.length} analytics events`);
    } catch (error) {
      this.logger.error('Error processing analytics batch:', error);
    }
  }

  // Aggregation worker - creates daily summaries
  private async aggregateDailySummaries(): Promise<void> {
    try {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      yesterday.setHours(0, 0, 0, 0);

      const tomorrow = new Date(yesterday);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const events = await this.eventModel
        .find({
          timestamp: {
            $gte: yesterday,
            $lt: tomorrow,
          },
        })
        .lean();

      if (events.length === 0) return;

      // Group by projectId and guideId
      const grouped = new Map<string, AnalyticEvent[]>();
      events.forEach((e) => {
        const key = `${e.metadata.projectId}:${e.metadata.guideId || 'all'}`;
        if (!grouped.has(key)) grouped.set(key, []);
        grouped.get(key).push(e);
      });

      // Create summaries
      for (const [key, groupedEvents] of grouped) {
        const [projectId, guideId] = key.split(':');

        const metrics = this.calculateMetrics(groupedEvents);

        await this.summaryModel.findOneAndUpdate(
          {
            projectId: new Types.ObjectId(projectId),
            guideId: guideId !== 'all' ? new Types.ObjectId(guideId) : null,
            date: yesterday,
          },
          {
            metrics,
            updatedAt: new Date(),
          },
          { upsert: true },
        );
      }

      this.logger.debug('Daily summaries aggregated');
    } catch (error) {
      this.logger.error('Error aggregating summaries:', error);
    }
  }

  private calculateMetrics(events: AnalyticEvent[]) {
    return {
      totalImpressions: events.filter(
        (e) => e.metadata.eventType === EventType.GUIDE_IMPRESSION,
      ).length,
      totalTriggerActivations: events.filter(
        (e) => e.metadata.eventType === EventType.TRIGGER_ACTIVATED,
      ).length,
      totalStepsShown: events.filter(
        (e) => e.metadata.eventType === EventType.STEP_SHOWN,
      ).length,
      totalStepsCompleted: events.filter(
        (e) => e.metadata.eventType === EventType.STEP_COMPLETED,
      ).length,
      totalGuidesCompleted: events.filter(
        (e) => e.metadata.eventType === EventType.GUIDE_COMPLETED,
      ).length,
      uniqueSessions: new Set(events.map((e) => e.metadata.sessionId)).size,
    };
  }

  private startBatchProcessor(): void {
    // Process events every 30 seconds
    setInterval(() => {
      this.processBatch();
    }, 30000);

    // Aggregate daily summaries every 1 hour
    setInterval(() => {
      this.aggregateDailySummaries();
    }, 3600000);
  }
}
