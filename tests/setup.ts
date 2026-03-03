/**
 * Vitest global setup file
 * Runs before all tests
 */

import { beforeAll, afterAll, afterEach } from 'vitest';

beforeAll(() => {
  // Setup test environment
  process.env.NODE_ENV = 'test';

  // Set test database URL if not already set
  if (!process.env.DATABASE_URL) {
    process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/halogate_test';
  }

  // Disable external API calls in tests
  process.env.OPENAI_API_KEY = 'test-key';
  process.env.ANTHROPIC_API_KEY = 'test-key';

  console.log('✓ Test environment initialized');
});

afterEach(() => {
  // Clear mocks after each test
  // Add any cleanup needed between tests
});

afterAll(() => {
  // Cleanup after all tests
  console.log('✓ Test suite completed');
});
