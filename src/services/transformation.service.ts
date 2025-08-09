import { Injectable } from '@nestjs/common';
import { JobOffer, JobOfferProvider, JobType } from '../entities/job-offer.entity';
import { Provider1JobRaw } from '../providers/provider1.service';
import { Provider2JobRaw } from '../providers/provider2.service';

@Injectable()
export class TransformationService {
  fromProvider1(raw: Provider1JobRaw): Partial<JobOffer> {
    const jobType = raw.details?.type as JobType | undefined;
    return {
      title: raw.title,
      companyName: raw.company?.name ?? '',
      location: raw.details?.location ?? '',
      jobType: jobType,
      salaryRange: raw.details?.salaryRange,
      industry: raw.company?.industry,
      skills: raw.skills ?? [],
      provider: JobOfferProvider.PROVIDER1,
      providerJobId: raw.jobId,
      postedDate: new Date(raw.postedDate),
      // Structured fields left empty if not available
      city: undefined,
      state: undefined,
      remote: false,
      salaryMin: undefined,
      salaryMax: undefined,
      currency: 'USD',
      website: undefined,
      experienceRequired: undefined,
      technologies: [],
    };
  }

  fromProvider2(id: string, raw: Provider2JobRaw): Partial<JobOffer> {
    return {
      title: raw.position,
      companyName: raw.employer?.companyName ?? '',
      location: [raw.location?.city, raw.location?.state].filter(Boolean).join(', '),
      city: raw.location?.city,
      state: raw.location?.state,
      remote: Boolean(raw.location?.remote),
      salaryMin: raw.compensation?.min,
      salaryMax: raw.compensation?.max,
      currency: raw.compensation?.currency ?? 'USD',
      website: raw.employer?.website,
      experienceRequired: raw.requirements?.experience,
      technologies: raw.requirements?.technologies ?? [],
      provider: JobOfferProvider.PROVIDER2,
      providerJobId: id,
      postedDate: new Date(raw.datePosted),
      // Unavailable in provider2
      salaryRange: undefined,
      industry: undefined,
      jobType: undefined,
      skills: [],
    };
  }
}
