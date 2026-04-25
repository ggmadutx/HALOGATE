/**
 * AI Service Resilience Layer
 *
 * Provides circuit breaker protection for AI/OpenAI service calls.
 * Ensures graceful degradation when AI services are unavailable or rate-limited.
 *
 * Features:
 * - Circuit breaker pattern for OpenAI API calls
 * - Graceful fallback responses when circuits are open
 * - Health monitoring and metrics
 * - Rate limit handling
 */

import OpenAI from "openai";
import {
  createCircuitBreaker,
  createCircuitBreakerWithProfile,
  executeWithCircuitBreaker,
  executeWithCircuitBreakerAndTimeout,
  getCircuitBreakerStatus,
  getAllCircuitBreakers,
  resetCircuitBreaker,
  recordHealthCheck,
  type CircuitBreakerStatus,
  type BreakerProfileType,
} from "../automation/automationResilience";

import { logger } from "../logger";
import {
  initializeDegradationState,
  enterDegradedMode,
  exitDegradedMode,
  getDegradationState,
  handleDegradedOperation,
  type SystemType,
} from "../resilience/gracefulDegradation";

export interface AIServiceConfig {
  serviceName: string;
  breakerProfile?: BreakerProfileType;
  timeoutMs?: number;
  enableFallback?: boolean;
}

export interface AICallResult<T> {
  success: boolean;
  data?: T;
  fallback?: boolean;
  error?: string;
  circuitState?: "closed" | "open" | "half-open";
}

const AI_SERVICE_CONFIGS: Record<string, AIServiceConfig> = {
  "ai-policy-gap": {
    serviceName: "AI Policy Gap Analysis",
    breakerProfile: "high-warmup",
    timeoutMs: 60000,
    enableFallback: true,
  },
  "ai-template-generator": {
    serviceName: "AI Template Generator",
    breakerProfile: "high-warmup",
    timeoutMs: 90000,
    enableFallback: true,
  },
  "ai-control-suggestions": {
    serviceName: "AI Control Suggestions",
    breakerProfile: "standard",
    timeoutMs: 45000,
    enableFallback: true,
  },
  "ai-evidence-generator": {
    serviceName: "AI Evidence Generator",
    breakerProfile: "standard",
    timeoutMs: 60000,
    enableFallback: true,
  },
  "ai-cross-framework": {
    serviceName: "AI Cross-Framework Mapping",
    breakerProfile: "standard",
    timeoutMs: 45000,
    enableFallback: true,
  },
  "griot-chat": {
    serviceName: "Griot Chat Assistant",
    breakerProfile: "high-warmup",
    timeoutMs: 30000,
    enableFallback: true,
  },
};

const DEFAULT_TIMEOUT_MS = 30000;

let initialized = false;

export function initializeAIServiceResilience(): void {
  if (initialized) return;

  for (const [serviceId, config] of Object.entries(AI_SERVICE_CONFIGS)) {
    const profile = config.breakerProfile || "standard";
    createCircuitBreakerWithProfile(serviceId, config.serviceName, profile);
    initializeDegradationState(serviceId, config.serviceName, "ai_service");
    logger.info(
      `[AIServiceResilience] Initialized circuit breaker for ${config.serviceName} (${serviceId}) with profile: ${profile}`,
    );
  }

  initialized = true;
  logger.info("[AIServiceResilience] AI service resilience layer initialized");
}

export function getOrCreateBreaker(serviceId: string, serviceName?: string): void {
  const status = getCircuitBreakerStatus(serviceId);
  if (!status) {
    const config = AI_SERVICE_CONFIGS[serviceId] || {
      serviceName: serviceName || serviceId,
      breakerProfile: "standard",
      timeoutMs: DEFAULT_TIMEOUT_MS,
      enableFallback: true,
    };
    createCircuitBreakerWithProfile(
      serviceId,
      config.serviceName,
      config.breakerProfile || "standard",
    );
    initializeDegradationState(serviceId, config.serviceName, "ai_service");
  }
}

export async function executeAICallWithResilience<T>(
  serviceId: string,
  operation: () => Promise<T>,
  fallbackFn?: () => T | Promise<T>,
): Promise<AICallResult<T>> {
  getOrCreateBreaker(serviceId);

  const config = AI_SERVICE_CONFIGS[serviceId] || { timeoutMs: DEFAULT_TIMEOUT_MS };
  const startTime = Date.now();

  try {
    const result = await executeWithCircuitBreakerAndTimeout(
      serviceId,
      operation,
      config.timeoutMs || DEFAULT_TIMEOUT_MS,
    );

    recordHealthCheck(serviceId, true, Date.now() - startTime);

    const degradationState = getDegradationState(serviceId);
    if (degradationState?.mode !== "normal") {
      exitDegradedMode(serviceId);
    }

    return {
      success: true,
      data: result,
      fallback: false,
      circuitState: getCircuitBreakerStatus(serviceId)?.state,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    recordHealthCheck(serviceId, false, Date.now() - startTime, errorMessage);

    const isCircuitOpen =
      errorMessage.includes("Circuit breaker") && errorMessage.includes("is open");
    const isRateLimited = errorMessage.includes("rate_limit") || errorMessage.includes("429");
    const isTimeout = errorMessage.includes("timed out") || errorMessage.includes("timeout");

    if (isCircuitOpen || isRateLimited || isTimeout) {
      enterDegradedMode(serviceId, errorMessage);
    }

    if (fallbackFn && config.enableFallback !== false) {
      try {
        const fallbackResult = await fallbackFn();
        logger.info(`[AIServiceResilience] ${serviceId}: Using fallback response`);
        return {
          success: true,
          data: fallbackResult,
          fallback: true,
          error: errorMessage,
          circuitState: getCircuitBreakerStatus(serviceId)?.state,
        };
      } catch (fallbackError) {
        logger.error(`[AIServiceResilience] ${serviceId}: Fallback also failed:`, fallbackError);
      }
    }

    return {
      success: false,
      error: errorMessage,
      fallback: false,
      circuitState: getCircuitBreakerStatus(serviceId)?.state,
    };
  }
}

export async function executeOpenAICall<T>(
  serviceId: string,
  openaiClient: OpenAI,
  callFn: (client: OpenAI) => Promise<T>,
  fallbackFn?: () => T | Promise<T>,
): Promise<AICallResult<T>> {
  return executeAICallWithResilience(serviceId, () => callFn(openaiClient), fallbackFn);
}

export function getAIServiceStatus(serviceId: string): {
  circuitBreaker: CircuitBreakerStatus | null;
  degradationState: ReturnType<typeof getDegradationState>;
  isAvailable: boolean;
} {
  const circuitBreaker = getCircuitBreakerStatus(serviceId);
  const degradationState = getDegradationState(serviceId);

  const isAvailable = circuitBreaker?.isAvailable !== false && degradationState?.mode === "normal";

  return {
    circuitBreaker,
    degradationState,
    isAvailable,
  };
}

export function getAllAIServiceStatuses(): Record<string, ReturnType<typeof getAIServiceStatus>> {
  const statuses: Record<string, ReturnType<typeof getAIServiceStatus>> = {};

  for (const serviceId of Object.keys(AI_SERVICE_CONFIGS)) {
    statuses[serviceId] = getAIServiceStatus(serviceId);
  }

  return statuses;
}

export function resetAIServiceCircuit(serviceId: string): boolean {
  const result = resetCircuitBreaker(serviceId);
  if (result) {
    exitDegradedMode(serviceId);
    logger.info(`[AIServiceResilience] Reset circuit and degradation state for ${serviceId}`);
  }
  return result;
}

export function isAIServiceAvailable(serviceId: string): boolean {
  const status = getAIServiceStatus(serviceId);
  return status.isAvailable;
}

export function createFallbackPolicySuggestion(gapId: string, requirement: string): string {
  return `[AI Unavailable] Manual policy review recommended for ${requirement}. 
  
This suggestion was generated because the AI service is temporarily unavailable. 
Please review the ${gapId} requirement manually and create appropriate policy content 
that addresses the regulatory requirement.

Recommended steps:
1. Review the specific regulatory requirement
2. Check existing policies for similar content
3. Consult with compliance team for guidance
4. Create or update policy documentation`;
}

export function createFallbackEvidence(
  controlId: string,
  controlTitle: string,
): {
  content: string;
  isComplete: boolean;
  strengthAssessment: string;
} {
  return {
    content: `[AI Unavailable] Evidence review pending for ${controlTitle}.

This evidence collection was attempted while the AI service is unavailable.
Manual evidence review is recommended.

Control: ${controlId}
Status: Pending manual review
Generated: ${new Date().toISOString()}`,
    isComplete: false,
    strengthAssessment: "pending_review",
  };
}

export function createFallbackControlSuggestions(): {
  suggestions: any[];
  analysisNotes: string;
} {
  return {
    suggestions: [],
    analysisNotes:
      "[AI Unavailable] Control suggestions could not be generated. The AI service is temporarily unavailable. Please try again later or manually identify relevant controls for your document.",
  };
}

export function createFallbackTemplateSection(
  sectionHeading: string,
  templateName: string,
): {
  content: string;
  guidance: string;
  placeholders: string[];
} {
  return {
    content: `## ${sectionHeading}

[AI Generation Unavailable]

This section requires manual content creation because the AI service is temporarily unavailable.

For ${templateName}, this section should address:
- Purpose and scope relevant to ${sectionHeading}
- Specific requirements and procedures
- Roles and responsibilities
- Compliance considerations

Please complete this section based on your organization's specific requirements.

Effective Date: [Effective Date]
Document Owner: [Document Owner]
Approved By: [Approved By]`,
    guidance: `The AI service was unavailable when generating this section. Please write content for "${sectionHeading}" manually or regenerate when the service is available.`,
    placeholders: ["[Effective Date]", "[Document Owner]", "[Approved By]"],
  };
}

export {
  executeWithCircuitBreaker,
  executeWithCircuitBreakerAndTimeout,
  getCircuitBreakerStatus,
  getAllCircuitBreakers,
};
