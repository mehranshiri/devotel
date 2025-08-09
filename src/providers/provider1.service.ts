import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';
import { ConfigService } from '@nestjs/config';

export interface Provider1JobRaw {
  jobId: string;
  title: string;
  details: {
    location: string;
    type?: string;
    salaryRange?: string;
  };
  company: {
    name: string;
    industry?: string;
  };
  skills?: string[];
  postedDate: string; // ISO string
}

export interface Provider1Response {
  metadata?: any;
  jobs: Provider1JobRaw[];
}

@Injectable()
export class Provider1Service {
  private readonly logger = new Logger(Provider1Service.name);
  private readonly http: AxiosInstance;
  private readonly baseUrl: string;

  constructor(private readonly config: ConfigService) {
    this.baseUrl = this.config.get<string>('PROVIDER1_API_URL', '');
    this.http = axios.create({ timeout: 10000 });
  }

  async fetchJobs(): Promise<Provider1JobRaw[]> {
    if (!this.baseUrl) {
      this.logger.error('PROVIDER1_API_URL is not configured');
      return [];
    }

    const maxAttempts = 3;
    let attempt = 0;
    let lastError: unknown;

    while (attempt < maxAttempts) {
      attempt += 1;
      try {
        const { data } = await this.http.get<Provider1Response>(this.baseUrl);
        if (data && Array.isArray(data.jobs)) {
          return data.jobs;
        }
        this.logger.warn('Unexpected response shape from provider1');
        return [];
      } catch (error) {
        lastError = error;
        const delayMs = 500 * attempt;
        this.logger.warn(`provider1 fetch attempt ${attempt} failed; retrying in ${delayMs}ms`);
        await new Promise((r) => setTimeout(r, delayMs));
      }
    }

    this.logger.error('provider1 fetch failed after retries', lastError as any);
    return [];
  }
}
