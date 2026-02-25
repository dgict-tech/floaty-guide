import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import * as Joi from 'joi';
import { databaseConfig, jwtConfig, appConfig } from './config';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProjectsModule } from './projects/projects.module';
import { GuidesModule } from './guides/guides.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { SdkModule } from './sdk/sdk.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        NODE_ENV: Joi.string()
          .valid('development', 'production', 'test')
          .default('development'),
        PORT: Joi.number().default(3000),
        MONGODB_URI: Joi.string().required(),
        REDIS_HOST: Joi.string().required(),
        REDIS_PORT: Joi.number().required(),
        JWT_SECRET: Joi.string().required(),
        JWT_REFRESH_SECRET: Joi.string().required(),
      }),
      load: [databaseConfig, jwtConfig, appConfig],
    }),
    DatabaseModule,
    AuthModule,
    UsersModule,
    ProjectsModule,
    GuidesModule,
    AnalyticsModule,
    SdkModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
