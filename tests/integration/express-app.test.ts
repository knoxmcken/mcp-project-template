import request from 'supertest';
import { createExpressApp } from '@/services/express-app';

describe('Express App Integration', () => {
  const app = createExpressApp();

  describe('GET /', () => {
    it('should return server information', async () => {
      const response = await request(app)
        .get('/')
        .expect(200);

      expect(response.body).toMatchObject({
        name: expect.any(String),
        version: expect.any(String),
        status: 'running',
        timestamp: expect.any(String),
      });
    });
  });

  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toMatchObject({
        status: expect.stringMatching(/^(healthy|degraded|unhealthy)$/),
        version: expect.any(String),
        uptime: expect.any(Number),
        timestamp: expect.any(String),
        checks: expect.any(Array),
      });
    });
  });

  describe('GET /metrics', () => {
    it('should return metrics', async () => {
      const response = await request(app)
        .get('/metrics')
        .expect(200);

      expect(response.body).toMatchObject({
        uptime: expect.any(Number),
        memoryUsage: expect.any(Object),
        requestCount: expect.any(Number),
        errorCount: expect.any(Number),
        averageResponseTime: expect.any(Number),
        server: expect.any(Object),
        system: expect.any(Object),
      });
    });
  });

  describe('Error handling', () => {
    it('should return 404 for unknown routes', async () => {
      const response = await request(app)
        .get('/unknown-route')
        .expect(404);

      expect(response.body).toMatchObject({
        error: 'Not Found',
        message: expect.stringContaining('Cannot GET /unknown-route'),
        timestamp: expect.any(String),
      });
    });
  });

  describe('Security headers', () => {
    it('should include security headers', async () => {
      const response = await request(app)
        .get('/')
        .expect(200);

      expect(response.headers).toMatchObject({
        'x-dns-prefetch-control': 'off',
        'x-frame-options': 'SAMEORIGIN',
        'x-download-options': 'noopen',
        'x-content-type-options': 'nosniff',
        'x-xss-protection': '0',
      });
    });
  });

  describe('Rate limiting', () => {
    it('should apply rate limiting headers', async () => {
      const response = await request(app)
        .get('/')
        .expect(200);

      expect(response.headers).toHaveProperty('ratelimit-limit');
      expect(response.headers).toHaveProperty('ratelimit-remaining');
    });
  });
});