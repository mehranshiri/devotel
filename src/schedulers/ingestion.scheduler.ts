import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { SchedulerRegistry } from '@nestjs/schedule';
import { ConfigService } from '@nestjs/config';
import { IngestionService } from '../services/ingestion.service';
import { CronJob } from 'cron';

@Injectable()
export class IngestionScheduler implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(IngestionScheduler.name);
  private isRunning = false;
  private readonly jobName = 'ingestion-cron';

  constructor(
    private readonly config: ConfigService,
    private readonly ingestion: IngestionService,
    private readonly schedulerRegistry: SchedulerRegistry,
  ) {}

  onModuleInit() {
    const expr = this.config.get<string>('DATA_FETCH_CRON');
    if (!expr) {
      this.logger.warn('DATA_FETCH_CRON not set; scheduler disabled');
      return;
    }
    this.schedule(expr);
  }

  onModuleDestroy() {
    this.removeIfExists();
  }

  // Call this if you ever need to change the cron at runtime
  reschedule(newExpression: string) {
    this.logger.log(`Rescheduling ingestion cron to: ${newExpression}`);
    this.schedule(newExpression);
  }

  private schedule(expression: string) {
    this.removeIfExists();

    const job = new CronJob(expression, async () => {
      if (this.isRunning) {
        this.logger.warn('Ingestion skipped: previous run still in progress');
        return;
      }
      this.isRunning = true;
      const started = Date.now();
      try {
        const result = await this.ingestion.ingest();
        const ms = Date.now() - started;
        this.logger.log(`Scheduled ingestion done in ${ms}ms: inserted=${result.inserted}, skipped=${result.skipped}`);
      } catch (e) {
        this.logger.error('Scheduled ingestion failed', e as any);
      } finally {
        this.isRunning = false;
      }
    });

    this.schedulerRegistry.addCronJob(this.jobName, job);
    job.start();
    this.logger.log(`Ingestion cron scheduled with expression: ${expression}`);
  }

  private removeIfExists() {
    try {
      const existing = this.schedulerRegistry.getCronJob(this.jobName);
      existing.stop();
      this.schedulerRegistry.deleteCronJob(this.jobName);
      this.logger.log('Previous ingestion cron removed');
    } catch {
      // job didn't exist; ignore
    }
  }
}
