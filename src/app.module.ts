import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { JobOffer } from './entities/job-offer.entity';
import { JobOfferRepository } from './repositories/job-offer.repository';
import { getDatabaseConfig } from './config/database.config';
import { Provider1Service } from './providers/provider1.service';
import { Provider2Service } from './providers/provider2.service';
import { TransformationService } from './services/transformation.service';
import { IngestionService } from './services/ingestion.service';
import { IngestionController } from './controllers/ingestion.controller';
import { JobOffersController } from './controllers/job-offers.controller';
import { IngestionScheduler } from './schedulers/ingestion.scheduler';
import { StatsController } from './controllers/stats.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => getDatabaseConfig(configService),
      inject: [ConfigService],
    }),
    TypeOrmModule.forFeature([JobOffer]),
    ScheduleModule.forRoot(),
  ],
  controllers: [AppController, IngestionController, JobOffersController, StatsController],
  providers: [
    AppService,
    JobOfferRepository,
    Provider1Service,
    Provider2Service,
    TransformationService,
    IngestionService,
    IngestionScheduler,
  ],
})
export class AppModule {}
