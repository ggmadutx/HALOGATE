import axios from "axios";
import { logger } from "../logger";

interface KYCResult {
  success: boolean;
  sessionId?: string;
  status?: "pending" | "processing" | "approved" | "rejected";
  matchScore?: number;
  error?: string;
  details?: any;
}

interface LivenessCheckResult {
  success: boolean;
  verified: boolean;
  matchScore?: number;
  confidence?: number;
  error?: string;
}

interface DocumentVerificationResult {
  success: boolean;
  verified: boolean;
  documentType?: string;
  documentNumber?: string;
  expiryDate?: string;
  issueCountry?: string;
  error?: string;
}

type KYCProvider = "onfido" | "jumio" | "mock";

class KYCService {
  private provider: KYCProvider;
  private apiKey: string;
  private apiUrl: string;
  private isConfigured: boolean;

  constructor() {
    // Determine which KYC provider to use
    const onfidoKey = process.env.ONFIDO_API_KEY;
    const jumioKey = process.env.JUMIO_API_KEY;

    if (onfidoKey) {
      this.provider = "onfido";
      this.apiKey = onfidoKey;
      this.apiUrl = process.env.ONFIDO_API_URL || "https://api.onfido.com/v3";
      this.isConfigured = true;
      logger.info("✓ KYC service initialized with Onfido");
    } else if (jumioKey) {
      this.provider = "jumio";
      this.apiKey = jumioKey;
      this.apiUrl = process.env.JUMIO_API_URL || "https://api.jumio.com/api/v4";
      this.isConfigured = true;
      logger.info("✓ KYC service initialized with Jumio");
    } else {
      this.provider = "mock";
      this.apiKey = "";
      this.apiUrl = "";
      this.isConfigured = false;
      logger.info(
        "ℹ️  KYC verification: Available in Enterprise tier with Onfido/Jumio integration",
      );
    }
  }

  /**
   * Create a KYC verification session
   */
  async createVerificationSession(
    applicantId: string,
    options: {
      includeDocumentVerification?: boolean;
      includeLivenessCheck?: boolean;
      webhookUrl?: string;
    } = {},
  ): Promise<KYCResult> {
    if (!this.isConfigured) {
      return {
        success: false,
        error:
          "KYC provider not configured. Set ONFIDO_API_KEY or JUMIO_API_KEY to enable live verification.",
      };
    }

    try {
      if (this.provider === "onfido") {
        return await this.createOnfidoSession(applicantId, options);
      } else if (this.provider === "jumio") {
        return await this.createJumioSession(applicantId, options);
      }
    } catch (error: any) {
      logger.error("Failed to create KYC session:", error.message);
      return {
        success: false,
        error: error.message,
      };
    }

    return {
      success: false,
      error: "Unsupported KYC provider",
    };
  }

  /**
   * Check liveness verification result
   */
  async checkLivenessSession(sessionId: string): Promise<LivenessCheckResult> {
    if (!this.isConfigured) {
      return {
        success: false,
        verified: false,
        error:
          "KYC provider not configured. Set ONFIDO_API_KEY or JUMIO_API_KEY to enable live verification.",
      };
    }

    try {
      if (this.provider === "onfido") {
        return await this.checkOnfidoLiveness(sessionId);
      } else if (this.provider === "jumio") {
        return await this.checkJumioLiveness(sessionId);
      }
    } catch (error: any) {
      logger.error("Failed to check liveness:", error.message);
      return {
        success: false,
        verified: false,
        error: error.message,
      };
    }

    return {
      success: false,
      verified: false,
      error: "Unsupported KYC provider",
    };
  }

  /**
   * Verify identity document
   */
  async verifyDocument(sessionId: string): Promise<DocumentVerificationResult> {
    if (!this.isConfigured) {
      return {
        success: false,
        verified: false,
        error:
          "KYC provider not configured. Set ONFIDO_API_KEY or JUMIO_API_KEY to enable live verification.",
      };
    }

    try {
      if (this.provider === "onfido") {
        return await this.verifyOnfidoDocument(sessionId);
      } else if (this.provider === "jumio") {
        return await this.verifyJumioDocument(sessionId);
      }
    } catch (error: any) {
      logger.error("Failed to verify document:", error.message);
      return {
        success: false,
        verified: false,
        error: error.message,
      };
    }

    return {
      success: false,
      verified: false,
      error: "Unsupported KYC provider",
    };
  }

  /**
   * Get KYC check status
   */
  async getCheckStatus(checkId: string): Promise<KYCResult> {
    if (!this.isConfigured) {
      return {
        success: false,
        error:
          "KYC provider not configured. Set ONFIDO_API_KEY or JUMIO_API_KEY to enable live verification.",
      };
    }

    try {
      if (this.provider === "onfido") {
        const response = await axios.get(`${this.apiUrl}/checks/${checkId}`, {
          headers: {
            Authorization: `Token token=${this.apiKey}`,
            "Content-Type": "application/json",
          },
        });

        return {
          success: true,
          sessionId: checkId,
          status: this.mapOnfidoStatus(response.data.status),
          details: response.data,
        };
      } else if (this.provider === "jumio") {
        const response = await axios.get(`${this.apiUrl}/workflow-executions/${checkId}`, {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            "Content-Type": "application/json",
          },
        });

        return {
          success: true,
          sessionId: checkId,
          status: this.mapJumioStatus(response.data.status),
          details: response.data,
        };
      }
    } catch (error: any) {
      logger.error("Failed to get check status:", error.message);
      return {
        success: false,
        error: error.message,
      };
    }

    return {
      success: false,
      error: "Unsupported KYC provider",
    };
  }

  // ==================== Onfido Implementation ====================

  private async createOnfidoSession(applicantId: string, options: any): Promise<KYCResult> {
    const response = await axios.post(
      `${this.apiUrl}/checks`,
      {
        applicant_id: applicantId,
        report_names: [
          options.includeDocumentVerification ? "document" : null,
          options.includeLivenessCheck ? "facial_similarity_photo" : null,
        ].filter(Boolean),
        webhook_url: options.webhookUrl,
      },
      {
        headers: {
          Authorization: `Token token=${this.apiKey}`,
          "Content-Type": "application/json",
        },
      },
    );

    return {
      success: true,
      sessionId: response.data.id,
      status: "pending",
    };
  }

  private async checkOnfidoLiveness(sessionId: string): Promise<LivenessCheckResult> {
    const response = await axios.get(`${this.apiUrl}/checks/${sessionId}`, {
      headers: {
        Authorization: `Token token=${this.apiKey}`,
        "Content-Type": "application/json",
      },
    });

    const result = response.data.results?.facial_similarity_photo;
    if (!result) {
      return {
        success: false,
        verified: false,
        error: "Liveness check not found",
      };
    }

    return {
      success: true,
      verified: result.result === "clear",
      matchScore: result.breakdown?.face_comparison?.score || 0,
      confidence: result.breakdown?.visual_authenticity?.score || 0,
    };
  }

  private async verifyOnfidoDocument(sessionId: string): Promise<DocumentVerificationResult> {
    const response = await axios.get(`${this.apiUrl}/checks/${sessionId}`, {
      headers: {
        Authorization: `Token token=${this.apiKey}`,
        "Content-Type": "application/json",
      },
    });

    const result = response.data.results?.document;
    if (!result) {
      return {
        success: false,
        verified: false,
        error: "Document verification not found",
      };
    }

    return {
      success: true,
      verified: result.result === "clear",
      documentType: result.breakdown?.data_extraction?.document_type || "unknown",
      documentNumber: result.breakdown?.data_extraction?.document_number,
      expiryDate: result.breakdown?.data_extraction?.expiry_date,
      issueCountry: result.breakdown?.data_extraction?.issuing_country,
    };
  }

  private mapOnfidoStatus(status: string): "pending" | "processing" | "approved" | "rejected" {
    switch (status) {
      case "in_progress":
        return "processing";
      case "complete":
        return "approved";
      case "withdrawn":
      case "paused":
      case "reopened":
        return "rejected";
      default:
        return "pending";
    }
  }

  // ==================== Jumio Implementation ====================

  private async createJumioSession(applicantId: string, options: any): Promise<KYCResult> {
    const response = await axios.post(
      `${this.apiUrl}/workflow-executions`,
      {
        customerInternalReference: applicantId,
        workflowDefinition: {
          key: "DEFAULT",
          credentials: [
            options.includeDocumentVerification
              ? { category: "ID", type: { values: ["DRIVING_LICENSE", "PASSPORT", "ID_CARD"] } }
              : null,
            options.includeLivenessCheck ? { category: "SELFIE" } : null,
          ].filter(Boolean),
        },
        callbackUrl: options.webhookUrl,
      },
      {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
          "User-Agent": "HaloGate/1.0",
        },
      },
    );

    return {
      success: true,
      sessionId: response.data.workflowExecution.id,
      status: "pending",
    };
  }

  private async checkJumioLiveness(sessionId: string): Promise<LivenessCheckResult> {
    const response = await axios.get(`${this.apiUrl}/workflow-executions/${sessionId}`, {
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
    });

    const selfieCheck = response.data.credentials?.find((c: any) => c.category === "SELFIE");
    if (!selfieCheck) {
      return {
        success: false,
        verified: false,
        error: "Liveness check not found",
      };
    }

    return {
      success: true,
      verified: selfieCheck.validity === "VALID",
      matchScore: selfieCheck.similarityDecision?.similarity || 0,
    };
  }

  private async verifyJumioDocument(sessionId: string): Promise<DocumentVerificationResult> {
    const response = await axios.get(`${this.apiUrl}/workflow-executions/${sessionId}`, {
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
    });

    const idCheck = response.data.credentials?.find((c: any) => c.category === "ID");
    if (!idCheck) {
      return {
        success: false,
        verified: false,
        error: "Document verification not found",
      };
    }

    return {
      success: true,
      verified: idCheck.validity === "VALID",
      documentType: idCheck.type || "unknown",
      documentNumber: idCheck.extractedData?.documentNumber,
      expiryDate: idCheck.extractedData?.expiryDate,
      issueCountry: idCheck.extractedData?.issuingCountry,
    };
  }

  private mapJumioStatus(status: string): "pending" | "processing" | "approved" | "rejected" {
    switch (status) {
      case "PROCESSED":
        return "approved";
      case "FAILED":
      case "EXPIRED":
        return "rejected";
      case "INITIATED":
        return "processing";
      default:
        return "pending";
    }
  }

  // ==================== Mock Implementation ====================

  private mockCreateSession(applicantId: string): Promise<KYCResult> {
    logger.info(`📋 Mock KYC session created for applicant: ${applicantId}`);
    return Promise.resolve({
      success: true,
      sessionId: `mock-session-${Date.now()}`,
      status: "pending",
    });
  }

  private mockLivenessCheck(sessionId: string): Promise<LivenessCheckResult> {
    logger.info(`👤 Mock liveness check for session: ${sessionId}`);
    // Simulate high match score
    return Promise.resolve({
      success: true,
      verified: true,
      matchScore: 95,
      confidence: 98,
    });
  }

  private mockDocumentVerification(sessionId: string): Promise<DocumentVerificationResult> {
    logger.info(`📄 Mock document verification for session: ${sessionId}`);
    return Promise.resolve({
      success: true,
      verified: true,
      documentType: "passport",
      documentNumber: "DEMO-DOC-001",
      expiryDate: "2030-12-31",
      issueCountry: "US",
    });
  }

  private mockGetStatus(checkId: string): Promise<KYCResult> {
    logger.info(`📊 Mock status check for: ${checkId}`);
    return Promise.resolve({
      success: true,
      sessionId: checkId,
      status: "approved",
      matchScore: 95,
    });
  }

  /**
   * Check if KYC service is configured
   */
  isEnabled(): boolean {
    return this.isConfigured;
  }

  /**
   * Get current provider
   */
  getProvider(): KYCProvider {
    return this.provider;
  }
}

// Singleton instance
export const kycService = new KYCService();

export default kycService;
