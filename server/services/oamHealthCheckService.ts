import { EU_OAM_REGISTRY } from './oamSubmissionService';
import { sftpClientService } from './sftpClientService';
import { logger } from "../logger";

interface HealthCheckResult {
  oamCode: string;
  oamName: string;
  country: string;
  protocol: 'sftp' | 'https' | 'api';
  healthy: boolean;
  responseTime?: number;
  statusCode?: number;
  error?: string;
  endpoint: string;
  isTestEndpoint: boolean;
  checkedAt: Date;
}

interface HealthCheckSummary {
  totalOams: number;
  healthyCount: number;
  unhealthyCount: number;
  byProtocol: {
    https: { total: number; healthy: number };
    sftp: { total: number; healthy: number };
    api: { total: number; healthy: number };
  };
  results: HealthCheckResult[];
  duration: number;
  checkedAt: Date;
}

interface ScheduledHealthCheck {
  intervalMs: number;
  lastRun: Date | null;
  nextRun: Date;
  isRunning: boolean;
}

class OamHealthCheckService {
  private healthCheckInterval: NodeJS.Timeout | null = null;
  private lastResults: HealthCheckSummary | null = null;
  private scheduledCheck: ScheduledHealthCheck = {
    intervalMs: 3600000,
    lastRun: null,
    nextRun: new Date(Date.now() + 3600000),
    isRunning: false,
  };

  async checkHttpsEndpoint(url: string, timeout: number = 10000): Promise<{
    healthy: boolean;
    responseTime?: number;
    statusCode?: number;
    error?: string;
  }> {
    const startTime = Date.now();
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        method: 'HEAD',
        signal: controller.signal,
        headers: {
          'User-Agent': 'Halogate-OAM-HealthCheck/1.0',
        },
      });

      clearTimeout(timeoutId);
      const responseTime = Date.now() - startTime;

      return {
        healthy: response.ok || response.status === 401 || response.status === 403,
        responseTime,
        statusCode: response.status,
      };
    } catch (error) {
      clearTimeout(timeoutId);
      return {
        healthy: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  async checkSftpEndpoint(host: string, port: number = 22): Promise<{
    healthy: boolean;
    responseTime?: number;
    error?: string;
    errorType?: 'connectivity' | 'authentication' | 'unknown';
  }> {
    const result = await sftpClientService.healthCheck({
      host,
      port,
      username: 'healthcheck',
      password: 'healthcheck',
      readyTimeout: 5000,
      retries: 1,
    });

    if (result.healthy) {
      return {
        healthy: true,
        responseTime: result.connectionTime,
      };
    }

    const errorLower = result.error?.toLowerCase() || '';
    const isAuthError = errorLower.includes('authentication') || 
                        errorLower.includes('auth') ||
                        errorLower.includes('password') ||
                        errorLower.includes('permission') ||
                        errorLower.includes('access denied');
    
    const isConnectivityError = errorLower.includes('enotfound') ||
                                 errorLower.includes('econnrefused') ||
                                 errorLower.includes('etimedout') ||
                                 errorLower.includes('timeout') ||
                                 errorLower.includes('network') ||
                                 errorLower.includes('unreachable') ||
                                 errorLower.includes('econnreset');
    
    let errorType: 'connectivity' | 'authentication' | 'unknown' = 'unknown';
    if (isConnectivityError) {
      errorType = 'connectivity';
    } else if (isAuthError) {
      errorType = 'authentication';
    }
    
    return {
      healthy: isConnectivityError ? false : true,
      reachable: !isConnectivityError,
      authRequired: isAuthError,
      responseTime: result.connectionTime,
      error: isConnectivityError ? result.error : undefined,
      errorType,
    };
  }

  async checkApiEndpoint(url: string, timeout: number = 10000): Promise<{
    healthy: boolean;
    responseTime?: number;
    statusCode?: number;
    error?: string;
  }> {
    const startTime = Date.now();
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        method: 'GET',
        signal: controller.signal,
        headers: {
          'User-Agent': 'Halogate-OAM-HealthCheck/1.0',
          'Accept': 'application/json',
        },
      });

      clearTimeout(timeoutId);
      const responseTime = Date.now() - startTime;

      return {
        healthy: response.ok || response.status === 401 || response.status === 403,
        responseTime,
        statusCode: response.status,
      };
    } catch (error) {
      clearTimeout(timeoutId);
      return {
        healthy: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  async checkSingleOam(oamCode: string): Promise<HealthCheckResult | null> {
    const oam = EU_OAM_REGISTRY.find(o => o.code === oamCode);
    if (!oam) {
      return null;
    }

    const useTestEndpoint = !!oam.testEndpoint;
    const endpoint = oam.testEndpoint || oam.submissionUrl;

    let checkResult: {
      healthy: boolean;
      responseTime?: number;
      statusCode?: number;
      error?: string;
    };

    switch (oam.protocol) {
      case 'sftp': {
        const sftpUrl = endpoint.replace('sftp://', '');
        const host = sftpUrl.split('/')[0].split(':')[0];
        const port = parseInt(sftpUrl.split(':')[1]?.split('/')[0] || '22', 10);
        checkResult = await this.checkSftpEndpoint(host, port);
        break;
      }
      case 'api':
        checkResult = await this.checkApiEndpoint(endpoint);
        break;
      case 'https':
      default:
        checkResult = await this.checkHttpsEndpoint(endpoint);
        break;
    }

    return {
      oamCode: oam.code,
      oamName: oam.name,
      country: oam.country,
      protocol: oam.protocol,
      healthy: checkResult.healthy,
      responseTime: checkResult.responseTime,
      statusCode: checkResult.statusCode,
      error: checkResult.error,
      endpoint,
      isTestEndpoint: useTestEndpoint,
      checkedAt: new Date(),
    };
  }

  async checkAllOams(useTestEndpointsOnly: boolean = false): Promise<HealthCheckSummary> {
    const startTime = Date.now();
    const results: HealthCheckResult[] = [];
    
    const oamsToCheck = useTestEndpointsOnly 
      ? EU_OAM_REGISTRY.filter(oam => oam.testEndpoint)
      : EU_OAM_REGISTRY;

    const checkPromises = oamsToCheck.map(oam => this.checkSingleOam(oam.code));
    const checkResults = await Promise.all(checkPromises);

    for (const result of checkResults) {
      if (result) {
        results.push(result);
      }
    }

    const healthyCount = results.filter(r => r.healthy).length;
    const unhealthyCount = results.filter(r => !r.healthy).length;

    const byProtocol = {
      https: {
        total: results.filter(r => r.protocol === 'https').length,
        healthy: results.filter(r => r.protocol === 'https' && r.healthy).length,
      },
      sftp: {
        total: results.filter(r => r.protocol === 'sftp').length,
        healthy: results.filter(r => r.protocol === 'sftp' && r.healthy).length,
      },
      api: {
        total: results.filter(r => r.protocol === 'api').length,
        healthy: results.filter(r => r.protocol === 'api' && r.healthy).length,
      },
    };

    const summary: HealthCheckSummary = {
      totalOams: results.length,
      healthyCount,
      unhealthyCount,
      byProtocol,
      results,
      duration: Date.now() - startTime,
      checkedAt: new Date(),
    };

    this.lastResults = summary;
    this.scheduledCheck.lastRun = new Date();
    this.scheduledCheck.nextRun = new Date(Date.now() + this.scheduledCheck.intervalMs);

    return summary;
  }

  async checkByProtocol(protocol: 'sftp' | 'https' | 'api'): Promise<HealthCheckResult[]> {
    const oams = EU_OAM_REGISTRY.filter(oam => oam.protocol === protocol);
    const results: HealthCheckResult[] = [];

    for (const oam of oams) {
      const result = await this.checkSingleOam(oam.code);
      if (result) {
        results.push(result);
      }
    }

    return results;
  }

  async checkSftpOams(): Promise<HealthCheckResult[]> {
    return this.checkByProtocol('sftp');
  }

  async checkTestEndpoints(): Promise<HealthCheckResult[]> {
    return this.checkAllOams(true).then(summary => summary.results);
  }

  startScheduledHealthChecks(intervalMs: number = 3600000): void {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
    }

    this.scheduledCheck.intervalMs = intervalMs;
    this.scheduledCheck.nextRun = new Date(Date.now() + intervalMs);

    this.healthCheckInterval = setInterval(async () => {
      if (this.scheduledCheck.isRunning) {
        return;
      }

      this.scheduledCheck.isRunning = true;
      try {
        await this.checkAllOams();
      } finally {
        this.scheduledCheck.isRunning = false;
      }
    }, intervalMs);

    logger.info(`[OAM Health Check] Scheduled health checks every ${intervalMs / 1000}s`);
  }

  stopScheduledHealthChecks(): void {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
      this.healthCheckInterval = null;
      logger.info('[OAM Health Check] Scheduled health checks stopped');
    }
  }

  getLastResults(): HealthCheckSummary | null {
    return this.lastResults;
  }

  getScheduleInfo(): ScheduledHealthCheck {
    return { ...this.scheduledCheck };
  }

  getOamStatus(oamCode: string): HealthCheckResult | undefined {
    return this.lastResults?.results.find(r => r.oamCode === oamCode);
  }

  getUnhealthyOams(): HealthCheckResult[] {
    return this.lastResults?.results.filter(r => !r.healthy) || [];
  }
}

export const oamHealthCheckService = new OamHealthCheckService();
