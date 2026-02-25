import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export class Trigger {
  @Prop({
    type: String,
    enum: ['scroll-percentage', 'element-click', 'element-hover', 'time-delay'],
    required: true,
  })
  type: string;

  @Prop({
    type: String,
    required: true,
  })
  value: string; // e.g., "50", ".selector", "3000"
}

export class StepTarget {
  @Prop({
    type: String,
    required: true,
  })
  selector: string;

  @Prop({
    type: String,
    enum: ['highlight', 'click', 'navigate'],
    default: 'highlight',
  })
  action: string;

  @Prop({
    padding: { type: Number, default: 10 },
    shape: { type: String, enum: ['rect', 'circle'], default: 'rect' },
  })
  highlight: Record<string, any>;
}

export class StepAnimation {
  @Prop({
    type: String,
    default: 'slide-in-left',
  })
  in: string;

  @Prop({
    type: String,
    default: 'slide-out-right',
  })
  out: string;
}

export class GuideStep {
  @Prop({
    type: Types.ObjectId,
    auto: true,
  })
  _id: Types.ObjectId;

  @Prop({
    type: Number,
    required: true,
  })
  order: number;

  @Prop({
    type: String,
    required: true,
  })
  title: string;

  @Prop({
    type: String,
    required: true,
  })
  content: string; // Sanitized HTML

  @Prop({
    type: StepTarget,
    required: true,
  })
  target: StepTarget;

  @Prop({
    type: StepAnimation,
    default: () => ({ in: 'slide-in-left', out: 'slide-out-right' }),
  })
  animation: StepAnimation;
}

@Schema({ timestamps: true, collection: 'guides' })
export class Guide extends Document {
  @Prop({
    type: String,
    required: true,
  })
  name: string;

  @Prop({
    type: Types.ObjectId,
    ref: 'Project',
    required: true,
  })
  project: Types.ObjectId;

  @Prop({
    type: String,
    enum: ['lottie-character-1', 'lottie-character-2', 'lottie-character-3'],
    default: 'lottie-character-1',
  })
  character: string;

  @Prop({
    type: Boolean,
    default: false,
  })
  voiceEnabled: boolean;

  @Prop({
    type: {
      enabled: { type: Boolean, default: false },
      mode: {
        type: String,
        enum: ['summarize', 'full-text'],
        default: 'summarize',
      },
    },
    default: {},
  })
  ai: Record<string, any>;

  @Prop({
    type: [Trigger],
    default: [],
  })
  triggers: Trigger[];

  @Prop({
    type: [GuideStep],
    required: true,
    validate: {
      validator: (v: GuideStep[]) => v.length > 0,
      message: 'At least one step is required',
    },
  })
  steps: GuideStep[];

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

export const GuideSchema = SchemaFactory.createForClass(Guide);

// Remove the discriminator fields to avoid schema conflicts
GuideSchema.index({ project: 1 });
