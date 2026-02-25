import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SdkService } from './sdk.service';
import { SdkController } from './sdk.controller';
import { GuideSchema, ApiKeySchema } from '../database/schemas';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'Guide', schema: GuideSchema },
      { name: 'ApiKey', schema: ApiKeySchema },
    ]),
  ],
  controllers: [SdkController],
  providers: [SdkService],
  exports: [SdkService],
})
export class SdkModule {}
