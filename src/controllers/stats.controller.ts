import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { JobOfferRepository } from '../repositories/job-offer.repository';

@ApiTags('stats')
@Controller('api/stats')
export class StatsController {
  constructor(private readonly repo: JobOfferRepository) {}

  @Get()
  async getStats() {
    return this.repo.getStats();
  }
}
