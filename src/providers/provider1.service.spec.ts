import { Provider1Service } from './provider1.service';
import axios from 'axios';
import { ConfigService } from '@nestjs/config';

jest.mock('axios');

const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('Provider1Service', () => {
  it('fetches jobs and returns array', async () => {
    const cfg = { get: jest.fn().mockReturnValue('http://example.com') } as any as ConfigService;
    const response = { data: { jobs: [{ jobId: 'P1-1', title: 'T', details: {}, company: { name: 'C' }, postedDate: '2025-08-01' }] } } as any;

    mockedAxios.create.mockReturnValue(mockedAxios as any);
    mockedAxios.get = jest.fn().mockResolvedValue(response);

    const svc = new Provider1Service(cfg);
    const jobs = await svc.fetchJobs();
    expect(Array.isArray(jobs)).toBe(true);
    expect(jobs.length).toBe(1);
  });
});
