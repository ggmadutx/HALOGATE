/**
 * Unified Job Scheduler Service
 *
 * Centralized job scheduling infrastructure that:
 * - Registers all scheduled jobs with their cron expressions
 * - Uses AWS EventBridge SDK for production scheduling when credentials available
 * - Falls back to node-cron for local development mode
 * - Provides a common interface for starting/stopping/listing jobs
 * - Includes job execution logging and error handling
 * - Tracks job execution metrics
 *
 * Compliance:
 * - GDPR Article 32 (security of processing)
 * - SOC 2 CC7.1 (monitoring)
 * - ISO 27001 A.12.4 (logging and monitoring)
 */

import cron from "node-cron";
import { awsEventBridgeService } from "../aws/awsEventBridgeService";
import { logger } from "../logger";
import { nanoid } from "nanoid";
import { tenantStorage, createSystemContext } from "../lib/asyncTenantContext";

export type JobPriority = "critical" | "high" | "medium" | "low";
export type JobStatus = "pending" | "running" | "completed" | "failed" | "disabled";

export interface JobDefinition {
  id: string;
  name: string;
  description: string;
  cronSchedule: string;
  handler: () => Promise<void>;
  enabled: boolean;
  priority: JobPriority;
  category: string;
  timeoutMs?: number;
  retryOnFailure?: boolean;
  maxRetries?: number;
}

export interface JobExecution {
  id: string;
  jobId: string;
  jobName: string;
  startTime: Date;
  endTime?: Date;
  status: JobStatus;
  durationMs?: number;
  error?: string;
  retryCount: number;
}

export interface JobMetrics {
  jobId: string;
  jobName: string;
  totalExecutions: number;
  successfulExecutions: number;
  failedExecutions: number;
  averageDurationMs: number;
  lastExecution?: Date;
  lastStatus?: JobStatus;
}

export interface SchedulerStatus {
  mode: "aws_eventbridge" | "local_cron";
  running: boolean;
  totalJobs: number;
  enabledJobs: number;
  disabledJobs: number;
  awsCredentialsAvailable: boolean;
}

const UNIFIED_SCHEDULER_ENABLED = process.env.UNIFIED_SCHEDULER_ENABLED !== "false";
const USE_EVENTBRIDGE = process.env.USE_AWS_EVENTBRIDGE === "true";
const MAX_EXECUTION_HISTORY = 1000;

class UnifiedJobScheduler {
  private jobs: Map<string, JobDefinition> = new Map();
  private cronTasks: Map<string, cron.ScheduledTask> = new Map();
  private executionHistory: JobExecution[] = [];
  private metrics: Map<string, JobMetrics> = new Map();
  private running = false;
  private mode: "aws_eventbridge" | "local_cron" = "local_cron";

  constructor() {
    this.determineMode();
  }

  private determineMode(): void {
    if (USE_EVENTBRIDGE && awsEventBridgeService.hasCredentials()) {
      this.mode = "aws_eventbridge";
      logger.info("[UnifiedScheduler] Using AWS EventBridge for scheduling");
    } else {
      this.mode = "local_cron";
      logger.info("[UnifiedScheduler] Using local cron for scheduling (dev mode)");
    }
  }

  registerJob(job: Omit<JobDefinition, "id"> & { id?: string }): string {
    const jobId = job.id || `job_${nanoid(8)}`;

    const jobDefinition: JobDefinition = {
      id: jobId,
      name: job.name,
      description: job.description,
      cronSchedule: job.cronSchedule,
      handler: job.handler,
      enabled: job.enabled ?? true,
      priority: job.priority ?? "medium",
      category: job.category,
      timeoutMs: job.timeoutMs ?? 300000,
      retryOnFailure: job.retryOnFailure ?? false,
      maxRetries: job.maxRetries ?? 3,
    };

    this.jobs.set(jobId, jobDefinition);

    this.metrics.set(jobId, {
      jobId,
      jobName: job.name,
      totalExecutions: 0,
      successfulExecutions: 0,
      failedExecutions: 0,
      averageDurationMs: 0,
    });

    logger.info(`[UnifiedScheduler] Registered job: ${job.name} (${jobId})`, {
      schedule: job.cronSchedule,
      enabled: jobDefinition.enabled,
      priority: job.priority,
      category: job.category,
    });

    if (this.running && jobDefinition.enabled) {
      this.startJob(jobId);
    }

    return jobId;
  }

  unregisterJob(jobId: string): boolean {
    const job = this.jobs.get(jobId);
    if (!job) {
      logger.warn(`[UnifiedScheduler] Job not found: ${jobId}`);
      return false;
    }

    this.stopJob(jobId);
    this.jobs.delete(jobId);
    this.metrics.delete(jobId);

    logger.info(`[UnifiedScheduler] Unregistered job: ${job.name} (${jobId})`);
    return true;
  }

  enableJob(jobId: string): boolean {
    const job = this.jobs.get(jobId);
    if (!job) return false;

    job.enabled = true;
    if (this.running) {
      this.startJob(jobId);
    }

    logger.info(`[UnifiedScheduler] Enabled job: ${job.name}`);
    return true;
  }

  disableJob(jobId: string): boolean {
    const job = this.jobs.get(jobId);
    if (!job) return false;

    job.enabled = false;
    this.stopJob(jobId);

    logger.info(`[UnifiedScheduler] Disabled job: ${job.name}`);
    return true;
  }

  start(): void {
    if (!UNIFIED_SCHEDULER_ENABLED) {
      logger.info(
        "[UnifiedScheduler] Unified scheduler disabled (UNIFIED_SCHEDULER_ENABLED=false)",
      );
      return;
    }

    if (this.running) {
      logger.warn("[UnifiedScheduler] Scheduler already running");
      return;
    }

    logger.info("[UnifiedScheduler] Starting unified job scheduler...");
    this.running = true;

    for (const [jobId, job] of this.jobs) {
      if (job.enabled) {
        this.startJob(jobId);
      }
    }

    const enabledCount = Array.from(this.jobs.values()).filter((j) => j.enabled).length;
    logger.info(
      `[UnifiedScheduler] Started ${enabledCount}/${this.jobs.size} jobs in ${this.mode} mode`,
    );
  }

  stop(): void {
    if (!this.running) {
      logger.warn("[UnifiedScheduler] Scheduler not running");
      return;
    }

    logger.info("[UnifiedScheduler] Stopping unified job scheduler...");

    for (const jobId of this.jobs.keys()) {
      this.stopJob(jobId);
    }

    this.running = false;
    logger.info("[UnifiedScheduler] Scheduler stopped");
  }

  async gracefulShutdown(): Promise<void> {
    logger.info("[UnifiedScheduler] Initiating graceful shutdown...");

    this.stop();

    const runningExecutions = this.executionHistory.filter((e) => e.status === "running");

    if (runningExecutions.length > 0) {
      logger.info(
        `[UnifiedScheduler] Waiting for ${runningExecutions.length} running job(s) to complete...`,
      );

      const waitTimeout = 30000;
      const startWait = Date.now();

      while (Date.now() - startWait < waitTimeout) {
        const stillRunning = this.executionHistory.filter((e) => e.status === "running");
        if (stillRunning.length === 0) break;
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
    }

    logger.info("[UnifiedScheduler] Graceful shutdown complete");
  }

  private startJob(jobId: string): void {
    const job = this.jobs.get(jobId);
    if (!job) return;

    if (this.cronTasks.has(jobId)) {
      this.stopJob(jobId);
    }

    if (this.mode === "local_cron") {
      this.startLocalCronJob(job);
    } else {
      this.startEventBridgeJob(job);
    }
  }

  private startLocalCronJob(job: JobDefinition): void {
    const task = cron.schedule(job.cronSchedule, async () => {
      await this.executeJob(job);
    });

    this.cronTasks.set(job.id, task);
    logger.debug(`[UnifiedScheduler] Started local cron job: ${job.name} (${job.cronSchedule})`);
  }

  private async startEventBridgeJob(job: JobDefinition): Promise<void> {
    try {
      const ruleName = `halogate-job-${job.id}`;

      const scheduleExpression = this.cronToEventBridgeSchedule(job.cronSchedule);

      await awsEventBridgeService.putRule({
        name: ruleName,
        scheduleExpression,
        description: `Halogate scheduled job: ${job.name}`,
        state: "ENABLED",
      });

      const fallbackTask = cron.schedule(job.cronSchedule, async () => {
        await this.executeJob(job);
      });

      this.cronTasks.set(job.id, fallbackTask);

      logger.debug(`[UnifiedScheduler] Created EventBridge rule for job: ${job.name}`);
    } catch (error) {
      logger.error(
        `[UnifiedScheduler] Failed to create EventBridge rule for ${job.name}, using local cron:`,
        error,
      );
      this.startLocalCronJob(job);
    }
  }

  private cronToEventBridgeSchedule(cronExpression: string): string {
    const parts = cronExpression.split(" ");

    if (parts.length === 5) {
      return `cron(${parts[0]} ${parts[1]} ${parts[2]} ${parts[3]} ${parts[4]} *)`;
    }

    return `cron(${cronExpression})`;
  }

  private stopJob(jobId: string): void {
    const task = this.cronTasks.get(jobId);
    if (task) {
      task.stop();
      this.cronTasks.delete(jobId);
    }

    if (this.mode === "aws_eventbridge") {
      const ruleName = `halogate-job-${jobId}`;
      awsEventBridgeService.disableRule({ name: ruleName }).catch((err) => {
        logger.debug(`[UnifiedScheduler] Could not disable EventBridge rule ${ruleName}:`, err);
      });
    }
  }

  private async executeJob(job: JobDefinition): Promise<void> {
    const execution: JobExecution = {
      id: `exec_${nanoid(12)}`,
      jobId: job.id,
      jobName: job.name,
      startTime: new Date(),
      status: "running",
      retryCount: 0,
    };

    this.executionHistory.push(execution);
    this.trimExecutionHistory();

    logger.info(`[UnifiedScheduler] Executing job: ${job.name}`, {
      executionId: execution.id,
      category: job.category,
      priority: job.priority,
    });

    const startTime = Date.now();
    const timeoutMs = job.timeoutMs ?? 300000;
    let timeoutHandle: NodeJS.Timeout | undefined;
    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutHandle = setTimeout(
        () => reject(new Error(`Job '${job.name}' exceeded timeout of ${timeoutMs}ms`)),
        timeoutMs,
      );
    });

    try {
      await tenantStorage.run(createSystemContext(), async () => {
        try {
          await Promise.race([job.handler(), timeoutPromise]);
        } finally {
          if (timeoutHandle) clearTimeout(timeoutHandle);
        }
      });

      execution.status = "completed";
      execution.endTime = new Date();
      execution.durationMs = Date.now() - startTime;

      this.updateMetrics(job.id, execution);

      logger.info(`[UnifiedScheduler] Job completed: ${job.name}`, {
        executionId: execution.id,
        durationMs: execution.durationMs,
      });
    } catch (error) {
      execution.status = "failed";
      execution.endTime = new Date();
      execution.durationMs = Date.now() - startTime;
      execution.error = error instanceof Error ? error.message : "Unknown error";

      this.updateMetrics(job.id, execution);

      logger.error(`[UnifiedScheduler] Job failed: ${job.name}`, {
        executionId: execution.id,
        durationMs: execution.durationMs,
        error: execution.error,
      });

      if (job.retryOnFailure && execution.retryCount < (job.maxRetries || 3)) {
        await this.retryJob(job, execution);
      }
    }
  }

  private async retryJob(job: JobDefinition, previousExecution: JobExecution): Promise<void> {
    const retryDelay = Math.pow(2, previousExecution.retryCount) * 1000;

    logger.info(
      `[UnifiedScheduler] Retrying job ${job.name} in ${retryDelay}ms (attempt ${previousExecution.retryCount + 1}/${job.maxRetries})`,
    );

    await new Promise((resolve) => setTimeout(resolve, retryDelay));

    const retryExecution: JobExecution = {
      id: `exec_${nanoid(12)}`,
      jobId: job.id,
      jobName: job.name,
      startTime: new Date(),
      status: "running",
      retryCount: previousExecution.retryCount + 1,
    };

    this.executionHistory.push(retryExecution);

    try {
      await tenantStorage.run(
        createSystemContext({ userId: `${SYSTEM_ADMIN_ID}_RETRY_${retryExecution.retryCount}` }),
        async () => {
          await job.handler();
        },
      );
      retryExecution.status = "completed";
      retryExecution.endTime = new Date();
      retryExecution.durationMs = Date.now() - retryExecution.startTime.getTime();
      this.updateMetrics(job.id, retryExecution);
    } catch (error) {
      retryExecution.status = "failed";
      retryExecution.endTime = new Date();
      retryExecution.durationMs = Date.now() - retryExecution.startTime.getTime();
      retryExecution.error = error instanceof Error ? error.message : "Unknown error";
      this.updateMetrics(job.id, retryExecution);

      if (job.retryOnFailure && retryExecution.retryCount < (job.maxRetries || 3)) {
        await this.retryJob(job, retryExecution);
      }
    }
  }

  private updateMetrics(jobId: string, execution: JobExecution): void {
    const metrics = this.metrics.get(jobId);
    if (!metrics) return;

    metrics.totalExecutions++;
    if (execution.status === "completed") {
      metrics.successfulExecutions++;
    } else if (execution.status === "failed") {
      metrics.failedExecutions++;
    }

    if (execution.durationMs !== undefined) {
      const totalDuration =
        metrics.averageDurationMs * (metrics.totalExecutions - 1) + execution.durationMs;
      metrics.averageDurationMs = totalDuration / metrics.totalExecutions;
    }

    metrics.lastExecution = execution.endTime || execution.startTime;
    metrics.lastStatus = execution.status;
  }

  private trimExecutionHistory(): void {
    if (this.executionHistory.length > MAX_EXECUTION_HISTORY) {
      this.executionHistory = this.executionHistory.slice(-MAX_EXECUTION_HISTORY);
    }
  }

  async runJobImmediately(jobId: string): Promise<void> {
    const job = this.jobs.get(jobId);
    if (!job) {
      throw new Error(`Job not found: ${jobId}`);
    }

    logger.info(`[UnifiedScheduler] Running job immediately: ${job.name}`);
    await this.executeJob(job);
  }

  getJob(jobId: string): JobDefinition | undefined {
    return this.jobs.get(jobId);
  }

  getJobByName(name: string): JobDefinition | undefined {
    for (const job of this.jobs.values()) {
      if (job.name === name) return job;
    }
    return undefined;
  }

  listJobs(filters?: {
    category?: string;
    enabled?: boolean;
    priority?: JobPriority;
  }): JobDefinition[] {
    let jobs = Array.from(this.jobs.values());

    if (filters?.category) {
      jobs = jobs.filter((j) => j.category === filters.category);
    }
    if (filters?.enabled !== undefined) {
      jobs = jobs.filter((j) => j.enabled === filters.enabled);
    }
    if (filters?.priority) {
      jobs = jobs.filter((j) => j.priority === filters.priority);
    }

    return jobs;
  }

  getJobMetrics(jobId: string): JobMetrics | undefined {
    return this.metrics.get(jobId);
  }

  getAllMetrics(): JobMetrics[] {
    return Array.from(this.metrics.values());
  }

  getExecutionHistory(options?: {
    jobId?: string;
    status?: JobStatus;
    limit?: number;
    since?: Date;
  }): JobExecution[] {
    let history = [...this.executionHistory];

    if (options?.jobId) {
      history = history.filter((e) => e.jobId === options.jobId);
    }
    if (options?.status) {
      history = history.filter((e) => e.status === options.status);
    }
    if (options?.since) {
      history = history.filter((e) => e.startTime >= options.since);
    }

    history.reverse();

    if (options?.limit) {
      history = history.slice(0, options.limit);
    }

    return history;
  }

  getStatus(): SchedulerStatus {
    const jobs = Array.from(this.jobs.values());
    return {
      mode: this.mode,
      running: this.running,
      totalJobs: jobs.length,
      enabledJobs: jobs.filter((j) => j.enabled).length,
      disabledJobs: jobs.filter((j) => !j.enabled).length,
      awsCredentialsAvailable: awsEventBridgeService.hasCredentials(),
    };
  }

  getDetailedStatus(): {
    scheduler: SchedulerStatus;
    jobs: Array<{
      id: string;
      name: string;
      category: string;
      enabled: boolean;
      schedule: string;
      lastExecution?: Date;
      lastStatus?: JobStatus;
      metrics: JobMetrics;
    }>;
  } {
    const jobs = Array.from(this.jobs.values()).map((job) => ({
      id: job.id,
      name: job.name,
      category: job.category,
      enabled: job.enabled,
      schedule: job.cronSchedule,
      lastExecution: this.metrics.get(job.id)?.lastExecution,
      lastStatus: this.metrics.get(job.id)?.lastStatus,
      metrics: this.metrics.get(job.id)!,
    }));

    return {
      scheduler: this.getStatus(),
      jobs,
    };
  }
}

export const unifiedJobScheduler = new UnifiedJobScheduler();

export function registerScheduledJob(
  name: string,
  cronSchedule: string,
  handler: () => Promise<void>,
  options?: {
    id?: string;
    description?: string;
    enabled?: boolean;
    priority?: JobPriority;
    category?: string;
    timeoutMs?: number;
    retryOnFailure?: boolean;
    maxRetries?: number;
  },
): string {
  return unifiedJobScheduler.registerJob({
    id: options?.id,
    name,
    description: options?.description || `Scheduled job: ${name}`,
    cronSchedule,
    handler,
    enabled: options?.enabled ?? true,
    priority: options?.priority ?? "medium",
    category: options?.category ?? "general",
    timeoutMs: options?.timeoutMs,
    retryOnFailure: options?.retryOnFailure,
    maxRetries: options?.maxRetries,
  });
}

export function startUnifiedScheduler(): void {
  unifiedJobScheduler.start();
}

export function stopUnifiedScheduler(): void {
  unifiedJobScheduler.stop();
}

export async function gracefulShutdown(): Promise<void> {
  await unifiedJobScheduler.gracefulShutdown();
}
