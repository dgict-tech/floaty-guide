import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true, collection: 'analytics_summaries' })
export class AnalyticsSummary extends Document {
  @Prop({
    type: Types.ObjectId,
    ref: 'Project',
    required: true,
  })
  projectId: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: 'Guide',
    required: false,
  })
  guideId: Types.ObjectId;

  @Prop({
    type: Date,
    required: true,
  })
  date: Date;

  @Prop({
    type: {
      totalImpressions: { type: Number, default: 0 },
      totalTriggerActivations: { type: Number, default: 0 },
      totalStepsShown: { type: Number, default: 0 },
      totalStepsCompleted: { type: Number, default: 0 },
      totalGuidesCompleted: { type: Number, default: 0 },
      uniqueSessions: { type: Number, default: 0 },
      avgCompletionRate: { type: Number, default: 0 },
    },
    default: {},
  })
  metrics: Record<string, any>;

  @Prop({
    type: {
      clickThroughRate: { type: Number, default: 0 },
      stepsPerSession: { type: Number, default: 0 },
    },
    default: {},
  })
  conversionMetrics: Record<string, any>;

  @Prop({
    type: Date,
    default: () => new Date(),
  })
  createdAt: Date;

  @Prop({
    type: Date,
    default: () => new Date(),
  })
  updatedAt: Date;
}

export const AnalyticsSummarySchema =
  SchemaFactory.createForClass(AnalyticsSummary);

// Indexes for analytics queries
AnalyticsSummarySchema.index({ projectId: 1, date: -1 });
AnalyticsSummarySchema.index({ guideId: 1, date: -1 });
