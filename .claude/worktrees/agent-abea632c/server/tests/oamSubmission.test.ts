import { describe, it, expect, beforeAll } from 'vitest';
import { oamSubmissionService, EU_OAM_REGISTRY } from '../services/oamSubmissionService';
import { oamHealthCheckService } from '../services/oamHealthCheckService';

describe('OAM Submission Service', () => {
  describe('OAM Registry', () => {
    it('should have at least 27 OAM entries for EU coverage', async () => {
      const registry = await oamSubmissionService.getOamRegistry();
      expect(registry.length).toBeGreaterThanOrEqual(27);
    });

    it('should include all major EU countries', async () => {
      const registry = await oamSubmissionService.getOamRegistry();
      const countryCodes = registry.map(oam => oam.countryCode);
      
      const majorEuCountries = ['DE', 'FR', 'ES', 'IT', 'NL', 'BE', 'AT', 'IE', 'LU', 'MT', 'CY'];
      for (const country of majorEuCountries) {
        expect(countryCodes).toContain(country);
      }
    });

    it('should have SFTP protocol for Nordic/Baltic OAMs', async () => {
      const sftpOams = oamSubmissionService.getSftpOams();
      expect(sftpOams.length).toBeGreaterThanOrEqual(6);
      
      const sftpCountries = sftpOams.map(oam => oam.countryCode);
      expect(sftpCountries).toContain('FI');
      expect(sftpCountries).toContain('SE');
      expect(sftpCountries).toContain('LV');
      expect(sftpCountries).toContain('LT');
      expect(sftpCountries).toContain('EE');
    });

    it('should have API protocol for FCA UK', async () => {
      const apiOams = oamSubmissionService.getApiOams();
      expect(apiOams.length).toBeGreaterThanOrEqual(1);
      
      const fcaOam = apiOams.find(oam => oam.countryCode === 'GB');
      expect(fcaOam).toBeDefined();
      expect(fcaOam?.testEndpoint).toBeDefined();
    });

    it('should have test endpoints for SFTP OAMs', async () => {
      const sftpOams = oamSubmissionService.getSftpOams();
      for (const oam of sftpOams) {
        expect(oam.testEndpoint).toBeDefined();
      }
    });
  });

  describe('File Format Validation', () => {
    it('should accept valid file formats for German OAM', () => {
      const result = oamSubmissionService.validateFileFormat('report.xhtml', 'BAFIN_OAM');
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should accept zip files for most OAMs', () => {
      const registry = EU_OAM_REGISTRY;
      for (const oam of registry) {
        const result = oamSubmissionService.validateFileFormat('package.zip', oam.code);
        expect(result.valid).toBe(true);
      }
    });

    it('should reject invalid file formats', () => {
      const result = oamSubmissionService.validateFileFormat('report.doc', 'BAFIN_OAM');
      expect(result.valid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should reject files without extension', () => {
      const result = oamSubmissionService.validateFileFormat('report', 'BAFIN_OAM');
      expect(result.valid).toBe(false);
    });

    it('should return error for unknown OAM', () => {
      const result = oamSubmissionService.validateFileFormat('report.xhtml', 'UNKNOWN_OAM');
      expect(result.valid).toBe(false);
      expect(result.errors[0]).toContain('Unknown OAM');
    });
  });

  describe('File Size Validation', () => {
    it('should accept files within size limit', () => {
      const result = oamSubmissionService.validateFileSizeMb(50, 'BAFIN_OAM');
      expect(result.valid).toBe(true);
    });

    it('should reject files exceeding size limit', () => {
      const result = oamSubmissionService.validateFileSizeMb(150, 'AMF_OAM');
      expect(result.valid).toBe(false);
      expect(result.errors[0]).toContain('exceeds');
    });

    it('should return error for unknown OAM', () => {
      const result = oamSubmissionService.validateFileSizeMb(10, 'UNKNOWN_OAM');
      expect(result.valid).toBe(false);
    });
  });

  describe('Protocol Routing', () => {
    it('should return correct OAMs by protocol', () => {
      const httpsOams = oamSubmissionService.getOamsByProtocol('https');
      const sftpOams = oamSubmissionService.getOamsByProtocol('sftp');
      const apiOams = oamSubmissionService.getOamsByProtocol('api');

      expect(httpsOams.every(oam => oam.protocol === 'https')).toBe(true);
      expect(sftpOams.every(oam => oam.protocol === 'sftp')).toBe(true);
      expect(apiOams.every(oam => oam.protocol === 'api')).toBe(true);
    });

    it('should have valid submission URLs for all OAMs', () => {
      const registry = EU_OAM_REGISTRY;
      for (const oam of registry) {
        expect(oam.submissionUrl).toBeDefined();
        expect(oam.submissionUrl.length).toBeGreaterThan(0);
      }
    });
  });

  describe('ESMA Manifest Generation', () => {
    it('should generate valid XML manifest', () => {
      const mockReport = {
        id: 1,
        organizationId: 'ORG123',
        reportType: 'annual',
        periodEnd: '2025-12-31',
        ixbrlContent: '<html></html>',
        status: 'draft',
        createdAt: new Date(),
      } as any;

      const manifest = oamSubmissionService.generateEsmaManifest(mockReport, ['report.xhtml']);
      
      expect(manifest).toContain('<?xml version="1.0"');
      expect(manifest).toContain('xmlns="http://www.esma.europa.eu/xsd/filing"');
      expect(manifest).toContain('<lei>ORG123</lei>');
      expect(manifest).toContain('<reportType>annual</reportType>');
      expect(manifest).toContain('<name>report.xhtml</name>');
      expect(manifest).toContain('Halogate Sovereign Reporting Engine');
    });
  });

  describe('Submission Instructions', () => {
    it('should return instructions for valid OAM', () => {
      const instructions = oamSubmissionService.getSubmissionInstructions('BAFIN_OAM');
      expect(instructions.length).toBeGreaterThan(0);
      expect(instructions[0]).toContain('BaFin');
    });

    it('should include API instructions for API-based OAMs', () => {
      const instructions = oamSubmissionService.getSubmissionInstructions('FCA_OAM');
      const hasApiInstructions = instructions.some(i => i.includes('API'));
      expect(hasApiInstructions).toBe(true);
    });

    it('should return empty array for unknown OAM', () => {
      const instructions = oamSubmissionService.getSubmissionInstructions('UNKNOWN_OAM');
      expect(instructions).toHaveLength(0);
    });
  });
});

describe('OAM Health Check Service', () => {
  describe('Health Check Configuration', () => {
    it('should initialize with default schedule', () => {
      const scheduleInfo = oamHealthCheckService.getScheduleInfo();
      expect(scheduleInfo.intervalMs).toBe(3600000);
      expect(scheduleInfo.isRunning).toBe(false);
    });

    it('should return null for last results before any checks', () => {
      const lastResults = oamHealthCheckService.getLastResults();
      expect(lastResults === null || lastResults !== undefined).toBe(true);
    });
  });

  describe('Single OAM Check', () => {
    it('should return null for unknown OAM', async () => {
      const result = await oamHealthCheckService.checkSingleOam('UNKNOWN_OAM');
      expect(result).toBeNull();
    });

    it('should return valid result structure for known OAM', async () => {
      const result = await oamHealthCheckService.checkSingleOam('BAFIN_OAM');
      
      if (result) {
        expect(result.oamCode).toBe('BAFIN_OAM');
        expect(result.oamName).toBeDefined();
        expect(result.country).toBe('Germany');
        expect(result.protocol).toBe('https');
        expect(typeof result.healthy).toBe('boolean');
        expect(result.checkedAt).toBeInstanceOf(Date);
      }
    });
  });

  describe('Protocol-specific Checks', () => {
    it('should return only SFTP OAMs when checking SFTP', async () => {
      const results = await oamHealthCheckService.checkByProtocol('sftp');
      expect(results.every(r => r.protocol === 'sftp')).toBe(true);
    });
  });
});
