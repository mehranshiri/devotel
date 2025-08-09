import { Controller, Get, Query } from '@nestjs/common';
import { ApiQuery, ApiTags } from '@nestjs/swagger';
import { JobOfferRepository } from '../repositories/job-offer.repository';
import { JobOfferFilterDto, PaginatedJobOffersResponseDto } from '../dto/job-offer.dto';

@ApiTags('job-offers')
@Controller('api/job-offers')
export class JobOffersController {
  constructor(private readonly repo: JobOfferRepository) {}

  @Get()
  async findAll(@Query() filters: JobOfferFilterDto): Promise<PaginatedJobOffersResponseDto> {
    const { data, total } = await this.repo.findWithFilters(filters);

    const page = filters.page ?? 1;
    const limit = filters.limit ?? 10;
    const totalPages = Math.ceil(total / limit);

    return { data: data as any, total, page, limit, totalPages };
  }
}
