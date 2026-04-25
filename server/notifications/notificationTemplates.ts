import { logger } from "../logger";
/**
 * Notification Templates for Retention Alerts
 *
 * Professional services context templates for:
 * - License expiration reminders (30/60/90 days)
 * - CE credit deadline alerts
 * - DEA biennial inventory reminders
 * - Controlled substance reconciliation overdue notices
 * - Client record retention period expiration alerts
 * - VCPR renewal notifications
 *
 * Each template supports merge fields for personalization and can be delivered via email and in-app notifications.
 */

export type DeliveryChannel = "email" | "in-app" | "both";
export type PriorityLevel = "low" | "medium" | "high" | "critical";

export interface NotificationTemplate {
  id: string;
  name: string;
  category: "retention-alert";
  description: string;
  subject: string;
  body: string;
  priority: PriorityLevel;
  channels: DeliveryChannel[];
  mergeFields: string[];
  estimatedDeliveryDays?: number;
  reminderFrequency?: "once" | "daily" | "weekly";
}

export const retentionAlertTemplates: NotificationTemplate[] = [
  // ============================================
  // LICENSE EXPIRATION REMINDERS (30/60/90 days)
  // ============================================
  {
    id: "nt-license-expiration-90days",
    name: "License Expiration - 90 Days Notice",
    category: "retention-alert",
    description:
      "Notification sent 90 days before a professional license expires, allowing ample time for renewal preparation.",
    subject:
      "[ACTION REQUIRED] Professional License Expiring in 90 Days - {{licenseType}} ({{licenseNumber}})",
    body: `Dear {{licenseeFirstName}} {{licenseeLastName}},

This is an important notification that your {{licenseType}} license (License #{{licenseNumber}}) will expire on {{expirationDate}}.

As a {{profession}}, maintaining an active license is essential for your professional practice. We recommend you initiate the renewal process immediately to avoid any disruption to your practice.

**License Details:**
- License Type: {{licenseType}}
- License Number: {{licenseNumber}}
- Current Expiration Date: {{expirationDate}}
- Days Remaining: 90
- Jurisdiction: {{jurisdiction}}

**Recommended Next Steps:**
1. Review the renewal requirements for {{jurisdiction}}
2. Gather required continuing education credits
3. Complete the renewal application
4. Submit renewal fee payment
5. Confirm renewal status before expiration

**Important Deadlines:**
- Renewal Application Deadline: {{renewalDeadline}}
- Renewal Fee Payment Deadline: {{paymentDeadline}}

For detailed renewal instructions and to begin the renewal process, please visit {{renewalLink}} or contact our licensing support team.

Should you have any questions or need assistance, please don't hesitate to reach out to our support team at {{supportEmail}} or {{supportPhone}}.

Best regards,
Halogate Compliance & Licensing Support
{{organizationName}}`,
    priority: "high",
    channels: ["email", "in-app"],
    mergeFields: [
      "licenseeFirstName",
      "licenseeLastName",
      "licenseType",
      "licenseNumber",
      "expirationDate",
      "profession",
      "jurisdiction",
      "renewalDeadline",
      "paymentDeadline",
      "renewalLink",
      "supportEmail",
      "supportPhone",
      "organizationName",
    ],
    estimatedDeliveryDays: 90,
    reminderFrequency: "once",
  },
  {
    id: "nt-license-expiration-60days",
    name: "License Expiration - 60 Days Notice",
    category: "retention-alert",
    description:
      "Second reminder sent 60 days before license expiration for those who haven't yet initiated renewal.",
    subject: "[URGENT] Professional License Expiring Soon - {{licenseType}} ({{licenseNumber}})",
    body: `Dear {{licenseeFirstName}} {{licenseeLastName}},

This is a follow-up reminder that your {{licenseType}} license (License #{{licenseNumber}}) will expire on {{expirationDate}} - just 60 days away.

If you have not already begun the renewal process, please do so immediately to ensure no lapse in your license status.

**License Details:**
- License Type: {{licenseType}}
- License Number: {{licenseNumber}}
- Current Expiration Date: {{expirationDate}}
- Days Remaining: 60
- Jurisdiction: {{jurisdiction}}

**Renewal Status Check:**
Have you completed the following renewal requirements?
☐ Obtained continuing education credits ({{ceCreditsRequired}} credits required)
☐ Completed the renewal application form
☐ Arranged payment of renewal fee (${{ renewalFee }})
☐ Submitted all required documentation

**Take Action Now:**
Visit {{renewalLink}} to check your renewal status and complete any pending items.

Failure to renew before the expiration date may result in:
- Loss of professional license
- Inability to practice your profession
- Potential penalties or fines

Please prioritize this renewal. Contact our support team if you encounter any challenges in the renewal process.

Best regards,
Halogate Compliance & Licensing Support
{{organizationName}}`,
    priority: "high",
    channels: ["email", "in-app"],
    mergeFields: [
      "licenseeFirstName",
      "licenseeLastName",
      "licenseType",
      "licenseNumber",
      "expirationDate",
      "jurisdiction",
      "ceCreditsRequired",
      "renewalFee",
      "renewalLink",
      "organizationName",
    ],
    estimatedDeliveryDays: 60,
    reminderFrequency: "once",
  },
  {
    id: "nt-license-expiration-30days",
    name: "License Expiration - 30 Days Notice",
    category: "retention-alert",
    description:
      "Critical final reminder sent 30 days before license expiration when immediate action is required.",
    subject: "[CRITICAL] Your {{licenseType}} License Expires in 30 Days - Renew Now",
    body: `URGENT: {{licenseeFirstName}} {{licenseeLastName}},

Your {{licenseType}} license (License #{{licenseNumber}}) will EXPIRE in just 30 DAYS on {{expirationDate}}.

IMMEDIATE ACTION REQUIRED - Do not delay renewal any further.

**License Details:**
- License Type: {{licenseType}}
- License Number: {{licenseNumber}}
- Expiration Date: {{expirationDate}}
- Days Until Expiration: 30
- Jurisdiction: {{jurisdiction}}

**CRITICAL RENEWAL CHECKLIST:**
Status of your renewal requirements:
- Continuing Education Credits: {{currentCECredits}}/{{ceCreditsRequired}} completed
- Application Status: {{applicationStatus}}
- Fee Payment Status: {{paymentStatus}}

**IMMEDIATE ACTION REQUIRED:**
1. Complete any remaining continuing education immediately
2. Submit your renewal application TODAY
3. Process renewal fee payment TODAY
4. Verify all documentation is complete

**Consequences of Expired License:**
- You will NOT be able to legally practice {{profession}}
- Your professional credentials will be invalid
- You may face legal penalties or fines
- Your reputation and client relationships may be impacted

**RENEW NOW:** {{renewalLink}}

If you have already renewed, please disregard this notice. If you're experiencing any issues with renewal, contact our emergency support team immediately:
Phone: {{supportPhone}}
Email: {{supportEmail}}
Hours: {{supportHours}}

Do not wait - renew your license today.

Halogate Compliance & Licensing Support
{{organizationName}}`,
    priority: "critical",
    channels: ["email", "in-app"],
    mergeFields: [
      "licenseeFirstName",
      "licenseeLastName",
      "licenseType",
      "licenseNumber",
      "expirationDate",
      "jurisdiction",
      "profession",
      "currentCECredits",
      "ceCreditsRequired",
      "applicationStatus",
      "paymentStatus",
      "renewalLink",
      "supportPhone",
      "supportEmail",
      "supportHours",
      "organizationName",
    ],
    estimatedDeliveryDays: 30,
    reminderFrequency: "once",
  },

  // ============================================
  // CE CREDIT DEADLINE ALERTS
  // ============================================
  {
    id: "nt-ce-credit-deadline-60days",
    name: "CE Credit Deadline - 60 Days Notice",
    category: "retention-alert",
    description:
      "Alert for professionals who need to complete continuing education credits within 60 days.",
    subject: "Continuing Education Credits Due - 60 Days Remaining (Deadline: {{dueDate}})",
    body: `Dear {{professionalName}},

This is a reminder that your {{licenseType}} continuing education (CE) credits are due on {{dueDate}}.

You have 60 days remaining to complete your {{ceCreditsRequired}} required CE credits for the {{licensingCycle}} licensing cycle.

**CE Requirements Summary:**
- License Type: {{licenseType}}
- Credits Required: {{ceCreditsRequired}} hours
- Credits Completed: {{ceCreditsCompleted}} hours
- Credits Still Needed: {{ceCreditsRemaining}} hours
- Deadline: {{dueDate}}
- Jurisdiction: {{jurisdiction}}

**Approved CE Providers:**
Access the list of approved continuing education providers at {{approvedProvidersLink}}.

**How to Report Your Credits:**
1. Complete your CE courses from approved providers
2. Obtain certificates of completion
3. Log in to your account at {{cePortalLink}}
4. Upload proof of completion
5. Submit your CE transcript

**Tips for Timely Completion:**
- Start today - don't wait until the last minute
- Many courses can be completed online
- Some providers offer expedited courses (1-2 weeks)
- Plan to complete at least 2 hours per week

**What Happens If Credits Are Not Completed:**
- Your license may be suspended
- You will be unable to practice your profession legally
- Renewal of your license may be delayed or denied
- You may face penalties or fines

For assistance with finding CE courses or reporting your credits, contact our CE support team:
Email: {{supportEmail}}
Phone: {{supportPhone}}

Don't wait - start your continuing education today to maintain your professional license.

Best regards,
Halogate Compliance & Licensing Support
{{organizationName}}`,
    priority: "high",
    channels: ["email", "in-app"],
    mergeFields: [
      "professionalName",
      "licenseType",
      "dueDate",
      "ceCreditsRequired",
      "licensingCycle",
      "ceCreditsCompleted",
      "ceCreditsRemaining",
      "jurisdiction",
      "approvedProvidersLink",
      "cePortalLink",
      "supportEmail",
      "supportPhone",
      "organizationName",
    ],
    estimatedDeliveryDays: 60,
    reminderFrequency: "once",
  },
  {
    id: "nt-ce-credit-deadline-30days",
    name: "CE Credit Deadline - 30 Days Notice",
    category: "retention-alert",
    description: "Final urgent reminder with 30 days until CE credit deadline.",
    subject: "[URGENT] CE Credits Due in 30 Days - Deadline: {{dueDate}}",
    body: `URGENT: {{professionalName}},

Your continuing education credits are due in just 30 DAYS on {{dueDate}}.

You still need to complete {{ceCreditsRemaining}} hours of required CE credits.

**Current Status:**
- License Type: {{licenseType}}
- Credits Required: {{ceCreditsRequired}} hours
- Credits Completed: {{ceCreditsCompleted}} hours
- Credits Still Needed: {{ceCreditsRemaining}} hours
- Time Remaining: 30 days
- Jurisdiction: {{jurisdiction}}

**URGENT ACTION ITEMS:**
☐ Enroll in at least {{ceCreditsRemaining}} hours of approved CE courses
☐ Plan to complete 1-2 hours per week for the next month
☐ Arrange to receive course completion certificates
☐ Upload certificates to your account immediately upon completion
☐ Submit your CE transcript before {{dueDate}}

**Expedited Options (if available):**
Some providers offer intensive or online courses that can be completed in 1-2 weeks:
{{expeditedCoursesList}}

**CRITICAL: After 30 Days**
If you do not complete your CE requirements by {{dueDate}}:
1. Your license will be suspended
2. You will not be able to practice your profession legally
3. Your licensure status will be affected
4. You may incur late penalties

**Complete Your CE Now:**
Visit {{cePortalLink}} to enroll in approved courses immediately.

For urgent assistance, contact our CE support team:
Phone: {{supportPhone}} (Priority line)
Email: {{supportEmail}}

Time is running out - take action today.

Halogate Compliance & Licensing Support
{{organizationName}}`,
    priority: "critical",
    channels: ["email", "in-app"],
    mergeFields: [
      "professionalName",
      "dueDate",
      "ceCreditsRemaining",
      "licenseType",
      "ceCreditsRequired",
      "ceCreditsCompleted",
      "jurisdiction",
      "expeditedCoursesList",
      "cePortalLink",
      "supportPhone",
      "supportEmail",
      "organizationName",
    ],
    estimatedDeliveryDays: 30,
    reminderFrequency: "once",
  },

  // ============================================
  // DEA BIENNIAL INVENTORY REMINDER
  // ============================================
  {
    id: "nt-dea-inventory-reminder-90days",
    name: "DEA Biennial Inventory Reminder - 90 Days",
    category: "retention-alert",
    description:
      "Reminder to conduct or update DEA biennial controlled substance inventory 90 days before deadline.",
    subject: "DEA Biennial Inventory Due - 90 Days Remaining (Deadline: {{inventoryDeadline}})",
    body: `Dear {{registrationName}},

This is a reminder that your DEA biennial controlled substance inventory is due on {{inventoryDeadline}}.

You have 90 days remaining to complete this required inventory and submit documentation to the DEA.

**Biennial Inventory Details:**
- DEA Registration Number: {{deaRegistrationNumber}}
- Registrant Name: {{registrationName}}
- Current Inventory Deadline: {{inventoryDeadline}}
- Last Inventory Date: {{lastInventoryDate}}
- Business Address: {{businessAddress}}

**DEA Biennial Inventory Requirements:**
The DEA requires biennial (every 2 years) physical inventory of all controlled substances for any business that manufactures, distributes, or dispenses controlled substances.

**Required Steps:**
1. Schedule a convenient time for physical inventory (typically takes 2-4 hours)
2. Conduct a complete physical count of all controlled substances
3. Document all controlled substances on the official DEA Form 106
4. Reconcile inventory with dispensing/distribution records
5. Investigate and document any discrepancies
6. Submit completed forms to DEA

**Important Notes:**
- Physical inventory must be conducted at your registered location
- All staff involved in controlled substances must participate
- Documentation must be maintained for DEA inspection
- Inventory results must be reported to DEA

**Inventory Resources:**
- DEA Form 106: {{deaForm106Link}}
- Inventory Instructions: {{inventoryInstructionsLink}}
- Controlled Substances List: {{controlledSubstancesLink}}
- DEA Portal: {{deaPortalLink}}

**Compliance Importance:**
Failure to complete timely biennial inventory and submit documentation may result in:
- DEA violations and citations
- Loss of DEA registration and ability to handle controlled substances
- Regulatory penalties and fines
- Loss of professional license

Please ensure your inventory is scheduled and completed well before {{inventoryDeadline}}.

For questions about your inventory requirements, contact:
Email: {{supportEmail}}
Phone: {{supportPhone}}
Reference Number: {{supportReference}}

Plan ahead to ensure compliance.

Best regards,
Halogate DEA Compliance Support
{{organizationName}}`,
    priority: "high",
    channels: ["email", "in-app"],
    mergeFields: [
      "registrationName",
      "inventoryDeadline",
      "deaRegistrationNumber",
      "lastInventoryDate",
      "businessAddress",
      "deaForm106Link",
      "inventoryInstructionsLink",
      "controlledSubstancesLink",
      "deaPortalLink",
      "supportEmail",
      "supportPhone",
      "supportReference",
      "organizationName",
    ],
    estimatedDeliveryDays: 90,
    reminderFrequency: "once",
  },
  {
    id: "nt-dea-inventory-reminder-30days",
    name: "DEA Biennial Inventory Reminder - 30 Days",
    category: "retention-alert",
    description: "Final urgent reminder for DEA biennial inventory with 30 days until deadline.",
    subject: "[URGENT] DEA Biennial Inventory Due in 30 Days - Schedule Now",
    body: `URGENT: {{registrationName}},

Your DEA biennial controlled substance inventory is due in just 30 DAYS on {{inventoryDeadline}}.

If you have not yet scheduled and completed your physical inventory, take action immediately.

**Inventory Deadline Details:**
- DEA Registration Number: {{deaRegistrationNumber}}
- Registrant Name: {{registrationName}}
- Deadline: {{inventoryDeadline}}
- Days Remaining: 30
- Last Inventory Completed: {{lastInventoryDate}}

**IMMEDIATE ACTION REQUIRED:**
☐ Schedule time for physical inventory (2-4 hours required)
☐ Prepare your DEA Form 106
☐ Gather all controlled substance records and documentation
☐ Conduct complete physical count of all controlled substances
☐ Document all discrepancies
☐ Submit completed forms to DEA by {{inventoryDeadline}}

**Critical Documents You'll Need:**
1. Current DEA Form 106 ({{deaForm106Link}})
2. Controlled substances log and records
3. Previous inventory documentation
4. Any incident or loss reports since last inventory

**Inventory Process:**
- Physical count typically takes 2-4 hours
- Count all controlled substances on premises
- Compare physical count to your records
- Investigate any variances
- Document findings on DEA Form 106
- Submit to DEA

**Non-Compliance Consequences:**
Failure to complete and submit your biennial inventory by {{inventoryDeadline}} will result in:
- DEA registration suspension or revocation
- Loss of ability to handle/dispense controlled substances
- Regulatory violations and fines
- Potential suspension of professional license
- Criminal penalties in severe cases

**Take Action Immediately:**
1. Schedule your inventory for next week
2. Prepare all required documentation
3. Ensure staff availability
4. Have backup copy of DEA Form 106

For urgent assistance in scheduling or understanding requirements:
Phone: {{supportPhone}} (Priority: DEA Compliance)
Email: {{supportEmail}}
Hours: {{supportHours}}

Do not delay - schedule your inventory immediately.

Halogate DEA Compliance Support
{{organizationName}}`,
    priority: "critical",
    channels: ["email", "in-app"],
    mergeFields: [
      "registrationName",
      "inventoryDeadline",
      "deaRegistrationNumber",
      "lastInventoryDate",
      "deaForm106Link",
      "supportPhone",
      "supportEmail",
      "supportHours",
      "organizationName",
    ],
    estimatedDeliveryDays: 30,
    reminderFrequency: "once",
  },

  // ============================================
  // CONTROLLED SUBSTANCE RECONCILIATION OVERDUE
  // ============================================
  {
    id: "nt-substance-reconciliation-overdue",
    name: "Controlled Substance Reconciliation Overdue",
    category: "retention-alert",
    description:
      "Alert for overdue controlled substance reconciliation and variance documentation.",
    subject:
      "[ACTION REQUIRED] Controlled Substance Reconciliation Overdue - {{daysOverdue}} Days Late",
    body: `Dear {{registrationName}},

Your controlled substance reconciliation is {{daysOverdue}} days overdue and requires immediate attention.

A complete reconciliation of all controlled substances has not been completed or submitted for review. This is a critical compliance requirement.

**Reconciliation Details:**
- DEA Registration Number: {{deaRegistrationNumber}}
- Registrant Name: {{registrationName}}
- Scheduled Reconciliation Date: {{scheduledDate}}
- Current Date: {{currentDate}}
- Days Overdue: {{daysOverdue}}
- Reconciliation Period: {{reconciliationPeriod}}

**What Must Be Completed:**
1. Physical count of all controlled substances on premises
2. Review of all controlled substance transactions during period
3. Documentation of dispensing/usage records
4. Identification of any variances or discrepancies
5. Investigation and explanation of discrepancies
6. Submission of reconciliation report

**Required Documentation:**
- Complete inventory list with quantities
- Transaction log (all additions/removals)
- Variance analysis (if any discrepancies found)
- Incident reports (if loss or theft occurred)
- Manager sign-off and approval

**Compliance Issues:**
Operating without current controlled substance reconciliation creates significant legal and regulatory risks:
- DEA violation
- Loss of controlled substance handling privileges
- Regulatory penalties and fines
- Potential criminal liability
- License suspension or revocation

**IMMEDIATE NEXT STEPS:**
1. Conduct complete physical inventory TODAY
2. Reconcile with transaction records
3. Document any variances found
4. Investigate and explain discrepancies
5. Submit reconciliation report by {{submissionDeadline}}

**Reconciliation Resources:**
- Reconciliation Template: {{reconciliationTemplateLink}}
- Instructions: {{instructionsLink}}
- Variance Documentation Form: {{varianceFormLink}}

**Support & Assistance:**
If you're experiencing challenges completing the reconciliation:
Phone: {{supportPhone}} (Priority: Overdue Reconciliation)
Email: {{supportEmail}}
Contact: {{contactName}} - {{contactTitle}}

This is not optional - immediate action is required to restore compliance.

Complete your reconciliation immediately.

Halogate Compliance & Controlled Substances Support
{{organizationName}}`,
    priority: "critical",
    channels: ["email", "in-app"],
    mergeFields: [
      "registrationName",
      "daysOverdue",
      "deaRegistrationNumber",
      "scheduledDate",
      "currentDate",
      "reconciliationPeriod",
      "submissionDeadline",
      "reconciliationTemplateLink",
      "instructionsLink",
      "varianceFormLink",
      "supportPhone",
      "supportEmail",
      "contactName",
      "contactTitle",
      "organizationName",
    ],
    estimatedDeliveryDays: 0,
    reminderFrequency: "daily",
  },

  // ============================================
  // CLIENT RECORD RETENTION PERIOD EXPIRATION
  // ============================================
  {
    id: "nt-client-record-retention-90days",
    name: "Client Record Retention Period - 90 Days Notice",
    category: "retention-alert",
    description:
      "Notification that client records retention period is expiring in 90 days and action may be required.",
    subject: "Client Record Retention Period Expires in 90 Days - {{clientName}} ({{clientId}})",
    body: `Dear {{practiceName}},

This is a notification that the record retention period for {{clientName}} (Client ID: {{clientId}}) will expire on {{retentionExpirationDate}}.

You have 90 days remaining to review, store, or dispose of these records according to your compliance and client relationship policies.

**Record Retention Details:**
- Client Name: {{clientName}}
- Client ID: {{clientId}}
- Professional Service Type: {{serviceType}}
- Record Retention End Date: {{retentionExpirationDate}}
- Client Last Service Date: {{lastServiceDate}}
- Records Location: {{recordsLocation}}
- Record Types Covered: {{recordTypes}}

**Retention Requirements Review:**
Professional rules and regulations require specific retention periods for client records:
- Federal Requirements: {{federalRetention}}
- State Requirements: {{stateRetention}}
- Professional Standards: {{professionalRetention}}
- Your Policy: {{policyRetention}}

**Actions to Consider Before Expiration:**
1. **Review** all records for completeness and compliance
2. **Determine** if records should be retained longer for specific reasons:
   - Ongoing disputes or litigation
   - Pending claims or adjustments
   - Client request for extended retention
   - Tax audit or regulatory investigation
3. **Archive** records if longer retention is needed
4. **Dispose** of records securely if retention period is complete
5. **Document** your retention decision and disposal method

**Secure Disposal Requirements:**
If records will be disposed of, ensure compliance with:
- Client data privacy regulations
- Confidentiality requirements
- Secure destruction protocols
- Destruction documentation

**Important Considerations:**
- Some records may require longer retention due to pending matters
- Client may request records be retained longer
- Regulatory investigations may require indefinite retention
- Litigation holds override retention schedules

**Record Management Resources:**
- Retention Policy Review: {{policyLink}}
- Disposal Procedures: {{disposalLink}}
- Archive Services: {{archiveLink}}
- Secure Destruction Provider: {{destructionProviderLink}}

**Next Steps:**
1. Review {{clientName}}'s complete record file
2. Verify all service matters are concluded
3. Determine appropriate action (retain, archive, or dispose)
4. Document your decision
5. Complete action before {{retentionExpirationDate}}

For questions about retention requirements or disposal options:
Email: {{supportEmail}}
Phone: {{supportPhone}}
Records Manager: {{recordsManager}}

Plan ahead to ensure proper handling of client records.

Best regards,
Halogate Record Management & Compliance
{{organizationName}}`,
    priority: "medium",
    channels: ["email", "in-app"],
    mergeFields: [
      "practiceName",
      "clientName",
      "clientId",
      "retentionExpirationDate",
      "serviceType",
      "lastServiceDate",
      "recordsLocation",
      "recordTypes",
      "federalRetention",
      "stateRetention",
      "professionalRetention",
      "policyRetention",
      "policyLink",
      "disposalLink",
      "archiveLink",
      "destructionProviderLink",
      "supportEmail",
      "supportPhone",
      "recordsManager",
      "organizationName",
    ],
    estimatedDeliveryDays: 90,
    reminderFrequency: "once",
  },
  {
    id: "nt-client-record-retention-30days",
    name: "Client Record Retention Period - 30 Days Notice",
    category: "retention-alert",
    description: "Final reminder with 30 days until client record retention period expires.",
    subject: "[ACTION REQUIRED] Client Record Retention Expires in 30 Days - {{clientName}}",
    body: `IMPORTANT: {{practiceName}},

Client records for {{clientName}} (Client ID: {{clientId}}) will expire on {{retentionExpirationDate}} - just 30 DAYS AWAY.

You must take action immediately to either retain, archive, or securely dispose of these records.

**Record Details:**
- Client Name: {{clientName}}
- Client ID: {{clientId}}
- Service Type: {{serviceType}}
- Last Service Date: {{lastServiceDate}}
- Retention Period End: {{retentionExpirationDate}}
- Days Remaining: 30
- Records Location: {{recordsLocation}}

**URGENT: You Must Take One of These Actions:**

**Option 1: RETAIN the Records**
If any of the following apply, retain records beyond the standard period:
☐ Client litigation or dispute is ongoing
☐ Regulatory investigation or audit is pending
☐ Client has requested extended retention
☐ Tax or financial matter remains unresolved
☐ Other compliance reason

**Option 2: ARCHIVE the Records**
If records must be kept but not immediately accessible:
☐ Use professional archival service ({{archiveLink}})
☐ Document archival location and access procedures
☐ Maintain record retrieval capability for compliance

**Option 3: SECURELY DISPOSE of Records**
If retention period is complete and no other issues exist:
☐ Use certified secure destruction service ({{destructionProviderLink}})
☐ Obtain certificate of destruction
☐ Document disposal date and method
☐ Complete compliance checklist

**Critical Compliance Requirements:**
Regardless of action taken, you must:
1. Verify all client matters are resolved or documented
2. Ensure no pending litigation or investigations
3. Confirm client has no outstanding claims
4. Document your retention decision
5. Maintain records of how records were handled
6. Comply with data privacy and confidentiality rules

**Timeline (30 Days):**
- By {{actionDate1}}: Review and categorize all {{clientName}} records
- By {{actionDate2}}: Make retention/archive/disposal decision
- By {{actionDate3}}: Complete chosen action
- By {{retentionExpirationDate}}: All records properly handled

**FAILURE TO ACT:**
Improper handling of expired records creates risks:
- Compliance violations and penalties
- Regulatory investigation
- Client complaints
- Professional liability
- Data privacy breaches if disposed improperly

**Take Action Today:**
1. Locate {{clientName}}'s complete record file
2. Review each document for importance and legal hold status
3. Make retain/archive/dispose decision
4. Contact appropriate vendor if needed
5. Execute action immediately
6. Document completion

For immediate assistance:
Phone: {{supportPhone}} (Urgent: Record Retention)
Email: {{supportEmail}}
Records Manager: {{recordsManager}}

Do not wait - 30 days will pass quickly. Take action this week.

Halogate Record Management Support
{{organizationName}}`,
    priority: "high",
    channels: ["email", "in-app"],
    mergeFields: [
      "practiceName",
      "clientName",
      "clientId",
      "retentionExpirationDate",
      "serviceType",
      "lastServiceDate",
      "recordsLocation",
      "actionDate1",
      "actionDate2",
      "actionDate3",
      "archiveLink",
      "destructionProviderLink",
      "supportPhone",
      "supportEmail",
      "recordsManager",
      "organizationName",
    ],
    estimatedDeliveryDays: 30,
    reminderFrequency: "once",
  },

  // ============================================
  // VCPR RENEWAL NOTIFICATION
  // ============================================
  {
    id: "nt-vcpr-renewal-90days",
    name: "VCPR Renewal Needed - 90 Days Notice",
    category: "retention-alert",
    description:
      "Notification that Veterinarian-Client-Patient Relationship (VCPR) documentation needs renewal or update in 90 days.",
    subject:
      "VCPR Documentation Update Required - 90 Days to Renew (Expires: {{vcprExpirationDate}})",
    body: `Dear {{veterinarianName}},

This is a reminder that your Veterinarian-Client-Patient Relationship (VCPR) documentation for {{clientName}} / {{accountName}} expires on {{vcprExpirationDate}}.

You have 90 days to renew or update the VCPR to maintain compliance with veterinary practice regulations.

**VCPR Documentation Details:**
- Veterinarian Name: {{veterinarianName}}
- License Number: {{licenseNumber}}
- Client/Account Name: {{clientName}}/{{accountName}}
- Current VCPR Status: {{vcprStatus}}
- VCPR Expires: {{vcprExpirationDate}}
- Days Until Expiration: 90
- Last VCPR Update: {{lastVcprUpdateDate}}
- Jurisdiction: {{jurisdiction}}

**VCPR Requirements Reminder:**
A valid Veterinarian-Client-Patient Relationship requires:
✓ A direct professional relationship between veterinarian and client
✓ Knowledge of the animal(s) and their health status
✓ Professional judgment based on examination and evaluation
✓ Responsibility for medical recommendations
✓ Documentation in client medical records
✓ Agreement to provide follow-up care

**Why VCPR Renewal is Important:**
- Ensures compliance with veterinary regulations
- Maintains legal protection for prescriptions
- Validates ongoing client relationship
- Supports telehealth and remote consultations
- Protects your professional license

**VCPR Renewal Checklist:**
☐ Review last documented examination date
☐ Confirm ongoing relationship with client/account
☐ Update animal health records if needed
☐ Document continued knowledge of animal care
☐ Verify current client contact information
☐ Update VCPR documentation in practice management system
☐ Obtain client acknowledgment of VCPR if required by state

**Important Considerations:**
- Some states have specific VCPR renewal procedures
- Telehealth and distance examination rules vary by jurisdiction
- Prescription authority depends on valid VCPR
- Some animals may require new physical examination
- VCPR records must be maintained for compliance audits

**VCPR Management Resources:**
- State Veterinary Board Requirements: {{stateVcprLink}}
- VCPR Documentation Template: {{vcprTemplateLink}}
- Best Practices Guide: {{bestPracticesLink}}
- Practice Management System Instructions: {{pmsLink}}

**Renewal Timeline:**
- Weeks 1-2: Review VCPR status and requirements
- Weeks 3-8: Update client records and documentation
- Weeks 9-12: Complete renewal and obtain confirmations

**Next Steps:**
1. Review {{clientName}}'s current VCPR documentation
2. Determine if physical examination is needed
3. Update medical records as appropriate
4. Complete VCPR renewal in your system
5. Confirm completion before {{vcprExpirationDate}}

For VCPR documentation support or questions about renewal:
Email: {{supportEmail}}
Phone: {{supportPhone}}
License Compliance Officer: {{complianceOfficer}}

Plan ahead to ensure your VCPR remains current and compliant.

Best regards,
Halogate Veterinary Compliance Support
{{organizationName}}`,
    priority: "high",
    channels: ["email", "in-app"],
    mergeFields: [
      "veterinarianName",
      "clientName",
      "accountName",
      "licenseNumber",
      "vcprExpirationDate",
      "vcprStatus",
      "lastVcprUpdateDate",
      "jurisdiction",
      "stateVcprLink",
      "vcprTemplateLink",
      "bestPracticesLink",
      "pmsLink",
      "supportEmail",
      "supportPhone",
      "complianceOfficer",
      "organizationName",
    ],
    estimatedDeliveryDays: 90,
    reminderFrequency: "once",
  },
  {
    id: "nt-vcpr-renewal-30days",
    name: "VCPR Renewal Needed - 30 Days Notice",
    category: "retention-alert",
    description: "Final urgent reminder for VCPR renewal with 30 days until expiration.",
    subject: "[URGENT] VCPR Expires in 30 Days - Renew Now ({{clientName}})",
    body: `URGENT: {{veterinarianName}},

Your Veterinarian-Client-Patient Relationship (VCPR) for {{clientName}} / {{accountName}} expires in just 30 DAYS on {{vcprExpirationDate}}.

You must renew your VCPR immediately to maintain compliance and avoid losing prescription authority.

**VCPR Status - CRITICAL:**
- Veterinarian: {{veterinarianName}}
- Client/Account: {{clientName}}/{{accountName}}
- License Number: {{licenseNumber}}
- VCPR Expiration: {{vcprExpirationDate}}
- Days Until Expiration: 30
- Status: {{vcprStatus}} (Renewal Required)

**IMMEDIATE CONSEQUENCES OF EXPIRED VCPR:**
After {{vcprExpirationDate}}, if VCPR is not renewed:
☓ You CANNOT legally prescribe medications for this client
☓ You CANNOT provide telehealth/distance services
☓ All prescriptions will become invalid
☓ You may face regulatory violation
☓ Your professional license could be at risk
☓ Client relationships may be damaged

**URGENT ACTION REQUIRED - DO NOT DELAY:**

**Step 1 - TODAY: Review VCPR Documentation**
- Confirm last examination date: {{lastExaminationDate}}
- Verify ongoing client relationship status
- Check if new physical examination is needed
- Review state-specific VCPR requirements

**Step 2 - THIS WEEK: Update Records**
- Document continued knowledge of animal care
- Update animal health records if required
- Gather any additional documentation needed
- Confirm client contact information is current

**Step 3 - NEXT WEEK: Complete Renewal**
- Submit VCPR renewal in your practice management system
- Obtain any required client confirmations
- Ensure all documentation is complete
- Verify renewal was processed successfully

**Important Renewal Questions:**
☐ When was the last documented examination? ({{lastExaminationDate}})
☐ Is an in-person examination required to renew? ({{examRequired}})
☐ What documentation does your state require? (See {{stateLink}})
☐ Can the VCPR be renewed without seeing the animal again?

**VCPR Renewal Resources:**
- Renewal Form: {{renewalFormLink}}
- State Requirements: {{stateVcprLink}}
- FAQ: {{faqLink}}
- Practice Management System: {{pmsLink}}

**Prescription Authority at Risk:**
If you attempt to prescribe after {{vcprExpirationDate}} without a valid VCPR:
- Prescriptions will be rejected by pharmacies
- DEA violations if controlled substances involved
- Regulatory investigation by State Veterinary Board
- Potential license suspension or revocation
- Client lawsuits and malpractice claims

**RENEW YOUR VCPR NOW:**
1. Open your practice management system
2. Navigate to VCPR management section
3. Select {{clientName}} account
4. Complete VCPR renewal process
5. Submit confirmation

For immediate assistance with VCPR renewal:
Phone: {{supportPhone}} (Priority: VCPR Renewal)
Email: {{supportEmail}}
License Specialist: {{licenseSpecialist}}
Hours: {{supportHours}}

This is critical - do not wait. Renew your VCPR this week to avoid losing prescription authority.

Halogate Veterinary License Support
{{organizationName}}`,
    priority: "critical",
    channels: ["email", "in-app"],
    mergeFields: [
      "veterinarianName",
      "clientName",
      "accountName",
      "licenseNumber",
      "vcprExpirationDate",
      "vcprStatus",
      "lastExaminationDate",
      "examRequired",
      "stateLink",
      "renewalFormLink",
      "stateVcprLink",
      "faqLink",
      "pmsLink",
      "supportPhone",
      "supportEmail",
      "licenseSpecialist",
      "supportHours",
      "organizationName",
    ],
    estimatedDeliveryDays: 30,
    reminderFrequency: "once",
  },
];

/**
 * Get a notification template by its ID
 */
export function getNotificationTemplateById(id: string): NotificationTemplate | undefined {
  return retentionAlertTemplates.find((template) => template.id === id);
}

/**
 * Get all notification templates by priority level
 */
export function getNotificationTemplatesByPriority(
  priority: PriorityLevel,
): NotificationTemplate[] {
  return retentionAlertTemplates.filter((template) => template.priority === priority);
}

/**
 * Get all notification templates by delivery channel
 */
export function getNotificationTemplatesByChannel(
  channel: DeliveryChannel,
): NotificationTemplate[] {
  return retentionAlertTemplates.filter((template) => template.channels.includes(channel));
}

/**
 * Search notification templates by name or description
 */
export function searchNotificationTemplates(query: string): NotificationTemplate[] {
  const lowerQuery = query.toLowerCase();
  return retentionAlertTemplates.filter(
    (template) =>
      template.name.toLowerCase().includes(lowerQuery) ||
      template.description.toLowerCase().includes(lowerQuery),
  );
}

/**
 * Get templates that need to be delivered on a specific day
 */
export function getTemplatesByDeliveryDay(daysBeforeDeadline: number): NotificationTemplate[] {
  return retentionAlertTemplates.filter(
    (template) => template.estimatedDeliveryDays === daysBeforeDeadline,
  );
}

logger.info(
  "[NotificationTemplates] Loaded",
  retentionAlertTemplates.length,
  "retention alert notification templates",
);
