import crypto from "crypto";
import fs from "fs";
import path from "path";
import { logger } from "../logger";
import { isProduction } from "./aiModelConfig";

interface SignNowTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token?: string;
  scope?: string;
}

interface SignNowDocumentResponse {
  id: string;
  document_name?: string;
  page_count?: number;
  created?: string;
  updated?: string;
  original_filename?: string;
}

interface SignNowInviteResponse {
  id?: string;
  status?: string;
  result?: string;
}

interface SignNowLinkResponse {
  url: string;
  url_no_signup?: string;
}

interface SignNowDocumentStatus {
  id: string;
  document_name: string;
  page_count: number;
  created: string;
  updated: string;
  field_invites?: Array<{
    id: string;
    status: string;
    email: string;
    role: string;
    updated: string;
  }>;
  signatures?: Array<{
    id: string;
    email: string;
    signature_request_id: string;
    created: string;
  }>;
}

interface SignatoryInput {
  email: string;
  name: string;
  role: string;
  order: number;
}

interface SignNowWebhookPayload {
  event?: string;
  document_id?: string;
  document_name?: string;
  user_id?: string;
  timestamp?: string;
  meta?: Record<string, unknown>;
  [key: string]: unknown;
}

class SignNowService {
  private apiUrl: string;
  private clientId: string;
  private clientSecret: string;
  private username: string;
  private password: string;
  private cachedToken: string | null = null;
  private tokenExpiresAt: number = 0;
  public isMockMode: boolean = false;

  constructor() {
    this.apiUrl = process.env.SIGNNOW_API_URL || "https://api-eval.signnow.com";
    this.clientId = process.env.SIGNNOW_CLIENT_ID || "";
    this.clientSecret = process.env.SIGNNOW_CLIENT_SECRET || "";
    this.username = process.env.SIGNNOW_USERNAME || "";
    this.password = process.env.SIGNNOW_PASSWORD || "";

    if (!this.clientId || !this.clientSecret || !this.username || !this.password) {
      this.isMockMode = true;
      logger.info("=========================================================");
      logger.info("SignNow running in MOCK mode - configure SIGNNOW_USERNAME,");
      logger.info("SIGNNOW_PASSWORD, SIGNNOW_CLIENT_ID, and SIGNNOW_CLIENT_SECRET");
      logger.info("environment variables for live e-signatures.");
      logger.info("All e-signature requests will use demo/sandbox responses.");
      logger.info("=========================================================");
    }
  }

  async getAccessToken(): Promise<string> {
    if (this.isMockMode) {
      return "mock_access_token_sandbox";
    }

    if (this.cachedToken && Date.now() < this.tokenExpiresAt) {
      return this.cachedToken;
    }

    try {
      const basicAuth = Buffer.from(`${this.clientId}:${this.clientSecret}`).toString("base64");

      const response = await fetch(`${this.apiUrl}/oauth2/token`, {
        method: "POST",
        headers: {
          Authorization: `Basic ${basicAuth}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          grant_type: "password",
          username: this.username,
          password: this.password,
        }).toString(),
      });

      if (!response.ok) {
        const errorText = await response.text();
        logger.error(`[SignNow] OAuth token request failed: ${response.status} ${errorText}`);
        if (isProduction()) {
          throw new Error(
            `SignNow authentication failed: ${response.status} — check SIGNNOW credentials`,
          );
        }
        this.isMockMode = true;
        logger.warn("[SignNow] Falling back to MOCK/SANDBOX mode due to authentication failure.");
        return "mock_access_token_sandbox";
      }

      const data = (await response.json()) as SignNowTokenResponse;
      this.cachedToken = data.access_token;
      this.tokenExpiresAt = Date.now() + (data.expires_in - 60) * 1000;
      return data.access_token;
    } catch (error) {
      logger.error("[SignNow] Error acquiring access token:", error);
      if (isProduction()) {
        throw error;
      }
      this.isMockMode = true;
      logger.warn("[SignNow] Falling back to MOCK/SANDBOX mode due to connection error.");
      return "mock_access_token_sandbox";
    }
  }

  async uploadDocument(filePath: string, fileName: string): Promise<{ id: string; mock: boolean }> {
    if (this.isMockMode) {
      const mockId = `mock_doc_${Date.now()}_${crypto.randomBytes(6).toString("hex")}`;
      logger.info(`[SignNow][MOCK] Upload document: ${fileName} -> ${mockId}`);
      return { id: mockId, mock: true };
    }

    const token = await this.getAccessToken();
    const fileBuffer = fs.readFileSync(filePath);
    const blob = new Blob([fileBuffer], { type: "application/pdf" });

    const formData = new FormData();
    formData.append("file", blob, fileName);

    const response = await fetch(`${this.apiUrl}/document`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`[SignNow] Upload document failed: ${response.status} ${errorText}`);
    }

    const data = (await response.json()) as SignNowDocumentResponse;
    return { id: data.id, mock: false };
  }

  async uploadDocumentFromBuffer(
    buffer: Buffer,
    fileName: string,
  ): Promise<{ id: string; mock: boolean }> {
    if (this.isMockMode) {
      const mockId = `mock_doc_${Date.now()}_${crypto.randomBytes(6).toString("hex")}`;
      logger.info(`[SignNow][MOCK] Upload document from buffer: ${fileName} -> ${mockId}`);
      return { id: mockId, mock: true };
    }

    const token = await this.getAccessToken();
    const blob = new Blob([buffer], { type: "application/pdf" });

    const formData = new FormData();
    formData.append("file", blob, fileName);

    const response = await fetch(`${this.apiUrl}/document`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `[SignNow] Upload document from buffer failed: ${response.status} ${errorText}`,
      );
    }

    const data = (await response.json()) as SignNowDocumentResponse;
    return { id: data.id, mock: false };
  }

  async createSigningInvite(
    documentId: string,
    signatories: SignatoryInput[],
  ): Promise<{ id: string; status: string; mock: boolean }> {
    if (this.isMockMode) {
      const mockInviteId = `mock_invite_${Date.now()}_${crypto.randomBytes(6).toString("hex")}`;
      logger.info(
        `[SignNow][MOCK] Create signing invite for doc ${documentId} with ${signatories.length} signatories -> ${mockInviteId}`,
      );
      return { id: mockInviteId, status: "pending", mock: true };
    }

    const token = await this.getAccessToken();

    const toPayload = signatories.map((s) => ({
      email: s.email,
      role_id: "",
      role: s.role,
      order: s.order,
      reassign: "0",
      decline_by_signature: "0",
      reminder: 4,
      expiration_days: 30,
      subject: `Please sign: Document ${documentId}`,
      message: `Dear ${s.name}, please review and sign this document.`,
    }));

    const response = await fetch(`${this.apiUrl}/document/${documentId}/invite`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        to: toPayload,
        from: this.username,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`[SignNow] Create signing invite failed: ${response.status} ${errorText}`);
    }

    const data = (await response.json()) as SignNowInviteResponse;
    return {
      id: data.id || `invite_${documentId}`,
      status: data.status || "pending",
      mock: false,
    };
  }

  async createEmbeddedSigningLink(documentId: string): Promise<{ url: string; mock: boolean }> {
    if (this.isMockMode) {
      const mockUrl = `https://app-eval.signnow.com/webapp/document/${documentId}?mock=true&sandbox=true`;
      logger.info(`[SignNow][MOCK] Create embedded signing link for doc ${documentId}`);
      return { url: mockUrl, mock: true };
    }

    const token = await this.getAccessToken();

    const response = await fetch(`${this.apiUrl}/link`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        document_id: documentId,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `[SignNow] Create embedded signing link failed: ${response.status} ${errorText}`,
      );
    }

    const data = (await response.json()) as SignNowLinkResponse;
    return {
      url: data.url_no_signup || data.url,
      mock: false,
    };
  }

  async getDocumentStatus(
    documentId: string,
  ): Promise<{ status: SignNowDocumentStatus; mock: boolean }> {
    if (this.isMockMode) {
      logger.info(`[SignNow][MOCK] Get document status for ${documentId}`);
      const mockSignedAt = new Date(Date.now() - 60000).toISOString();
      return {
        status: {
          id: documentId,
          document_name: "[Demo Mode] Mock Document",
          page_count: 3,
          created: new Date(Date.now() - 86400000).toISOString(),
          updated: new Date().toISOString(),
          field_invites: [
            {
              id: `mock_invite_${documentId.slice(-6)}`,
              status: "pending",
              email: "signer@example.com",
              role: "signer",
              updated: new Date().toISOString(),
            },
          ],
          signatures: [],
        },
        mock: true,
      };
    }

    const token = await this.getAccessToken();

    const response = await fetch(`${this.apiUrl}/document/${documentId}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`[SignNow] Get document status failed: ${response.status} ${errorText}`);
    }

    const data = (await response.json()) as SignNowDocumentStatus;
    return { status: data, mock: false };
  }

  async mockDemoSign(
    documentId: string,
    signerEmail: string,
  ): Promise<{ success: boolean; signatureId: string }> {
    if (!this.isMockMode) {
      throw new Error("Demo signing is only available in mock mode");
    }
    const signatureId = `mock_sig_${Date.now()}_${crypto.randomBytes(6).toString("hex")}`;
    logger.info(
      `[SignNow][MOCK] Demo sign document ${documentId} by ${signerEmail} -> ${signatureId}`,
    );
    return { success: true, signatureId };
  }

  async downloadSignedDocument(documentId: string): Promise<{ buffer: Buffer; mock: boolean }> {
    if (this.isMockMode) {
      logger.info(`[SignNow][MOCK] Download signed document for ${documentId}`);
      const mockContent = `%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] >>\nendobj\n%% [Demo Mode] Signed Document - ${documentId}\n%% This is a mock PDF generated in sandbox mode.\n%%EOF`;
      return { buffer: Buffer.from(mockContent), mock: true };
    }

    const token = await this.getAccessToken();

    const response = await fetch(`${this.apiUrl}/document/${documentId}/download?type=collapsed`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`[SignNow] Download signed document failed: ${response.status} ${errorText}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    return { buffer: Buffer.from(arrayBuffer), mock: false };
  }

  verifyWebhookPayload(payload: SignNowWebhookPayload): {
    valid: boolean;
    event?: string;
    documentId?: string;
  } {
    if (!payload || typeof payload !== "object") {
      return { valid: false };
    }

    const event = payload.event;
    const documentId = payload.document_id;

    if (!event || !documentId) {
      return { valid: false };
    }

    return {
      valid: true,
      event,
      documentId,
    };
  }

  async registerWebhook(
    eventType: string,
    callbackUrl: string,
  ): Promise<{ id: string; mock: boolean }> {
    if (this.isMockMode) {
      const mockWebhookId = `mock_webhook_${Date.now()}`;
      logger.info(
        `[SignNow][MOCK] Register webhook: ${eventType} -> ${callbackUrl} -> ${mockWebhookId}`,
      );
      return { id: mockWebhookId, mock: true };
    }

    const token = await this.getAccessToken();

    const response = await fetch(`${this.apiUrl}/api/v2/events`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        event: eventType,
        entity_id: "all",
        action: "callback",
        attributes: {
          callback: callbackUrl,
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`[SignNow] Register webhook failed: ${response.status} ${errorText}`);
    }

    const data = (await response.json()) as { id: string };
    return { id: data.id, mock: false };
  }
}

export const signNowService = new SignNowService();
