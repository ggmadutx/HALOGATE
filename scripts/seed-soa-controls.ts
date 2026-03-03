import { db } from "../server/db";
import { sql } from "drizzle-orm";

interface Control {
  ref: string;
  title: string;
  theme: string;
  applicable: boolean;
  status: string;
  responsible: string;
  exclusion?: string;
  description?: string;
}

const controls: Control[] = [
  // A.5 Organizational controls (37)
  { ref: "A.5.1", title: "Policies for information security", theme: "Organizational", applicable: true, status: "implemented", responsible: "CISO" },
  { ref: "A.5.2", title: "Information security roles and responsibilities", theme: "Organizational", applicable: true, status: "implemented", responsible: "CISO" },
  { ref: "A.5.3", title: "Segregation of duties", theme: "Organizational", applicable: true, status: "implemented", responsible: "CISO" },
  { ref: "A.5.4", title: "Management responsibilities", theme: "Organizational", applicable: true, status: "implemented", responsible: "CEO" },
  { ref: "A.5.5", title: "Contact with authorities", theme: "Organizational", applicable: true, status: "implemented", responsible: "DPO" },
  { ref: "A.5.6", title: "Contact with special interest groups", theme: "Organizational", applicable: true, status: "partially_implemented", responsible: "CISO" },
  { ref: "A.5.7", title: "Threat intelligence", theme: "Organizational", applicable: true, status: "implemented", responsible: "Security Team" },
  { ref: "A.5.8", title: "Information security in project management", theme: "Organizational", applicable: true, status: "implemented", responsible: "CISO" },
  { ref: "A.5.9", title: "Inventory of information and other associated assets", theme: "Organizational", applicable: true, status: "implemented", responsible: "IT Operations" },
  { ref: "A.5.10", title: "Acceptable use of information and other associated assets", theme: "Organizational", applicable: true, status: "implemented", responsible: "CISO" },
  { ref: "A.5.11", title: "Return of assets", theme: "Organizational", applicable: true, status: "implemented", responsible: "HR" },
  { ref: "A.5.12", title: "Classification of information", theme: "Organizational", applicable: true, status: "implemented", responsible: "CISO" },
  { ref: "A.5.13", title: "Labelling of information", theme: "Organizational", applicable: true, status: "partially_implemented", responsible: "CISO" },
  { ref: "A.5.14", title: "Information transfer", theme: "Organizational", applicable: true, status: "implemented", responsible: "Security Team" },
  { ref: "A.5.15", title: "Access control", theme: "Organizational", applicable: true, status: "implemented", responsible: "Security Team" },
  { ref: "A.5.16", title: "Identity management", theme: "Organizational", applicable: true, status: "implemented", responsible: "Security Team" },
  { ref: "A.5.17", title: "Authentication information", theme: "Organizational", applicable: true, status: "implemented", responsible: "Security Team" },
  { ref: "A.5.18", title: "Access rights", theme: "Organizational", applicable: true, status: "implemented", responsible: "Security Team" },
  { ref: "A.5.19", title: "Information security in supplier relationships", theme: "Organizational", applicable: true, status: "implemented", responsible: "Vendor Management" },
  { ref: "A.5.20", title: "Addressing information security within supplier agreements", theme: "Organizational", applicable: true, status: "implemented", responsible: "Legal" },
  { ref: "A.5.21", title: "Managing information security in the ICT supply chain", theme: "Organizational", applicable: true, status: "partially_implemented", responsible: "CISO" },
  { ref: "A.5.22", title: "Monitoring, review and change management of supplier services", theme: "Organizational", applicable: true, status: "implemented", responsible: "Vendor Management" },
  { ref: "A.5.23", title: "Information security for use of cloud services", theme: "Organizational", applicable: true, status: "implemented", responsible: "Security Team" },
  { ref: "A.5.24", title: "Information security incident management planning and preparation", theme: "Organizational", applicable: true, status: "implemented", responsible: "CISO" },
  { ref: "A.5.25", title: "Assessment and decision on information security events", theme: "Organizational", applicable: true, status: "implemented", responsible: "Security Team" },
  { ref: "A.5.26", title: "Response to information security incidents", theme: "Organizational", applicable: true, status: "implemented", responsible: "CISO" },
  { ref: "A.5.27", title: "Learning from information security incidents", theme: "Organizational", applicable: true, status: "implemented", responsible: "CISO" },
  { ref: "A.5.28", title: "Collection of evidence", theme: "Organizational", applicable: true, status: "implemented", responsible: "Security Team" },
  { ref: "A.5.29", title: "Information security during disruption", theme: "Organizational", applicable: true, status: "partially_implemented", responsible: "CISO" },
  { ref: "A.5.30", title: "ICT readiness for business continuity", theme: "Organizational", applicable: true, status: "partially_implemented", responsible: "IT Operations" },
  { ref: "A.5.31", title: "Legal, statutory, regulatory and contractual requirements", theme: "Organizational", applicable: true, status: "implemented", responsible: "Legal" },
  { ref: "A.5.32", title: "Intellectual property rights", theme: "Organizational", applicable: true, status: "implemented", responsible: "Legal" },
  { ref: "A.5.33", title: "Protection of records", theme: "Organizational", applicable: true, status: "implemented", responsible: "DPO" },
  { ref: "A.5.34", title: "Privacy and protection of PII", theme: "Organizational", applicable: true, status: "implemented", responsible: "DPO" },
  { ref: "A.5.35", title: "Independent review of information security", theme: "Organizational", applicable: true, status: "planned", responsible: "CISO" },
  { ref: "A.5.36", title: "Compliance with policies, rules and standards for information security", theme: "Organizational", applicable: true, status: "implemented", responsible: "CISO" },
  { ref: "A.5.37", title: "Documented operating procedures", theme: "Organizational", applicable: true, status: "implemented", responsible: "IT Operations" },

  // A.6 People controls (8)
  { ref: "A.6.1", title: "Screening", theme: "People", applicable: true, status: "implemented", responsible: "HR" },
  { ref: "A.6.2", title: "Terms and conditions of employment", theme: "People", applicable: true, status: "implemented", responsible: "HR" },
  { ref: "A.6.3", title: "Information security awareness, education and training", theme: "People", applicable: true, status: "implemented", responsible: "CISO" },
  { ref: "A.6.4", title: "Disciplinary process", theme: "People", applicable: true, status: "implemented", responsible: "HR" },
  { ref: "A.6.5", title: "Responsibilities after termination or change of employment", theme: "People", applicable: true, status: "implemented", responsible: "HR" },
  { ref: "A.6.6", title: "Confidentiality or non-disclosure agreements", theme: "People", applicable: true, status: "implemented", responsible: "Legal" },
  { ref: "A.6.7", title: "Remote working", theme: "People", applicable: true, status: "implemented", responsible: "CISO" },
  { ref: "A.6.8", title: "Information security event reporting", theme: "People", applicable: true, status: "implemented", responsible: "CISO" },

  // A.7 Physical controls (14) - Several N/A for cloud-only
  { ref: "A.7.1", title: "Physical security perimeters", theme: "Physical", applicable: false, status: "not_started", responsible: "N/A", exclusion: "HALOGATE operates as a fully cloud-hosted platform with no physical data centers or offices requiring perimeter security. All infrastructure is hosted by certified cloud service providers (AWS/GCP) who maintain SOC 2 and ISO 27001 certifications for their physical security." },
  { ref: "A.7.2", title: "Physical entry", theme: "Physical", applicable: false, status: "not_started", responsible: "N/A", exclusion: "No company-owned or leased physical facilities requiring entry controls. Fully remote workforce with cloud-only infrastructure. Physical entry controls are managed by cloud service providers." },
  { ref: "A.7.3", title: "Securing offices, rooms and facilities", theme: "Physical", applicable: false, status: "not_started", responsible: "N/A", exclusion: "No company-owned offices, server rooms, or physical facilities. All operations are conducted remotely with cloud-hosted infrastructure." },
  { ref: "A.7.4", title: "Physical security monitoring", theme: "Physical", applicable: false, status: "not_started", responsible: "N/A", exclusion: "No physical premises requiring monitoring. Cloud provider facilities include physical security monitoring as part of their certifications." },
  { ref: "A.7.5", title: "Protecting against physical and environmental threats", theme: "Physical", applicable: false, status: "not_started", responsible: "N/A", exclusion: "Cloud-hosted platform with no physical infrastructure to protect. Environmental protections are managed by cloud service providers in their certified data centers." },
  { ref: "A.7.6", title: "Working in secure areas", theme: "Physical", applicable: false, status: "not_started", responsible: "N/A", exclusion: "No secure physical areas maintained. All sensitive operations are conducted through encrypted cloud-based systems with logical access controls." },
  { ref: "A.7.7", title: "Clear desk and clear screen", theme: "Physical", applicable: true, status: "implemented", responsible: "CISO", description: "Clear screen policy enforced through automatic screen lock and session timeout policies for all remote workers." },
  { ref: "A.7.8", title: "Equipment siting and protection", theme: "Physical", applicable: false, status: "not_started", responsible: "N/A", exclusion: "No company-owned equipment requiring physical siting and protection. Employees use company-provisioned laptops with endpoint security controls; server infrastructure is fully cloud-hosted." },
  { ref: "A.7.9", title: "Security of assets off-premises", theme: "Physical", applicable: true, status: "implemented", responsible: "IT Operations", description: "Endpoint security policies for employee devices including full disk encryption, remote wipe capability, and MDM enrollment." },
  { ref: "A.7.10", title: "Storage media", theme: "Physical", applicable: true, status: "implemented", responsible: "Security Team", description: "Encrypted storage media policies and secure disposal procedures for any physical media." },
  { ref: "A.7.11", title: "Supporting utilities", theme: "Physical", applicable: false, status: "not_started", responsible: "N/A", exclusion: "No physical infrastructure requiring supporting utilities (power, cooling). Cloud providers manage all utility infrastructure in their certified data centers." },
  { ref: "A.7.12", title: "Cabling security", theme: "Physical", applicable: true, status: "implemented", responsible: "IT Operations", description: "Network cabling security addressed through cloud provider infrastructure and VPN-based remote access architecture." },
  { ref: "A.7.13", title: "Equipment maintenance", theme: "Physical", applicable: true, status: "implemented", responsible: "IT Operations", description: "Employee device maintenance and patching managed through MDM and automated update policies." },
  { ref: "A.7.14", title: "Secure disposal or re-use of equipment", theme: "Physical", applicable: true, status: "implemented", responsible: "IT Operations", description: "Secure device disposal procedures including certified data destruction for decommissioned equipment." },

  // A.8 Technological controls (34)
  { ref: "A.8.1", title: "User endpoint devices", theme: "Technological", applicable: true, status: "implemented", responsible: "IT Operations" },
  { ref: "A.8.2", title: "Privileged access rights", theme: "Technological", applicable: true, status: "implemented", responsible: "Security Team" },
  { ref: "A.8.3", title: "Information access restriction", theme: "Technological", applicable: true, status: "implemented", responsible: "Security Team" },
  { ref: "A.8.4", title: "Access to source code", theme: "Technological", applicable: true, status: "implemented", responsible: "Engineering" },
  { ref: "A.8.5", title: "Secure authentication", theme: "Technological", applicable: true, status: "implemented", responsible: "Security Team" },
  { ref: "A.8.6", title: "Capacity management", theme: "Technological", applicable: true, status: "implemented", responsible: "IT Operations" },
  { ref: "A.8.7", title: "Protection against malware", theme: "Technological", applicable: true, status: "implemented", responsible: "Security Team" },
  { ref: "A.8.8", title: "Management of technical vulnerabilities", theme: "Technological", applicable: true, status: "implemented", responsible: "Security Team" },
  { ref: "A.8.9", title: "Configuration management", theme: "Technological", applicable: true, status: "implemented", responsible: "Engineering" },
  { ref: "A.8.10", title: "Information deletion", theme: "Technological", applicable: true, status: "implemented", responsible: "DPO" },
  { ref: "A.8.11", title: "Data masking", theme: "Technological", applicable: true, status: "implemented", responsible: "Engineering" },
  { ref: "A.8.12", title: "Data leakage prevention", theme: "Technological", applicable: true, status: "partially_implemented", responsible: "Security Team" },
  { ref: "A.8.13", title: "Information backup", theme: "Technological", applicable: true, status: "implemented", responsible: "IT Operations" },
  { ref: "A.8.14", title: "Redundancy of information processing facilities", theme: "Technological", applicable: true, status: "implemented", responsible: "IT Operations" },
  { ref: "A.8.15", title: "Logging", theme: "Technological", applicable: true, status: "implemented", responsible: "Security Team" },
  { ref: "A.8.16", title: "Monitoring activities", theme: "Technological", applicable: true, status: "implemented", responsible: "Security Team" },
  { ref: "A.8.17", title: "Clock synchronization", theme: "Technological", applicable: true, status: "implemented", responsible: "IT Operations" },
  { ref: "A.8.18", title: "Use of privileged utility programs", theme: "Technological", applicable: true, status: "implemented", responsible: "Security Team" },
  { ref: "A.8.19", title: "Installation of software on operational systems", theme: "Technological", applicable: true, status: "implemented", responsible: "Engineering" },
  { ref: "A.8.20", title: "Networks security", theme: "Technological", applicable: true, status: "implemented", responsible: "Security Team" },
  { ref: "A.8.21", title: "Security of network services", theme: "Technological", applicable: true, status: "implemented", responsible: "Security Team" },
  { ref: "A.8.22", title: "Segregation of networks", theme: "Technological", applicable: true, status: "implemented", responsible: "Security Team" },
  { ref: "A.8.23", title: "Web filtering", theme: "Technological", applicable: true, status: "partially_implemented", responsible: "Security Team" },
  { ref: "A.8.24", title: "Use of cryptography", theme: "Technological", applicable: true, status: "implemented", responsible: "Security Team" },
  { ref: "A.8.25", title: "Secure development life cycle", theme: "Technological", applicable: true, status: "implemented", responsible: "Engineering" },
  { ref: "A.8.26", title: "Application security requirements", theme: "Technological", applicable: true, status: "implemented", responsible: "Engineering" },
  { ref: "A.8.27", title: "Secure system architecture and engineering principles", theme: "Technological", applicable: true, status: "implemented", responsible: "Security Architecture" },
  { ref: "A.8.28", title: "Secure coding", theme: "Technological", applicable: true, status: "implemented", responsible: "Engineering" },
  { ref: "A.8.29", title: "Security testing in development and acceptance", theme: "Technological", applicable: true, status: "implemented", responsible: "Engineering" },
  { ref: "A.8.30", title: "Outsourced development", theme: "Technological", applicable: true, status: "planned", responsible: "Engineering" },
  { ref: "A.8.31", title: "Separation of development, test and production environments", theme: "Technological", applicable: true, status: "implemented", responsible: "Engineering" },
  { ref: "A.8.32", title: "Change management", theme: "Technological", applicable: true, status: "implemented", responsible: "Engineering" },
  { ref: "A.8.33", title: "Test information", theme: "Technological", applicable: true, status: "implemented", responsible: "Engineering" },
  { ref: "A.8.34", title: "Protection of information systems during audit testing", theme: "Technological", applicable: true, status: "implemented", responsible: "CISO" },
];

async function main() {
  console.log(`Inserting ${controls.length} Annex A controls...`);

  for (const c of controls) {
    await db.execute(sql`
      INSERT INTO soa_control_entries (id, soa_id, org_profile_id, annex_ref, control_title, control_description, theme, applicable, exclusion_justification, implementation_status, responsible_party)
      VALUES (
        gen_random_uuid(),
        'soa-001',
        '1',
        ${c.ref},
        ${c.title},
        ${c.description || null},
        ${c.theme},
        ${c.applicable},
        ${c.exclusion || null},
        ${c.status},
        ${c.responsible}
      )
      ON CONFLICT DO NOTHING
    `);
  }

  console.log(`Done. Inserted ${controls.length} controls.`);
  const applicableCount = controls.filter(c => c.applicable).length;
  const excludedCount = controls.filter(c => !c.applicable).length;
  console.log(`Applicable: ${applicableCount}, Excluded: ${excludedCount}`);

  process.exit(0);
}
main().catch(e => { console.error(e); process.exit(1); });
