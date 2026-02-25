import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true, collection: 'users' })
export class User extends Document {
  @Prop({
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  })
  email: string;

  @Prop({
    type: String,
    required: true,
  })
  password: string; // Bcrypt hashed

  @Prop({
    type: String,
    required: false,
  })
  name: string;

  @Prop({
    type: String,
    enum: ['owner', 'admin', 'member'],
    default: 'owner',
  })
  role: string;

  @Prop({
    type: [Types.ObjectId],
    ref: 'Project',
    default: [],
  })
  projects: Types.ObjectId[];

  @Prop({
    type: String,
    required: false,
  })
  refreshToken: string;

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

export const UserSchema = SchemaFactory.createForClass(User);

// Indexes for performance
UserSchema.index({ email: 1 });
UserSchema.index({ refreshToken: 1 });
