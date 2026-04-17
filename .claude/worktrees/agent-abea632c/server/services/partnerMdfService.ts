/**
 * Partner MDF (Marketing Development Funds) Service
 * Handles MDF request submission, approval, completion, and reimbursement
 */

import { db } from "../db";
import { eq, and, desc, sql } from "drizzle-orm";
import {
  partnerMdfRequests,
  resellerPartners,
  resellerManagedClients,
  users,
} from "@shared/schema";
import type {
  PartnerMdfRequest,
  InsertPartnerMdfRequest,
} from "@shared/schema-partner-extensions";
import { sendEmail } from "./emailService";
import { nanoid } from "nanoid";

// ============================================================================
// TYPES
// ============================================================================

interface CreateMdfRequestInput {
  partnerId: string;
  requestTitle: string;
  activityCategory: string;
  activityDescription: string;
  expectedOutcomes?: string;
  requestedAmount: number;
  activityStartDate?: Date;
  activityEndDate?: Date;
  supportingDocuments?: {
    quotes: string[];
    proposals: string[];
    contracts: string[];
  };
}

interface ApproveMdfRequestInput {
  requestId: string;
  reviewedBy: string; // Admin user ID
  approvalNotes?: string;
}

interface RejectMdfRequestInput {
  requestId: string;
  reviewedBy: string;
  rejectionReason: string;
}

interface CompleteMdfRequestInput {
  requestId: string;
  proofOfCompletion: {
    receipts: string[];
    eventPhotos: string[];
    campaignReports: string[];
    leadData: string[];
  };
  resultsDocumentation: string;
}

interface ReimburseMdfRequestInput {
  requestId: string;
  reimbursementAmount: number;
  reimbursementMethod: string; // wire, ach, credit
  reimbursementDate: Date;
}

// ============================================================================
// MDF BUDGET CALCULATION
// ============================================================================

/**
 * Calculate MDF budget for partner based on tier and ARR
 */
export async function calculatePartnerMdfBudget(partnerId: string): Promise<{
  annualMdfBudget: number;
  ytdAllocated: number;
  ytdReimbursed: number;
  availableBudget: number;
  mdfRate: number;
}> {
  // Get partner details
  const partner = await db
    .select()
    .from(resellerPartners)
    .where(eq(resellerPartners.id, partnerId))
    .limit(1);

  if (!partner.length) {
    throw new Error("Partner not found");
  }

  const partnerData = partner[0];

  // MDF rates by tier
  const mdfRates: Record<string, number> = {
    registered: 0.0, // 0%
    silver: 0.02,    // 2%
    gold: 0.03,      // 3%
    platinum: 0.05,  // 5%
  };

  const mdfRate = mdfRates[partnerData.tier] || 0;

  const clientRevenue = await db
    .select({ monthlyFee: resellerManagedClients.monthlyFee })
    .from(resellerManagedClients)
    .where(
      and(
        eq(resellerManagedClients.resellerId, partnerId),
        eq(resellerManagedClients.status, "active")
      )
    );

  const totalMonthlyRevenue = clientRevenue.reduce(
    (sum, client) => sum + (client.monthlyFee || 0),
    0
  );
  const annualARR = totalMonthlyRevenue > 0 ? totalMonthlyRevenue * 12 : (partnerData.totalRevenue || 0);

  const annualMdfBudget = annualARR * mdfRate;

  // Calculate YTD allocated (approved + completed requests)
  const currentYear = new Date().getFullYear();
  const allocatedRequests = await db
    .select({ amount: partnerMdfRequests.requestedAmount })
    .from(partnerMdfRequests)
    .where(
      and(
        eq(partnerMdfRequests.partnerId, partnerId),
        sql`EXTRACT(YEAR FROM ${partnerMdfRequests.submittedAt}) = ${currentYear}`,
        sql`${partnerMdfRequests.status} IN ('approved', 'completed')`
      )
    );

  const ytdAllocated = allocatedRequests.reduce(
    (sum, req) => sum + Number(req.amount || 0),
    0
  );

  // Calculate YTD reimbursed
  const reimbursedRequests = await db
    .select({ amount: partnerMdfRequests.reimbursementAmount })
    .from(partnerMdfRequests)
    .where(
      and(
        eq(partnerMdfRequests.partnerId, partnerId),
        sql`EXTRACT(YEAR FROM ${partnerMdfRequests.submittedAt}) = ${currentYear}`,
        eq(partnerMdfRequests.status, "completed"),
        sql`${partnerMdfRequests.reimbursementAmount} IS NOT NULL`
      )
    );

  const ytdReimbursed = reimbursedRequests.reduce(
    (sum, req) => sum + Number(req.amount || 0),
    0
  );

  const availableBudget = annualMdfBudget - ytdAllocated;

  return {
    annualMdfBudget,
    ytdAllocated,
    ytdReimbursed,
    availableBudget,
    mdfRate,
  };
}

// ============================================================================
// CREATE MDF REQUEST
// ============================================================================

export async function createMdfRequest(
  input: CreateMdfRequestInput
): Promise<PartnerMdfRequest> {
  // Get partner details
  const partner = await db
    .select()
    .from(resellerPartners)
    .where(eq(resellerPartners.id, input.partnerId))
    .limit(1);

  if (!partner.length) {
    throw new Error("Partner not found");
  }

  // Check budget availability
  const budget = await calculatePartnerMdfBudget(input.partnerId);

  if (input.requestedAmount > budget.availableBudget) {
    throw new Error(
      `Requested amount ($${input.requestedAmount}) exceeds available MDF budget ($${budget.availableBudget})`
    );
  }

  // Create request
  const [request] = await db
    .insert(partnerMdfRequests)
    .values({
      id: nanoid(),
      partnerId: input.partnerId,
      partnerCode: partner[0].partnerCode,
      requestTitle: input.requestTitle,
      activityCategory: input.activityCategory as any,
      activityDescription: input.activityDescription,
      expectedOutcomes: input.expectedOutcomes,
      requestedAmount: String(input.requestedAmount),
      activityStartDate: input.activityStartDate?.toISOString().split("T")[0] as any,
      activityEndDate: input.activityEndDate?.toISOString().split("T")[0] as any,
      supportingDocuments: input.supportingDocuments,
      status: "submitted",
      submittedAt: new Date(),
    })
    .returning();

  // Send notification email to partner
  await sendMdfSubmittedEmail(partner[0], request);

  // Send notification to admin
  await sendMdfAdminNotificationEmail(partner[0], request);

  return request;
}

// ============================================================================
// APPROVE MDF REQUEST
// ============================================================================

export async function approveMdfRequest(
  input: ApproveMdfRequestInput
): Promise<PartnerMdfRequest> {
  // Get request
  const requests = await db
    .select()
    .from(partnerMdfRequests)
    .where(eq(partnerMdfRequests.id, input.requestId))
    .limit(1);

  if (!requests.length) {
    throw new Error("MDF request not found");
  }

  const request = requests[0];

  if (request.status !== "submitted" && request.status !== "under_review") {
    throw new Error(`Cannot approve request with status: ${request.status}`);
  }

  // Update request
  const [updatedRequest] = await db
    .update(partnerMdfRequests)
    .set({
      status: "approved",
      reviewedAt: new Date(),
      reviewedBy: input.reviewedBy,
      approvalNotes: input.approvalNotes,
      updatedAt: new Date(),
    })
    .where(eq(partnerMdfRequests.id, input.requestId))
    .returning();

  // Get partner details
  const partner = await db
    .select()
    .from(resellerPartners)
    .where(eq(resellerPartners.id, request.partnerId))
    .limit(1);

  if (partner.length) {
    // Send approval email
    await sendMdfApprovedEmail(partner[0], updatedRequest);
  }

  return updatedRequest;
}

// ============================================================================
// REJECT MDF REQUEST
// ============================================================================

export async function rejectMdfRequest(
  input: RejectMdfRequestInput
): Promise<PartnerMdfRequest> {
  const [updatedRequest] = await db
    .update(partnerMdfRequests)
    .set({
      status: "rejected",
      reviewedAt: new Date(),
      reviewedBy: input.reviewedBy,
      rejectionReason: input.rejectionReason,
      updatedAt: new Date(),
    })
    .where(eq(partnerMdfRequests.id, input.requestId))
    .returning();

  // Get partner and send rejection email
  const partner = await db
    .select()
    .from(resellerPartners)
    .where(eq(resellerPartners.id, updatedRequest.partnerId))
    .limit(1);

  if (partner.length) {
    await sendMdfRejectedEmail(partner[0], updatedRequest);
  }

  return updatedRequest;
}

// ============================================================================
// COMPLETE MDF REQUEST (Partner submits completion)
// ============================================================================

export async function completeMdfRequest(
  input: CompleteMdfRequestInput
): Promise<PartnerMdfRequest> {
  const [updatedRequest] = await db
    .update(partnerMdfRequests)
    .set({
      status: "completed",
      completedAt: new Date(),
      proofOfCompletion: input.proofOfCompletion,
      resultsDocumentation: input.resultsDocumentation,
      updatedAt: new Date(),
    })
    .where(eq(partnerMdfRequests.id, input.requestId))
    .returning();

  // Send notification to admin for reimbursement review
  const partner = await db
    .select()
    .from(resellerPartners)
    .where(eq(resellerPartners.id, updatedRequest.partnerId))
    .limit(1);

  if (partner.length) {
    await sendMdfCompletedAdminEmail(partner[0], updatedRequest);
  }

  return updatedRequest;
}

// ============================================================================
// REIMBURSE MDF REQUEST (Admin processes reimbursement)
// ============================================================================

export async function reimburseMdfRequest(
  input: ReimburseMdfRequestInput
): Promise<PartnerMdfRequest> {
  const [updatedRequest] = await db
    .update(partnerMdfRequests)
    .set({
      reimbursementAmount: String(input.reimbursementAmount),
      reimbursementMethod: input.reimbursementMethod,
      reimbursementDate: input.reimbursementDate,
      updatedAt: new Date(),
    })
    .where(eq(partnerMdfRequests.id, input.requestId))
    .returning();

  // Send reimbursement confirmation email
  const partner = await db
    .select()
    .from(resellerPartners)
    .where(eq(resellerPartners.id, updatedRequest.partnerId))
    .limit(1);

  if (partner.length) {
    await sendMdfReimbursedEmail(partner[0], updatedRequest);
  }

  return updatedRequest;
}

// ============================================================================
// GET MDF REQUESTS
// ============================================================================

export async function getMdfRequestsByPartner(
  partnerId: string
): Promise<PartnerMdfRequest[]> {
  return await db
    .select()
    .from(partnerMdfRequests)
    .where(eq(partnerMdfRequests.partnerId, partnerId))
    .orderBy(desc(partnerMdfRequests.submittedAt));
}

export async function getAllMdfRequests(
  filters?: {
    status?: string;
    partnerId?: string;
  }
): Promise<PartnerMdfRequest[]> {
  let query = db.select().from(partnerMdfRequests);

  const conditions = [];
  if (filters?.status) {
    conditions.push(eq(partnerMdfRequests.status, filters.status as any));
  }
  if (filters?.partnerId) {
    conditions.push(eq(partnerMdfRequests.partnerId, filters.partnerId));
  }

  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as any;
  }

  return await query.orderBy(desc(partnerMdfRequests.submittedAt));
}

// ============================================================================
// EMAIL FUNCTIONS
// ============================================================================

async function sendMdfSubmittedEmail(partner: any, request: PartnerMdfRequest) {
  await sendEmail({
    to: partner.contactEmail,
    subject: "Your MDF request has been submitted",
    html: `
      <h2>MDF Request Submitted</h2>
      <p>Hi ${partner.contactName},</p>
      <p>Your MDF request "${request.requestTitle}" has been submitted and is under review.</p>

      <p><strong>Request Details:</strong></p>
      <ul>
        <li>Amount Requested: $${request.requestedAmount}</li>
        <li>Activity: ${request.activityCategory}</li>
        <li>Start Date: ${request.activityStartDate || "TBD"}</li>
      </ul>

      <p>We'll review your request within 24-72 hours and notify you of the decision.</p>

      <p>View Request: <a href="https://app.halogate.io/partners/mdf">Partner Portal</a></p>

      <p>Thanks,<br>Halogate Partner Success Team</p>
    `,
  });
}

async function sendMdfAdminNotificationEmail(
  partner: any,
  request: PartnerMdfRequest
) {
  await sendEmail({
    to: "partners@halogate.io", // Admin email
    subject: `New MDF request from ${partner.companyName}`,
    html: `
      <h2>New MDF Request Awaiting Review</h2>

      <p><strong>Partner:</strong> ${partner.companyName} (${partner.tier} tier)</p>
      <p><strong>Request:</strong> ${request.requestTitle}</p>
      <p><strong>Amount:</strong> $${request.requestedAmount}</p>
      <p><strong>Category:</strong> ${request.activityCategory}</p>
      <p><strong>Submitted:</strong> ${request.submittedAt}</p>

      <p><a href="https://app.halogate.io/halogate-admin/mdf-requests/${request.id}">Review Request</a></p>
    `,
  });
}

async function sendMdfApprovedEmail(partner: any, request: PartnerMdfRequest) {
  await sendEmail({
    to: partner.contactEmail,
    subject: "Your MDF request has been approved!",
    html: `
      <h2>MDF Request Approved</h2>
      <p>Hi ${partner.contactName},</p>

      <p>Great news! Your MDF request "${request.requestTitle}" for $${request.requestedAmount} has been approved.</p>

      ${request.approvalNotes ? `<p><strong>Notes:</strong> ${request.approvalNotes}</p>` : ""}

      <p>You can now proceed with the activity. Once completed, please submit proof of completion and results for reimbursement.</p>

      <p><a href="https://app.halogate.io/partners/mdf/${request.id}">View Request</a></p>

      <p>Thanks,<br>Halogate Partner Success Team</p>
    `,
  });
}

async function sendMdfRejectedEmail(partner: any, request: PartnerMdfRequest) {
  await sendEmail({
    to: partner.contactEmail,
    subject: "Your MDF request was not approved",
    html: `
      <h2>MDF Request Not Approved</h2>
      <p>Hi ${partner.contactName},</p>

      <p>Your MDF request "${request.requestTitle}" was not approved at this time.</p>

      <p><strong>Reason:</strong> ${request.rejectionReason}</p>

      <p>If you'd like to revise and resubmit, please feel free to submit a new request addressing the feedback above.</p>

      <p>Questions? Reply to this email or contact your Partner Success Manager.</p>

      <p>Thanks,<br>Halogate Partner Success Team</p>
    `,
  });
}

async function sendMdfCompletedAdminEmail(
  partner: any,
  request: PartnerMdfRequest
) {
  await sendEmail({
    to: "partners@halogate.io",
    subject: `${partner.companyName} completed MDF activity - reimbursement requested`,
    html: `
      <h2>MDF Activity Completed</h2>

      <p>${partner.companyName} has completed their MDF activity and submitted for reimbursement:</p>

      <p><strong>Request:</strong> ${request.requestTitle}</p>
      <p><strong>Approved Amount:</strong> $${request.requestedAmount}</p>
      <p><strong>Activity Date:</strong> ${request.activityStartDate}</p>
      <p><strong>Results:</strong> ${request.resultsDocumentation}</p>

      <p><a href="https://app.halogate.io/halogate-admin/mdf-requests/${request.id}">Review Completion</a></p>
    `,
  });
}

async function sendMdfReimbursedEmail(partner: any, request: PartnerMdfRequest) {
  await sendEmail({
    to: partner.contactEmail,
    subject: "Your MDF reimbursement has been approved",
    html: `
      <h2>MDF Reimbursement Approved</h2>
      <p>Hi ${partner.contactName},</p>

      <p>Your MDF reimbursement of $${request.reimbursementAmount} for "${request.requestTitle}" has been approved.</p>

      <p><strong>Payment Method:</strong> ${request.reimbursementMethod}</p>
      <p><strong>Expected Payment Date:</strong> ${request.reimbursementDate}</p>

      <p>You'll receive confirmation once payment has been processed.</p>

      <p>Thanks,<br>Halogate Finance Team</p>
    `,
  });
}

export default {
  calculatePartnerMdfBudget,
  createMdfRequest,
  approveMdfRequest,
  rejectMdfRequest,
  completeMdfRequest,
  reimburseMdfRequest,
  getMdfRequestsByPartner,
  getAllMdfRequests,
};
