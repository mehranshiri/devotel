import { Injectable, Logger } from '@nestjs/common';
import { Provider1Service } from '../providers/provider1.service';
import { Provider2Service } from '../providers/provider2.service';
import { TransformationService } from './transformation.service';
import { JobOffer } from '../entities/job-offer.entity';
import { JobOfferRepository } from '../repositories/job-offer.repository';

@Injectable()
export class IngestionService {
  private readonly logger = new Logger(IngestionService.name);

  constructor(
    private readonly p1: Provider1Service,
    private readonly p2: Provider2Service,
    private readonly transformer: TransformationService,
    private readonly repo: JobOfferRepository,
  ) {}

  async ingest(): Promise<{ inserted: number; skipped: number }> {
    const [p1Jobs, p2Jobs] = await Promise.all([
      this.p1.fetchJobs(),
      this.p2.fetchJobs(),
    ]);

    const unified: Partial<JobOffer>[] = [];

    for (const job of p1Jobs) {
      unified.push(this.transformer.fromProvider1(job));
    }

    for (const { id, job } of p2Jobs) {
      unified.push(this.transformer.fromProvider2(id, job));
    }

    // Dedupe by checking existing provider+providerJobId
    const existing = await this.repo.findDuplicates(unified);
    const existingKey = new Set(existing.map((e) => `${e.provider}:${e.providerJobId}`));

    const toInsert = unified.filter((u) => !existingKey.has(`${u.provider}:${u.providerJobId}`));
    let inserted = 0;

    if (toInsert.length > 0) {
      await this.repo.createMany(toInsert);
      inserted = toInsert.length;
    }

    const skipped = unified.length - inserted;

    this.logger.log(`Ingestion completed. Inserted: ${inserted}, Skipped: ${skipped}`);

    return { inserted, skipped };
  }
}
