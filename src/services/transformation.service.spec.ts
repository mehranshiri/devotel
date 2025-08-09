import { TransformationService } from './transformation.service';
import { JobOfferProvider } from '../entities/job-offer.entity';

describe('TransformationService', () => {
  const service = new TransformationService();

  it('maps provider1 raw job to unified fields', () => {
    const raw = {
      jobId: 'P1-123',
      title: 'Frontend Developer',
      details: { location: 'New York, NY', type: 'Full-Time', salaryRange: '$60k - $100k' },
      company: { name: 'TechCorp', industry: 'Software' },
      skills: ['HTML', 'CSS'],
      postedDate: '2025-08-01T12:00:00.000Z',
    } as any;

    const job = service.fromProvider1(raw);

    expect(job.title).toBe('Frontend Developer');
    expect(job.location).toBe('New York, NY');
    expect(job.jobType).toBe('Full-Time');
    expect(job.salaryRange).toBe('$60k - $100k');
    expect(job.companyName).toBe('TechCorp');
    expect(job.industry).toBe('Software');
    expect(job.skills).toEqual(['HTML', 'CSS']);
    expect(job.provider).toBe(JobOfferProvider.PROVIDER1);
    expect(job.providerJobId).toBe('P1-123');
    expect(job.postedDate).toBeInstanceOf(Date);
  });

  it('maps provider2 raw job to unified fields', () => {
    const raw = {
      position: 'Software Engineer',
      location: { city: 'San Francisco', state: 'CA', remote: true },
      compensation: { min: 70000, max: 120000, currency: 'USD' },
      employer: { companyName: 'Acme', website: 'https://acme.com' },
      requirements: { experience: 3, technologies: ['AWS', 'Node.js'] },
      datePosted: '2025-07-30',
    } as any;

    const job = service.fromProvider2('job-42', raw);

    expect(job.title).toBe('Software Engineer');
    expect(job.city).toBe('San Francisco');
    expect(job.state).toBe('CA');
    expect(job.remote).toBe(true);
    expect(job.salaryMin).toBe(70000);
    expect(job.salaryMax).toBe(120000);
    expect(job.currency).toBe('USD');
    expect(job.website).toBe('https://acme.com');
    expect(job.experienceRequired).toBe(3);
    expect(job.technologies).toEqual(['AWS', 'Node.js']);
    expect(job.provider).toBe(JobOfferProvider.PROVIDER2);
    expect(job.providerJobId).toBe('job-42');
    expect(job.postedDate).toBeInstanceOf(Date);
  });
});
