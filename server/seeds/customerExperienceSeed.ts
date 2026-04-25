import { db } from "../db";
import {
  platformStatusServices,
  platformIncidents,
  platformMaintenance,
  releaseNotes,
} from "@shared/schema";
import { logger } from "../logger";
import { sql } from "drizzle-orm";

export async function seedCustomerExperienceData(): Promise<void> {
  try {
    const existingServices = await db
      .select({ id: platformStatusServices.id })
      .from(platformStatusServices)
      .limit(1);
    if (existingServices.length > 0) {
      logger.info("[Seed] Customer experience data already seeded, skipping");
      return;
    }

    logger.info("[Seed] Seeding customer experience data...");

    await db.insert(platformStatusServices).values([
      {
        serviceName: "Core Platform",
        serviceGroup: "core",
        status: "operational",
        statusMessage: "All systems operational",
        latencyMs: 45,
        uptimePercent: "99.99",
        displayOrder: 1,
      },
      {
        serviceName: "Authentication & SSO",
        serviceGroup: "core",
        status: "operational",
        statusMessage: "All systems operational",
        latencyMs: 32,
        uptimePercent: "99.99",
        displayOrder: 2,
      },
      {
        serviceName: "Compliance Engine",
        serviceGroup: "core",
        status: "operational",
        statusMessage: "Processing normally",
        latencyMs: 78,
        uptimePercent: "99.97",
        displayOrder: 3,
      },
      {
        serviceName: "Evidence Collection",
        serviceGroup: "automation",
        status: "operational",
        statusMessage: "All collectors active",
        latencyMs: 120,
        uptimePercent: "99.95",
        displayOrder: 4,
      },
      {
        serviceName: "Blockchain Anchoring",
        serviceGroup: "blockchain",
        status: "operational",
        statusMessage: "Sepolia testnet connected",
        latencyMs: 2100,
        uptimePercent: "99.90",
        displayOrder: 5,
      },
      {
        serviceName: "Report Generation",
        serviceGroup: "automation",
        status: "operational",
        statusMessage: "Queue healthy",
        latencyMs: 250,
        uptimePercent: "99.98",
        displayOrder: 6,
      },
      {
        serviceName: "API Gateway",
        serviceGroup: "infrastructure",
        status: "operational",
        statusMessage: "All endpoints responsive",
        latencyMs: 18,
        uptimePercent: "99.99",
        displayOrder: 7,
      },
      {
        serviceName: "Email Notifications",
        serviceGroup: "infrastructure",
        status: "operational",
        statusMessage: "Delivery rate 99.8%",
        latencyMs: 150,
        uptimePercent: "99.96",
        displayOrder: 8,
      },
      {
        serviceName: "Document Processing",
        serviceGroup: "automation",
        status: "operational",
        statusMessage: "OCR and extraction active",
        latencyMs: 340,
        uptimePercent: "99.94",
        displayOrder: 9,
      },
      {
        serviceName: "AI Analysis Engine",
        serviceGroup: "ai",
        status: "operational",
        statusMessage: "Models loaded and responsive",
        latencyMs: 420,
        uptimePercent: "99.92",
        displayOrder: 10,
      },
    ]);

    const resolvedDate1 = new Date();
    resolvedDate1.setDate(resolvedDate1.getDate() - 12);
    const resolvedDate2 = new Date();
    resolvedDate2.setDate(resolvedDate2.getDate() - 5);

    const incidentStart1 = new Date(resolvedDate1);
    incidentStart1.setHours(incidentStart1.getHours() - 2);

    const incidentStart2 = new Date(resolvedDate2);
    incidentStart2.setHours(incidentStart2.getHours() - 1);

    await db.insert(platformIncidents).values([
      {
        title: "Elevated API Latency",
        description:
          "Some API endpoints experienced higher than normal response times due to a database connection pool issue.",
        status: "resolved",
        impact: "minor",
        affectedServices: ["API Gateway", "Core Platform"],
        updates: [
          {
            timestamp: incidentStart1.toISOString(),
            message: "We are investigating reports of elevated API latency.",
            status: "investigating",
          },
          {
            timestamp: new Date(incidentStart1.getTime() + 30 * 60000).toISOString(),
            message:
              "Issue identified as database connection pool exhaustion. Increasing pool size.",
            status: "identified",
          },
          {
            timestamp: resolvedDate1.toISOString(),
            message:
              "Connection pool expanded and latency has returned to normal levels. Monitoring.",
            status: "resolved",
          },
        ],
        startedAt: incidentStart1,
        resolvedAt: resolvedDate1,
      },
      {
        title: "Blockchain Anchoring Delays",
        description:
          "Ethereum Sepolia testnet congestion caused temporary delays in evidence anchoring transactions.",
        status: "resolved",
        impact: "minor",
        affectedServices: ["Blockchain Anchoring"],
        updates: [
          {
            timestamp: incidentStart2.toISOString(),
            message: "Detecting delays in blockchain transaction confirmations.",
            status: "investigating",
          },
          {
            timestamp: new Date(incidentStart2.getTime() + 45 * 60000).toISOString(),
            message:
              "Sepolia testnet experiencing congestion. Transactions queued and will be processed when network recovers.",
            status: "identified",
          },
          {
            timestamp: resolvedDate2.toISOString(),
            message: "Network congestion resolved. All queued transactions have been confirmed.",
            status: "resolved",
          },
        ],
        startedAt: incidentStart2,
        resolvedAt: resolvedDate2,
      },
    ]);

    const maintenanceStart = new Date();
    maintenanceStart.setDate(maintenanceStart.getDate() + 7);
    maintenanceStart.setHours(2, 0, 0, 0);

    const maintenanceEnd = new Date(maintenanceStart);
    maintenanceEnd.setHours(4, 0, 0, 0);

    await db.insert(platformMaintenance).values([
      {
        title: "Scheduled Database Optimization",
        description:
          "Routine database maintenance including index optimization and vacuum operations. Expect brief periods of degraded performance during the maintenance window.",
        status: "scheduled",
        affectedServices: ["Core Platform", "Compliance Engine"],
        scheduledStart: maintenanceStart,
        scheduledEnd: maintenanceEnd,
      },
    ]);

    const now = new Date();
    await db.insert(releaseNotes).values([
      {
        title: "SAML SSO Enterprise Authentication",
        summary:
          "Production-ready SAML 2.0 Single Sign-On with xml-crypto signature verification, wrapping attack protection, and C14N canonicalization.",
        content:
          "We've shipped enterprise-grade SAML 2.0 SSO authentication with production-ready security:\n\n- **XML Signature Verification**: Uses xml-crypto with DOM-based certificate discovery\n- **Wrapping Attack Protection**: Validates Reference URIs to prevent XML signature wrapping attacks\n- **C14N Canonicalization**: Proper XML canonicalization for reliable signature verification\n- **Multi-IdP Support**: Connect multiple identity providers per organization\n\nThis enables seamless integration with corporate identity providers like Okta, Azure AD, and OneLogin.",
        category: "feature",
        version: "2.8.0",
        tags: ["security", "enterprise", "sso"],
        isPinned: true,
        releasedAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      },
      {
        title: "Platform Status Dashboard",
        summary:
          "Real-time visibility into platform health, service status, and incident history for complete operational transparency.",
        content:
          "Customers can now monitor the health and availability of all Halogate platform services in real-time:\n\n- **Service Health Monitoring**: Track status of 10+ platform services across core, automation, blockchain, and AI\n- **Incident Timeline**: View current and past incidents with detailed update history\n- **Maintenance Schedules**: Stay informed about upcoming planned maintenance\n- **Overall Status Summary**: Quick view of system-wide operational health\n\nAccess the Platform Status page from the main navigation.",
        category: "feature",
        version: "2.8.0",
        tags: ["transparency", "monitoring"],
        releasedAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
      },
      {
        title: "MiCA & DORA Compliance Automation",
        summary:
          "Automated compliance workflows for Markets in Crypto-Assets (MiCA) and Digital Operational Resilience Act (DORA) regulations.",
        content:
          "Expanded regulatory coverage now includes full MiCA and DORA compliance automation:\n\n- **MiCA Whitepaper Management**: Generate and manage compliant crypto-asset whitepapers\n- **DORA ICT Controls**: Automated ICT risk management and incident reporting\n- **Regulatory Mapping**: Cross-reference controls across MiCA, DORA, and existing frameworks\n- **Evidence Generation**: Automated evidence collection aligned to MiCA/DORA requirements",
        category: "feature",
        version: "2.7.0",
        tags: ["regulatory", "mica", "dora", "web3"],
        releasedAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
      },
      {
        title: "Evidence Chain Integrity with Blockchain Anchoring",
        summary:
          "Cryptographic proof of evidence integrity using blockchain-anchored hash verification for audit-ready compliance.",
        content:
          "All compliance evidence now benefits from tamper-proof integrity verification:\n\n- **Hash Verification**: SHA-256 content hashing with chain-of-custody tracking\n- **Blockchain Anchoring**: Evidence hashes anchored to Ethereum for immutable proof\n- **Integrity Dashboard**: Visual verification status for all evidence items\n- **Audit Trail**: Complete chain of custody from collection through anchoring",
        category: "improvement",
        version: "2.6.0",
        tags: ["blockchain", "security", "evidence"],
        releasedAt: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000),
      },
      {
        title: "ISO 27001:2022 Gap Analysis & Controls Library",
        summary:
          "Complete ISO 27001:2022 control library with automated gap analysis, remediation tracking, and audit evidence mapping.",
        content:
          "Full ISO 27001:2022 compliance support is now available:\n\n- **Controls Library**: All 93 controls mapped with implementation guidance\n- **Gap Analysis**: Automated assessment of current compliance posture\n- **Remediation Tracking**: Prioritized task lists with deadline management\n- **Evidence Mapping**: Link existing evidence to specific control requirements\n- **Statement of Applicability**: Auto-generated SoA with justifications",
        category: "feature",
        version: "2.5.0",
        tags: ["iso27001", "compliance", "audit"],
        releasedAt: new Date(now.getTime() - 21 * 24 * 60 * 60 * 1000),
      },
      {
        title: "Performance Optimization & Memory Improvements",
        summary:
          "Significant performance improvements reducing memory usage by 40% and improving API response times across the platform.",
        content:
          "Backend infrastructure improvements for better reliability:\n\n- **Memory Optimization**: Reduced baseline memory usage by 40%\n- **Query Optimization**: Faster database queries with improved indexing\n- **Connection Pooling**: Enhanced database connection management\n- **Caching Layer**: Intelligent caching for frequently accessed compliance data",
        category: "improvement",
        version: "2.4.1",
        tags: ["performance", "infrastructure"],
        releasedAt: new Date(now.getTime() - 28 * 24 * 60 * 60 * 1000),
      },
      {
        title: "Multi-Chain Network Support",
        summary:
          "Extended blockchain support to include Polygon, Base, and Ethereum mainnet for compliance evidence anchoring.",
        content:
          "Blockchain anchoring now supports multiple networks:\n\n- **Polygon Mainnet**: Lower-cost anchoring with faster confirmations\n- **Base Mainnet**: Coinbase L2 support for enterprise clients\n- **Ethereum Mainnet**: Production-grade anchoring for highest assurance\n- **Network Selector**: Choose the optimal chain per compliance requirement",
        category: "feature",
        version: "2.4.0",
        tags: ["blockchain", "multi-chain"],
        releasedAt: new Date(now.getTime() - 35 * 24 * 60 * 60 * 1000),
      },
    ]);

    logger.info("[Seed] Customer experience data seeded successfully");
  } catch (error) {
    logger.error("[Seed] Failed to seed customer experience data:", error);
  }
}
