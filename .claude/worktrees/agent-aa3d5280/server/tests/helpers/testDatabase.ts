/**
 * Test Database Utilities
 *
 * Provides utilities for managing test database state
 */

import { db } from '../../db';
import { users, orgProfiles } from '@shared/schema';
import { eq, like, or } from 'drizzle-orm';
import { mockUser, mockOrg } from './testApp';

/**
 * Cleans up test data from the database
 * Call this in afterEach or afterAll to ensure clean state
 */
export async function cleanupTestData() {
  try {
    // Delete test users (by email pattern or specific IDs)
    await db.delete(users).where(
      or(
        like(users.email, '%@test.example.com'),
        eq(users.id, mockUser.id)
      )
    );

    // Delete test organizations
    await db.delete(orgProfiles).where(
      or(
        like(orgProfiles.name, 'Test%'),
        eq(orgProfiles.id, mockOrg.id)
      )
    );
  } catch (error) {
    // Ignore errors during cleanup - tables might not exist yet
    console.warn('Cleanup warning:', error);
  }
}

/**
 * Seeds minimal test data needed for integration tests
 */
export async function seedTestData() {
  try {
    // First, clean up any existing test data
    await cleanupTestData();

    // Small delay to ensure cleanup completes
    await new Promise(resolve => setTimeout(resolve, 100));

    // Create test organization with ON CONFLICT handling
    await db.insert(orgProfiles).values({
      id: mockOrg.id,
      name: mockOrg.name,
      industry: 'Technology',
      size: 'medium',
      headquarters: 'US',
      companyType: 'saas_platform',
      hasBlockchainOperations: false,
      jurisdictions: ['US', 'EU'],
      regulations: ['GDPR', 'CCPA'],
      dataCategories: ['email', 'name'],
      processingPurposes: ['service_delivery'],
      dataSubjectTypes: ['customers'],
      piiVolume: 'moderate',
      crossBorderTransfers: false,
      thirdPartyDataSharing: false,
    }).onConflictDoNothing();

    // Create test user linked to test organization
    await db.insert(users).values({
      id: mockUser.id,
      email: mockUser.email,
      firstName: mockUser.firstName,
      lastName: mockUser.lastName,
      role: mockUser.role as any,
      orgProfileId: mockUser.orgProfileId,
      status: mockUser.status as any,
    }).onConflictDoNothing();

    console.log('✓ Test data seeded successfully');
  } catch (error) {
    console.error('Error seeding test data:', error);
    throw error;
  }
}

/**
 * Checks if the test database is available
 */
export async function isTestDatabaseAvailable(): Promise<boolean> {
  try {
    // Simple query to check database connection
    await db.execute('SELECT 1');
    return true;
  } catch (error) {
    console.error('Test database not available:', error);
    return false;
  }
}

/**
 * Waits for the database to be ready
 */
export async function waitForDatabase(maxAttempts = 10, delayMs = 1000): Promise<boolean> {
  for (let i = 0; i < maxAttempts; i++) {
    if (await isTestDatabaseAvailable()) {
      return true;
    }
    await new Promise(resolve => setTimeout(resolve, delayMs));
  }
  return false;
}
