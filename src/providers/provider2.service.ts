import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';
import { ConfigService } from '@nestjs/config';

export interface Provider2JobRaw {
  position: string;
  location: { city?: string; state?: string; remote?: boolean };
  compensation?: { min?: number; max?: number; currency?: string };
  employer?: { companyName?: string; website?: string };
  requirements?: { experience?: number; technologies?: string[] };
  datePosted: string; // YYYY-MM-DD
}

export interface Provider2Response {
  status: string;
  data: { jobsList: Record<string, Provider2JobRaw> };
}

@Injectable()
export class Provider2Service {
  private readonly logger = new Logger(Provider2Service.name);
  private readonly http: AxiosInstance;
  private readonly baseUrl: string;

  constructor(private readonly config: ConfigService) {
    this.baseUrl = this.config.get<string>('PROVIDER2_API_URL', '');
    this.http = axios.create({ timeout: 10000 });
  }

  async fetchJobs(): Promise<Array<{ id: string; job: Provider2JobRaw }>> {
    if (!this.baseUrl) {
      this.logger.error('PROVIDER2_API_URL is not configured');
      return [];
    }

    const maxAttempts = 3;
    let attempt = 0;
    let lastError: unknown;

    while (attempt < maxAttempts) {
      attempt += 1;
      try {
        const { data } = await this.http.get<Provider2Response>(this.baseUrl);
        if (data && data.status === 'success' && data.data && data.data.jobsList) {
          const entries = Object.entries(data.data.jobsList).map(([id, job]) => ({ id, job }));
          return entries;
        }
        this.logger.warn('Unexpected response shape from provider2');
        return [];
      } catch (error) {
        lastError = error;
        const delayMs = 500 * attempt;
        this.logger.warn(`provider2 fetch attempt ${attempt} failed; retrying in ${delayMs}ms`);
        await new Promise((r) => setTimeout(r, delayMs));
      }
    }

    this.logger.error('provider2 fetch failed after retries', lastError as any);
    return [];
  }
}
