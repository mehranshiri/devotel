import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('JobOffers API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /admin/ingest triggers ingestion', async () => {
    const res = await request(app.getHttpServer()).post('/admin/ingest');
    expect(res.status).toBe(201); // Default Nest POST returns 201
    expect(res.body).toHaveProperty('inserted');
    expect(res.body).toHaveProperty('skipped');
  });

  it('GET /api/job-offers returns paginated results', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/job-offers')
      .query({ limit: 2, page: 1 })
      .expect(200);

    expect(res.body).toHaveProperty('data');
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body).toHaveProperty('total');
    expect(res.body).toHaveProperty('page', 1);
    expect(res.body).toHaveProperty('limit', 2);
    expect(res.body).toHaveProperty('totalPages');
  });

  it('GET /api/job-offers supports basic filters', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/job-offers')
      .query({ title: 'Engineer', limit: 5 })
      .expect(200);

    expect(res.body).toHaveProperty('data');
    expect(Array.isArray(res.body.data)).toBe(true);
  });
});
