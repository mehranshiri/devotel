import { IngestionService } from './ingestion.service';
import { Provider1Service } from '../providers/provider1.service';
import { Provider2Service } from '../providers/provider2.service';
import { TransformationService } from './transformation.service';
import { JobOfferRepository } from '../repositories/job-offer.repository';
import { JobOfferProvider } from '../entities/job-offer.entity';

const p1Mock: jest.Mocked<Provider1Service> = {
  fetchJobs: jest.fn(),
} as any;

const p2Mock: jest.Mocked<Provider2Service> = {
  fetchJobs: jest.fn(),
} as any;

const repoMock: jest.Mocked<JobOfferRepository> = {
  findDuplicates: jest.fn(),
  createMany: jest.fn(),
} as any;

describe('IngestionService', () => {
  const transformer = new TransformationService();
  const service = new IngestionService(p1Mock, p2Mock, transformer, repoMock);

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('ingests and dedupes new jobs', async () => {
    p1Mock.fetchJobs.mockResolvedValueOnce([
      { jobId: 'P1-1', title: 'A', details: { location: 'X' }, company: { name: 'C' }, postedDate: '2025-08-01' },
    ] as any);

    p2Mock.fetchJobs.mockResolvedValueOnce([
      { id: 'job-1', job: { position: 'B', location: {}, datePosted: '2025-08-01' } },
    ] as any);

    repoMock.findDuplicates.mockResolvedValueOnce([] as any);
    repoMock.createMany.mockResolvedValueOnce([] as any);

    const result = await service.ingest();

    expect(repoMock.createMany).toHaveBeenCalled();
    expect(result.inserted).toBe(2);
    expect(result.skipped).toBe(0);
  });

  it('skips duplicates based on provider+id', async () => {
    p1Mock.fetchJobs.mockResolvedValueOnce([
      { jobId: 'P1-1', title: 'A', details: { location: 'X' }, company: { name: 'C' }, postedDate: '2025-08-01' },
    ] as any);

    p2Mock.fetchJobs.mockResolvedValueOnce([] as any);

    repoMock.findDuplicates.mockResolvedValueOnce([
      { provider: JobOfferProvider.PROVIDER1, providerJobId: 'P1-1' } as any,
    ]);

    const result = await service.ingest();
    expect(repoMock.createMany).not.toHaveBeenCalled();
    expect(result.inserted).toBe(0);
    expect(result.skipped).toBe(1);
  });
});
