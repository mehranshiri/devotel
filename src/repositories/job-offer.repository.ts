import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { JobOffer, JobOfferProvider } from '../entities/job-offer.entity';
import { JobOfferFilterDto } from '../dto/job-offer.dto';

@Injectable()
export class JobOfferRepository {
  constructor(
    @InjectRepository(JobOffer)
    private readonly jobOfferRepository: Repository<JobOffer>,
  ) {}

  async findWithFilters(filters: JobOfferFilterDto): Promise<{ data: JobOffer[]; total: number }> {
    const queryBuilder = this.jobOfferRepository.createQueryBuilder('job');

    // Apply filters
    if (filters.title) {
      queryBuilder.andWhere('LOWER(job.title) LIKE LOWER(:title)', {
        title: `%${filters.title}%`,
      });
    }

    if (filters.companyName) {
      queryBuilder.andWhere('LOWER(job.companyName) LIKE LOWER(:companyName)', {
        companyName: `%${filters.companyName}%`,
      });
    }

    if (filters.location) {
      queryBuilder.andWhere('LOWER(job.location) LIKE LOWER(:location)', {
        location: `%${filters.location}%`,
      });
    }

    if (filters.city) {
      queryBuilder.andWhere('LOWER(job.city) LIKE LOWER(:city)', {
        city: `%${filters.city}%`,
      });
    }

    if (filters.state) {
      queryBuilder.andWhere('LOWER(job.state) LIKE LOWER(:state)', {
        state: `%${filters.state}%`,
      });
    }

    if (filters.remote !== undefined) {
      queryBuilder.andWhere('job.remote = :remote', { remote: filters.remote });
    }

    if (filters.jobType) {
      queryBuilder.andWhere('job.jobType = :jobType', { jobType: filters.jobType });
    }

    if (filters.salaryMin) {
      queryBuilder.andWhere('job.salaryMax >= :salaryMin', { salaryMin: filters.salaryMin });
    }

    if (filters.salaryMax) {
      queryBuilder.andWhere('job.salaryMin <= :salaryMax', { salaryMax: filters.salaryMax });
    }

    if (filters.provider) {
      queryBuilder.andWhere('job.provider = :provider', { provider: filters.provider });
    }

    if (filters.skills) {
      queryBuilder.andWhere('job.skills @> ARRAY[:skills]', { skills: filters.skills });
    }

    if (filters.technologies) {
      queryBuilder.andWhere('job.technologies @> ARRAY[:technologies]', { technologies: filters.technologies });
    }

    // Get total count
    const total = await queryBuilder.getCount();

    // Apply pagination
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const offset = (page - 1) * limit;

    queryBuilder
      .orderBy('job.postedDate', 'DESC')
      .skip(offset)
      .take(limit);

    const data = await queryBuilder.getMany();

    return { data, total };
  }

  async findByProviderAndJobId(provider: JobOfferProvider, providerJobId: string): Promise<JobOffer | null> {
    return this.jobOfferRepository.findOne({
      where: { provider, providerJobId },
    });
  }

  async create(jobOffer: Partial<JobOffer>): Promise<JobOffer> {
    const newJobOffer = this.jobOfferRepository.create(jobOffer);
    return this.jobOfferRepository.save(newJobOffer);
  }

  async createMany(jobOffers: Partial<JobOffer>[]): Promise<JobOffer[]> {
    const newJobOffers = this.jobOfferRepository.create(jobOffers);
    return this.jobOfferRepository.save(newJobOffers);
  }

  async update(id: string, jobOffer: Partial<JobOffer>): Promise<JobOffer | null> {
    await this.jobOfferRepository.update(id, jobOffer);
    return this.jobOfferRepository.findOne({ where: { id } });
  }

  async delete(id: string): Promise<void> {
    await this.jobOfferRepository.delete(id);
  }

  async findDuplicates(jobOffers: Partial<JobOffer>[]): Promise<JobOffer[]> {
    const providerJobIds = jobOffers.map(job => ({
      provider: job.provider,
      providerJobId: job.providerJobId,
    }));

    return this.jobOfferRepository.find({
      where: providerJobIds,
    });
  }

  async getStats(): Promise<{
    total: number;
    byProvider: Record<JobOfferProvider, number>;
    byJobType: Record<string, number>;
  }> {
    const total = await this.jobOfferRepository.count();

    const byProvider = await this.jobOfferRepository
      .createQueryBuilder('job')
      .select('job.provider', 'provider')
      .addSelect('COUNT(*)', 'count')
      .groupBy('job.provider')
      .getRawMany();

    const byJobType = await this.jobOfferRepository
      .createQueryBuilder('job')
      .select('job.jobType', 'jobType')
      .addSelect('COUNT(*)', 'count')
      .where('job.jobType IS NOT NULL')
      .groupBy('job.jobType')
      .getRawMany();

    return {
      total,
      byProvider: byProvider.reduce((acc, item) => {
        acc[item.provider] = parseInt(item.count);
        return acc;
      }, {} as Record<JobOfferProvider, number>),
      byJobType: byJobType.reduce((acc, item) => {
        acc[item.jobType] = parseInt(item.count);
        return acc;
      }, {} as Record<string, number>),
    };
  }
}
