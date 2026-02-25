import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true, collection: 'analytic_events' })
export class AnalyticEvent extends Document {
  @Prop({
    type: Date,
    default: () => new Date(),
    required: true,
  })
  timestamp: Date;

  @Prop({
    type: {
      projectId: Types.ObjectId,
      guideId: Types.ObjectId,
      sessionId: String,
      eventType: {
        type: String,
        enum: [
          'guide:impression',
          'trigger:activated',
          'step:shown',
          'step:completed',
          'guide:completed',
        ],
      },
    },
    required: true,
  })
  metadata: Record<string, any>;

  @Prop({
    type: {
      stepId: Types.ObjectId,
      triggerType: String,
      url: String,
      userAgent: String,
    },
    default: {},
  })
  details: Record<string, any>;
}

export const AnalyticEventSchema = SchemaFactory.createForClass(AnalyticEvent);

// Indexes for time-series analytics
AnalyticEventSchema.index({ 'metadata.projectId': 1, timestamp: 1 });
AnalyticEventSchema.index({ 'metadata.guideId': 1, timestamp: 1 });
AnalyticEventSchema.index({ 'metadata.eventType': 1, timestamp: 1 });
AnalyticEventSchema.index({ timestamp: 1 }, { expireAfterSeconds: 7776000 }); // 90 days TTL
