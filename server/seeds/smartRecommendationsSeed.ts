import { db } from '../db';
import { smartRecommendations } from '@shared/schema';
import { eq } from 'drizzle-orm';
import { logger } from '../logger';

const ORG_ID = '1';

export async function seedSmartRecommendations(orgProfileId: string = ORG_ID) {
  logger.info('=== Smart Recommendations Seed ===');

  const existing = await db.select().from(smartRecommendations)
    .where(eq(smartRecommendations.orgProfileId, orgProfileId))
    .limit(1);

  if (existing.length > 0) {
    logger.info(`  -> Smart recommendations already seeded for org ${orgProfileId}, skipping`);
    return;
  }

  const recommendations = [
    {
      orgProfileId,
      type: 'compliance_gap' as const,
      priority: 'critical' as const,
      title: 'Complete MiCA Authorization Application',
      description: 'Your MiCA authorization readiness score is below the required threshold. Complete outstanding governance controls and submit documentation to your national competent authority.',
      reason: 'MiCA Article 59 requires authorization before operating as a CASP. Deadline approaching.',
      actionUrl: '/compliance/mica',
      actionLabel: 'View MiCA Dashboard',
    },
    {
      orgProfileId,
      type: 'compliance_gap' as const,
      priority: 'high' as const,
      title: 'Implement DORA ICT Incident Classification',
      description: 'DORA requires a formal ICT-related incident classification scheme. Document classification criteria and map to reporting obligations.',
      reason: 'DORA Article 17 requires all financial entities to define and apply ICT incident classification.',
      actionUrl: '/compliance/dora',
      actionLabel: 'View DORA Dashboard',
    },
    {
      orgProfileId,
      type: 'compliance_gap' as const,
      priority: 'high' as const,
      title: 'Establish AI Governance Policy under ISO 42001',
      description: 'No AI governance policy has been documented. Create a policy framework covering AI system lifecycle, risk assessment, and human oversight requirements.',
      reason: 'ISO 42001 Clause 5.2 and EU AI Act Article 9 require documented AI governance and risk management.',
      actionUrl: '/blockchain',
      actionLabel: 'View AI Trust Dashboard',
    },
    {
      orgProfileId,
      type: 'next_step' as const,
      priority: 'high' as const,
      title: 'Run Maturity Assessment',
      description: 'Complete your first privacy maturity assessment to establish a baseline. Results will drive your compliance roadmap and identify priority gaps.',
      reason: 'No maturity assessment on record. Baseline required for ISO 27001 and SOC 2 certification planning.',
      actionUrl: '/compliance/monitoring',
      actionLabel: 'Start Assessment',
    },
    {
      orgProfileId,
      type: 'next_step' as const,
      priority: 'high' as const,
      title: 'Anchor Evidence Package to Blockchain',
      description: 'Your recent audit evidence collection has not been blockchain-anchored. Anchor now to create a tamper-proof record for auditors.',
      reason: 'Evidence integrity required for SOC 2 and ISO 27001 Type II audits.',
      actionUrl: '/blockchain',
      actionLabel: 'Go to Blockchain Hub',
    },
    {
      orgProfileId,
      type: 'improvement' as const,
      priority: 'medium' as const,
      title: 'Automate DSAR Response Workflows',
      description: 'Configure automated intake and routing for data subject access requests to reduce manual processing time and ensure regulatory deadlines are met.',
      reason: 'Current DSAR process is manual. GDPR requires responses within 30 days.',
      actionUrl: '/consent',
      actionLabel: 'Configure DSAR Automation',
    },
    {
      orgProfileId,
      type: 'improvement' as const,
      priority: 'medium' as const,
      title: 'Expand Vendor Risk Assessment Coverage',
      description: 'Several third-party data processors are missing Data Processing Agreements. Identify and remediate coverage gaps in your vendor inventory.',
      reason: 'GDPR Article 28 requires DPAs with all data processors. Incomplete coverage creates regulatory exposure.',
      actionUrl: '/compliance/monitoring',
      actionLabel: 'Review Vendor Inventory',
    },
    {
      orgProfileId,
      type: 'best_practice' as const,
      priority: 'medium' as const,
      title: 'Enable Continuous Control Monitoring',
      description: 'Set up automated compliance monitoring for your highest-priority controls to detect drift in real time rather than during periodic audits.',
      reason: 'Proactive monitoring reduces incident likelihood and audit preparation effort.',
      actionUrl: '/automation',
      actionLabel: 'Configure Automation Rules',
    },
    {
      orgProfileId,
      type: 'best_practice' as const,
      priority: 'low' as const,
      title: 'Complete Privacy Training for All Staff',
      description: 'Several team members have not completed their annual privacy awareness training. Send reminders and track completion toward the 100% target.',
      reason: 'Training completion is a common audit request and reduces insider risk.',
      actionUrl: '/compliance',
      actionLabel: 'View Training Status',
    },
    {
      orgProfileId,
      type: 'next_step' as const,
      priority: 'medium' as const,
      title: 'Schedule External Penetration Test',
      description: 'An external penetration test is recommended before your SOC 2 Type II audit window. Schedule and document the engagement scope.',
      reason: 'SOC 2 CC6.8 expects evidence of periodic penetration testing.',
      actionUrl: '/incidents',
      actionLabel: 'View Incident Hub',
    },
  ];

  await db.insert(smartRecommendations).values(recommendations);
  logger.info(`  -> ${recommendations.length} smart recommendations seeded for org ${orgProfileId}`);
}

// Allow running directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedSmartRecommendations().catch((err) => {
    console.error('Fatal error:', err);
    process.exit(1);
  });
}
