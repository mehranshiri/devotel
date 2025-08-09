import { Provider2Service } from './provider2.service';
import axios from 'axios';
import { ConfigService } from '@nestjs/config';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('Provider2Service', () => {
  it('fetches jobs and returns entries with ids', async () => {
    const cfg = { get: jest.fn().mockReturnValue('http://example.com') } as any as ConfigService;
    const response = { data: { status: 'success', data: { jobsList: { 'job-1': { position: 'A', datePosted: '2025-08-01', location: {} } } } } } as any;

    mockedAxios.create.mockReturnValue(mockedAxios as any);
    mockedAxios.get = jest.fn().mockResolvedValue(response);

    const svc = new Provider2Service(cfg);
    const jobs = await svc.fetchJobs();
    expect(Array.isArray(jobs)).toBe(true);
    expect(jobs[0].id).toBe('job-1');
  });
});
