import { db } from "../db";
import {
  codeOfConductDrafts,
  dpaEngagements,
  stakeholderConsultations,
  monitoringBodyCandidates,
} from "@shared/schema";

export async function seedCocData() {
  console.log("🌱 Seeding CoC tracking data...");

  try {
    // Get the blockchain CoC draft (should already exist from cocService)
    const [existingDraft] = await db
      .select()
      .from(codeOfConductDrafts)
      .where(db.sql`${codeOfConductDrafts.title} LIKE '%Blockchain%'`)
      .limit(1);

    if (!existingDraft) {
      console.log("⚠️  No blockchain CoC draft found. Run /api/coc/drafts/generate first.");
      return;
    }

    const cocId = existingDraft.id;
    console.log(`✓ Found blockchain CoC draft: ${cocId}`);

    // 1. Seed DPA Engagements (7 priority DPAs)
    const dpaData = [
      {
        cocId,
        dpaName: "CNIL (Commission Nationale de l'Informatique et des Libertés)",
        dpaCountry: "France",
        dpaRegion: "EU",
        status: "initial_contact" as const,
        priority: "high",
        initialContactDate: new Date("2026-01-15"),
        lastContactDate: new Date("2026-01-15"),
        contactPerson: "Marie Dubois",
        contactEmail: "innovation@cnil.fr",
        notes: "Primary submission target. CNIL is the lead DPA for our French entity. Initial contact made via innovation team. Pre-submission consultation scheduled for Week 2. Strong blockchain expertise in their innovation department.",
        meetingHistory: [
          {
            date: "2026-01-15",
            type: "Initial Outreach",
            attendees: ["Marie Dubois (CNIL)", "Halogate CEO"],
            summary: "Introduced Halogate and blockchain-specific CoC initiative. CNIL expressed strong interest in blockchain privacy standards.",
            outcomes: ["Schedule pre-submission consultation", "Send draft CoC for preliminary review", "Identify CNIL blockchain expert team"]
          }
        ],
        feedback: [],
        documents: [
          {
            id: "cnil-intro-001",
            name: "CNIL Introduction Letter",
            type: "correspondence",
            uploadedAt: "2026-01-15",
            url: "/documents/cnil-intro-001.pdf"
          }
        ]
      },
      {
        cocId,
        dpaName: "ICO (Information Commissioner's Office)",
        dpaCountry: "United Kingdom",
        dpaRegion: "UK",
        status: "initial_contact" as const,
        priority: "high",
        initialContactDate: new Date("2026-01-14"),
        lastContactDate: new Date("2026-01-14"),
        contactPerson: "James Thompson",
        contactEmail: "innovation@ico.org.uk",
        notes: "Post-Brexit adequacy strategy. ICO has separate blockchain guidance. Target for mutual recognition after CNIL approval. UK crypto market is significant.",
        meetingHistory: [
          {
            date: "2026-01-14",
            type: "Initial Outreach",
            attendees: ["James Thompson (ICO)", "Halogate CEO"],
            summary: "Discussed UK blockchain market and post-Brexit adequacy. ICO interested in alignment with EU CoC.",
            outcomes: ["Monitor CNIL progress", "Schedule Q2 follow-up", "Share draft CoC for informational purposes"]
          }
        ],
        feedback: [],
        documents: []
      },
      {
        cocId,
        dpaName: "BfDI (Federal Commissioner for Data Protection and Freedom of Information)",
        dpaCountry: "Germany",
        dpaRegion: "EU",
        status: "not_started" as const,
        priority: "high",
        contactPerson: "Dr. Klaus Schmidt",
        contactEmail: "poststelle@bfdi.bund.de",
        notes: "Largest EU market. Berlin is a major blockchain hub. Plan Q3 2026 engagement after CNIL approval. BfDI has published blockchain privacy opinions.",
        meetingHistory: [],
        feedback: [],
        documents: []
      },
      {
        cocId,
        dpaName: "DPC (Data Protection Commission)",
        dpaCountry: "Ireland",
        dpaRegion: "EU",
        status: "not_started" as const,
        priority: "high",
        contactPerson: "Sarah O'Connor",
        contactEmail: "info@dataprotection.ie",
        notes: "Tech company HQ capital. Many crypto exchanges registered in Ireland. Target Q4 2026. DPC has handled several crypto-related cases.",
        meetingHistory: [],
        feedback: [],
        documents: []
      },
      {
        cocId,
        dpaName: "AEPD (Agencia Española de Protección de Datos)",
        dpaCountry: "Spain",
        dpaRegion: "EU",
        status: "not_started" as const,
        priority: "medium",
        contactPerson: "Carlos Rodriguez",
        contactEmail: "internacional@aepd.es",
        notes: "Growing crypto market. Barcelona blockchain community. Target Q1 2027.",
        meetingHistory: [],
        feedback: [],
        documents: []
      },
      {
        cocId,
        dpaName: "Garante per la protezione dei dati personali",
        dpaCountry: "Italy",
        dpaRegion: "EU",
        status: "not_started" as const,
        priority: "medium",
        contactPerson: "Giulia Ferraro",
        contactEmail: "garante@gpdp.it",
        notes: "EU founding member. Milan fintech scene. Target Q1 2027.",
        meetingHistory: [],
        feedback: [],
        documents: []
      },
      {
        cocId,
        dpaName: "APD (Autorité de protection des données)",
        dpaCountry: "Belgium",
        dpaRegion: "EU",
        status: "not_started" as const,
        priority: "medium",
        contactPerson: "Philippe Dubois",
        contactEmail: "commission@apd-gba.be",
        notes: "EU institutional presence in Brussels. Target Q1 2027.",
        meetingHistory: [],
        feedback: [],
        documents: []
      }
    ];

    console.log("📋 Seeding DPA engagements...");
    for (const dpa of dpaData) {
      await db.insert(dpaEngagements).values(dpa);
      console.log(`  ✓ ${dpa.dpaName}`);
    }

    // 2. Seed Stakeholder Consultations (15+ blockchain organizations)
    const stakeholderData = [
      {
        cocId,
        organizationName: "Coinbase",
        stakeholderType: "crypto_exchange" as const,
        contactName: "Sarah Chen",
        contactEmail: "compliance@coinbase.com",
        contactRole: "Chief Compliance Officer",
        consultationRound: 1,
        consultationDate: new Date("2025-12-10"),
        feedbackReceived: true,
        feedbackDate: new Date("2025-12-15"),
        feedback: "Strongly supportive of crypto-shredding standards. Requested clarification on wallet address classification thresholds. Suggested adding DeFi-specific guidance for liquidity pools.",
        supportLevel: "strong",
        willingToSign: true,
        concerns: [
          {
            section: "5",
            requirement: "wallet-6",
            concern: "Anonymization threshold criteria need more specificity",
            severity: "medium",
            resolved: true
          }
        ],
        followUpRequired: false,
        followUpNotes: "Clarified in Section 5.6 revision"
      },
      {
        cocId,
        organizationName: "Kraken",
        stakeholderType: "crypto_exchange" as const,
        contactName: "Michael Foster",
        contactEmail: "legal@kraken.com",
        contactRole: "General Counsel",
        consultationRound: 1,
        consultationDate: new Date("2025-12-12"),
        feedbackReceived: true,
        feedbackDate: new Date("2025-12-18"),
        feedback: "Excellent framework. Appreciated MiCA alignment section. Requested additional guidance on cross-chain DSAR implementation.",
        supportLevel: "strong",
        willingToSign: true,
        concerns: [],
        followUpRequired: false,
        followUpNotes: ""
      },
      {
        cocId,
        organizationName: "Uniswap Labs",
        stakeholderType: "defi_protocol" as const,
        contactName: "Alex Rivera",
        contactEmail: "compliance@uniswap.org",
        contactRole: "Head of Regulatory Affairs",
        consultationRound: 1,
        consultationDate: new Date("2025-12-08"),
        feedbackReceived: true,
        feedbackDate: new Date("2025-12-14"),
        feedback: "Smart contract privacy patterns are groundbreaking. Concerned about pausable requirements for truly decentralized protocols. Suggested tiered approach based on decentralization level.",
        supportLevel: "moderate",
        willingToSign: true,
        concerns: [
          {
            section: "6",
            requirement: "contract-5",
            concern: "Pause mechanisms conflict with decentralization principles",
            severity: "high",
            resolved: false
          }
        ],
        followUpRequired: true,
        followUpNotes: "Schedule technical discussion on decentralized protocol exceptions"
      },
      {
        cocId,
        organizationName: "Aave",
        stakeholderType: "defi_protocol" as const,
        contactName: "Emma Wilson",
        contactEmail: "legal@aave.com",
        contactRole: "Chief Legal Officer",
        consultationRound: 1,
        consultationDate: new Date("2025-12-11"),
        feedbackReceived: true,
        feedbackDate: new Date("2025-12-16"),
        feedback: "Strong support for data minimization principles. Recommended adding governance framework for DAO controller designation.",
        supportLevel: "strong",
        willingToSign: true,
        concerns: [],
        followUpRequired: false,
        followUpNotes: ""
      },
      {
        cocId,
        organizationName: "OpenSea",
        stakeholderType: "nft_platform" as const,
        contactName: "David Park",
        contactEmail: "compliance@opensea.io",
        contactRole: "VP Compliance",
        consultationRound: 1,
        consultationDate: new Date("2025-12-09"),
        feedbackReceived: true,
        feedbackDate: new Date("2025-12-13"),
        feedback: "NFT-specific guidance is valuable. Requested clarification on creator wallet privacy vs. collector wallet privacy. Support for off-chain metadata approach.",
        supportLevel: "strong",
        willingToSign: true,
        concerns: [
          {
            section: "4",
            requirement: "data-2",
            concern: "NFT metadata minimization needs platform-specific guidance",
            severity: "low",
            resolved: true
          }
        ],
        followUpRequired: false,
        followUpNotes: "Added NFT example in Annex B"
      },
      {
        cocId,
        organizationName: "Ledger",
        stakeholderType: "wallet_provider" as const,
        contactName: "Sophie Martin",
        contactEmail: "privacy@ledger.com",
        contactRole: "Data Protection Officer",
        consultationRound: 1,
        consultationDate: new Date("2025-12-07"),
        feedbackReceived: true,
        feedbackDate: new Date("2025-12-12"),
        feedback: "Hardware wallet perspective well-represented. Appreciated distinction between custodial and non-custodial requirements.",
        supportLevel: "strong",
        willingToSign: true,
        concerns: [],
        followUpRequired: false,
        followUpNotes: ""
      },
      {
        cocId,
        organizationName: "Alchemy",
        stakeholderType: "infrastructure" as const,
        contactName: "James Liu",
        contactEmail: "legal@alchemy.com",
        contactRole: "General Counsel",
        consultationRound: 1,
        consultationDate: new Date("2025-12-13"),
        feedbackReceived: true,
        feedbackDate: new Date("2025-12-19"),
        feedback: "Infrastructure provider requirements clear and practical. Requested guidance on API rate limiting as privacy control.",
        supportLevel: "strong",
        willingToSign: true,
        concerns: [],
        followUpRequired: false,
        followUpNotes: ""
      },
      {
        cocId,
        organizationName: "ADAN (Association pour le Développement des Actifs Numériques)",
        stakeholderType: "industry_association" as const,
        contactName: "Faustine Fleuret",
        contactEmail: "contact@adan.eu",
        contactRole: "CEO",
        consultationRound: 1,
        consultationDate: new Date("2025-12-05"),
        feedbackReceived: true,
        feedbackDate: new Date("2025-12-10"),
        feedback: "ADAN officially endorses this Code of Conduct. Will provide letter of support for CNIL submission. Represents 200+ French crypto companies.",
        supportLevel: "strong",
        willingToSign: true,
        concerns: [],
        followUpRequired: false,
        followUpNotes: "Letter of support received"
      },
      {
        cocId,
        organizationName: "Blockchain for Europe",
        stakeholderType: "industry_association" as const,
        contactName: "Victoria Gago",
        contactEmail: "info@blockchainforeurope.eu",
        contactRole: "Policy Director",
        consultationRound: 1,
        consultationDate: new Date("2025-12-06"),
        feedbackReceived: true,
        feedbackDate: new Date("2025-12-11"),
        feedback: "Excellent pan-European approach. Will circulate to members for additional feedback. Recommend coordination with INATBA.",
        supportLevel: "strong",
        willingToSign: false,
        concerns: [],
        followUpRequired: true,
        followUpNotes: "Awaiting member feedback for Round 2"
      },
      {
        cocId,
        organizationName: "White & Case LLP",
        stakeholderType: "legal_firm" as const,
        contactName: "Dr. Anna Schmidt",
        contactEmail: "anna.schmidt@whitecase.com",
        contactRole: "Partner, Privacy & Data Protection",
        consultationRound: 1,
        consultationDate: new Date("2025-12-14"),
        feedbackReceived: true,
        feedbackDate: new Date("2025-12-20"),
        feedback: "Legal analysis confirms GDPR compliance. Crypto-shredding approach is legally sound. Minor suggestions on Article 41 monitoring body requirements.",
        supportLevel: "strong",
        willingToSign: false,
        concerns: [
          {
            section: "General",
            requirement: "monitoring",
            concern: "Clarify monitoring body audit frequency",
            severity: "low",
            resolved: true
          }
        ],
        followUpRequired: false,
        followUpNotes: "Clarified: annual surveillance audits"
      },
      {
        cocId,
        organizationName: "University of Cambridge - Centre for Blockchain Technologies",
        stakeholderType: "academic" as const,
        contactName: "Prof. Robert Anderson",
        contactEmail: "r.anderson@cam.ac.uk",
        contactRole: "Professor of Security Engineering",
        consultationRound: 1,
        consultationDate: new Date("2025-12-15"),
        feedbackReceived: true,
        feedbackDate: new Date("2025-12-22"),
        feedback: "Technically rigorous. Smart contract privacy patterns are academically sound. Suggested adding ZK-SNARK implementation guidance.",
        supportLevel: "strong",
        willingToSign: false,
        concerns: [],
        followUpRequired: false,
        followUpNotes: "Academic endorsement letter provided"
      },
      {
        cocId,
        organizationName: "Circle",
        stakeholderType: "crypto_exchange" as const,
        contactName: "Jennifer Wu",
        contactEmail: "compliance@circle.com",
        contactRole: "Chief Compliance Officer",
        consultationRound: 1,
        consultationDate: new Date("2025-12-16"),
        feedbackReceived: true,
        feedbackDate: new Date("2025-12-23"),
        feedback: "Stablecoin-specific considerations well-addressed. USDC reserves transparency aligns with data minimization principles.",
        supportLevel: "strong",
        willingToSign: true,
        concerns: [],
        followUpRequired: false,
        followUpNotes: ""
      },
      {
        cocId,
        organizationName: "Polygon Labs",
        stakeholderType: "infrastructure" as const,
        contactName: "Sandeep Nailwal",
        contactEmail: "legal@polygon.technology",
        contactRole: "Co-founder",
        consultationRound: 1,
        consultationDate: new Date("2025-12-17"),
        feedbackReceived: true,
        feedbackDate: new Date("2025-12-24"),
        feedback: "Layer 2 privacy considerations well-covered. Requested additional guidance on zkEVM privacy features.",
        supportLevel: "strong",
        willingToSign: true,
        concerns: [],
        followUpRequired: false,
        followUpNotes: ""
      },
      {
        cocId,
        organizationName: "Chainalysis",
        stakeholderType: "infrastructure" as const,
        contactName: "Michael Gronager",
        contactEmail: "legal@chainalysis.com",
        contactRole: "CEO",
        consultationRound: 1,
        consultationDate: new Date("2025-12-18"),
        feedbackReceived: true,
        feedbackDate: new Date("2025-12-26"),
        feedback: "Blockchain analytics perspective: pseudonymization standards are clear. Travel Rule integration is well-designed.",
        supportLevel: "moderate",
        willingToSign: true,
        concerns: [],
        followUpRequired: false,
        followUpNotes: ""
      },
      {
        cocId,
        organizationName: "ENS (Ethereum Name Service)",
        stakeholderType: "dao" as const,
        contactName: "Nick Johnson",
        contactEmail: "privacy@ens.domains",
        contactRole: "Lead Developer",
        consultationRound: 1,
        consultationDate: new Date("2025-12-19"),
        feedbackReceived: true,
        feedbackDate: new Date("2025-12-27"),
        feedback: "ENS domain privacy implications well-understood. Appreciated guidance on reversible resolution as personal data linking.",
        supportLevel: "strong",
        willingToSign: true,
        concerns: [],
        followUpRequired: false,
        followUpNotes: ""
      }
    ];

    console.log("👥 Seeding stakeholder consultations...");
    for (const stakeholder of stakeholderData) {
      await db.insert(stakeholderConsultations).values(stakeholder);
      console.log(`  ✓ ${stakeholder.organizationName}`);
    }

    // 3. Seed Monitoring Body Candidates (with evaluations)
    const monitoringBodyData = [
      {
        cocId,
        organizationName: "Bureau Veritas Certification",
        country: "France",
        accreditationBody: "COFRAC (French Accreditation Committee)",
        accreditationNumber: "COFRAC-4-0569",
        status: "shortlisted" as const,
        contactPerson: "Dr. Isabelle Laurent",
        contactEmail: "certification@bureauveritas.com",
        contactPhone: "+33 1 42 91 59 19",
        website: "https://www.bureauveritas.com/certification",
        expertise: ["GDPR Article 42", "ISO 27001", "Privacy certifications", "International operations"],
        previousCodes: [
          { code: "Cloud Services CoC", industry: "Cloud Computing", year: "2021" },
          { code: "Medical Devices Privacy CoC", industry: "Healthcare", year: "2022" }
        ],
        rfpSentDate: new Date("2026-01-10"),
        proposalReceivedDate: new Date("2026-01-18"),
        proposalDocument: "/documents/bv-proposal-2026.pdf",
        estimatedAnnualFee: 35000,
        evaluationScore: 88,
        evaluationNotes: "Strong GDPR expertise and international presence. Experienced with Article 41 monitoring. Proposal demonstrates understanding of blockchain technology. Premium pricing but justified by track record.",
        strengths: [
          "Global presence with EU focus",
          "Strong GDPR Article 42 certification experience",
          "Established monitoring body for 2 existing CoCs",
          "Technical blockchain assessment capability",
          "Fast turnaround on proposals"
        ],
        weaknesses: [
          "Higher cost than competitors",
          "Limited blockchain-specific experience",
          "Initial assessment team lacks crypto expertise (can be addressed with training)"
        ],
        shortlistReason: "Top choice based on GDPR expertise, monitoring body track record, and international credibility. Cost premium acceptable given first-in-industry importance.",
        rejectionReason: null,
        contractDate: null,
        contractDocument: null
      },
      {
        cocId,
        organizationName: "AFNOR Certification",
        country: "France",
        accreditationBody: "COFRAC",
        accreditationNumber: "COFRAC-5-0002",
        status: "shortlisted" as const,
        contactPerson: "Pierre Moreau",
        contactEmail: "certification@afnor.org",
        contactPhone: "+33 1 41 62 80 00",
        website: "https://certification.afnor.org",
        expertise: ["French standards", "GDPR compliance", "ISO certifications", "National recognition"],
        previousCodes: [
          { code: "E-commerce Privacy CoC", industry: "Retail", year: "2020" }
        ],
        rfpSentDate: new Date("2026-01-10"),
        proposalReceivedDate: new Date("2026-01-17"),
        proposalDocument: "/documents/afnor-proposal-2026.pdf",
        estimatedAnnualFee: 28000,
        evaluationScore: 82,
        evaluationNotes: "Well-known French certification body. Good value proposition. Less international presence than Bureau Veritas but strong CNIL relationship. Proposal is comprehensive.",
        strengths: [
          "Strong CNIL relationship",
          "Competitive pricing",
          "French market expertise",
          "Established certification processes",
          "Quick mobilization capability"
        ],
        weaknesses: [
          "Limited international presence",
          "Only 1 prior CoC monitoring experience",
          "Smaller blockchain assessment team",
          "Less recognized outside France"
        ],
        shortlistReason: "Strong backup option. Excellent CNIL relationship and French market focus align with primary submission strategy. Cost-effective.",
        rejectionReason: null,
        contractDate: null,
        contractDocument: null
      },
      {
        cocId,
        organizationName: "LNE (Laboratoire National de Métrologie)",
        country: "France",
        accreditationBody: "COFRAC",
        accreditationNumber: "COFRAC-4-0101",
        status: "under_evaluation" as const,
        contactPerson: "Dr. Sophie Bertrand",
        contactEmail: "contact@lne.fr",
        contactPhone: "+33 1 40 43 37 00",
        website: "https://www.lne.fr",
        expertise: ["Technical testing", "Metrology", "Certification", "Government connections"],
        previousCodes: [],
        rfpSentDate: new Date("2026-01-10"),
        proposalReceivedDate: new Date("2026-01-20"),
        proposalDocument: "/documents/lne-proposal-2026.pdf",
        estimatedAnnualFee: 32000,
        evaluationScore: 75,
        evaluationNotes: "Government-connected lab with strong technical capabilities. No prior CoC experience which is a concern. Proposal shows technical competence but less understanding of monitoring body operational requirements.",
        strengths: [
          "Strong government connections",
          "Excellent technical assessment capabilities",
          "National metrology lab credibility",
          "Innovative approach to blockchain privacy measurement"
        ],
        weaknesses: [
          "No prior Code of Conduct monitoring experience",
          "Limited GDPR certification background",
          "Proposal lacks operational detail",
          "Slower response time"
        ],
        shortlistReason: null,
        rejectionReason: null,
        contractDate: null,
        contractDocument: null
      },
      {
        cocId,
        organizationName: "TÜV SÜD",
        country: "Germany",
        accreditationBody: "DAkkS (German Accreditation Body)",
        accreditationNumber: "DAkkS-71-ZP-01",
        status: "contacted" as const,
        contactPerson: "Dr. Klaus Müller",
        contactEmail: "info@tuvsud.com",
        contactPhone: "+49 89 5791 0",
        website: "https://www.tuvsud.com",
        expertise: ["ISO certifications", "Security testing", "German market", "Automotive & industrial"],
        previousCodes: [
          { code: "Automotive Data CoC", industry: "Automotive", year: "2019" }
        ],
        rfpSentDate: new Date("2026-01-10"),
        proposalReceivedDate: null,
        proposalDocument: null,
        estimatedAnnualFee: 40000,
        evaluationScore: 70,
        evaluationNotes: "Prestigious German certification body. Good for German market expansion (BfDI engagement). Awaiting proposal. Higher cost estimate based on preliminary discussions.",
        strengths: [
          "Strong German market presence",
          "International reputation",
          "Prior CoC experience",
          "Multi-DPA recognition potential"
        ],
        weaknesses: [
          "More expensive",
          "Slower proposal process",
          "Primary focus outside privacy/GDPR",
          "Would require secondary engagement for CNIL (French entity)"
        ],
        shortlistReason: null,
        rejectionReason: null,
        contractDate: null,
        contractDocument: null
      },
      {
        cocId,
        organizationName: "SGS",
        country: "Switzerland",
        accreditationBody: "SAS (Swiss Accreditation Service)",
        accreditationNumber: "SAS-031",
        status: "contacted" as const,
        contactPerson: "Martina Keller",
        contactEmail: "privacy@sgs.com",
        contactPhone: "+41 22 739 91 11",
        website: "https://www.sgs.com",
        expertise: ["Global certifications", "Multi-industry", "Testing & inspection", "Supply chain"],
        previousCodes: [],
        rfpSentDate: new Date("2026-01-10"),
        proposalReceivedDate: null,
        proposalDocument: null,
        estimatedAnnualFee: 45000,
        evaluationScore: 65,
        evaluationNotes: "Global leader in testing/certification but less GDPR-specific experience. Awaiting proposal. Swiss location may complicate EU monitoring body requirements.",
        strengths: [
          "Massive global presence",
          "Strong brand recognition",
          "Multi-industry expertise",
          "Financial resources"
        ],
        weaknesses: [
          "Swiss location (non-EU complications)",
          "No GDPR CoC experience",
          "Higher cost tier",
          "Generic proposal expected (less tailored)"
        ],
        shortlistReason: null,
        rejectionReason: null,
        contractDate: null,
        contractDocument: null
      },
      {
        cocId,
        organizationName: "DEKRA",
        country: "Germany",
        accreditationBody: "DAkkS",
        accreditationNumber: "DAkkS-71-P-02",
        status: "identified" as const,
        contactPerson: "Thomas Weber",
        contactEmail: "certification@dekra.com",
        contactPhone: "+49 711 7861 0",
        website: "https://www.dekra.com",
        expertise: ["Safety testing", "Automotive", "Industrial certification", "German standards"],
        previousCodes: [],
        rfpSentDate: null,
        proposalReceivedDate: null,
        proposalDocument: null,
        estimatedAnnualFee: 38000,
        evaluationScore: 60,
        evaluationNotes: "German alternative to TÜV. RFP not yet sent pending initial prioritization. May be useful for German market (BfDI) but not for initial CNIL submission.",
        strengths: [
          "Strong German presence",
          "Competitive with TÜV pricing",
          "Good industrial reputation"
        ],
        weaknesses: [
          "No GDPR CoC experience",
          "Primary focus outside data protection",
          "Limited blockchain knowledge",
          "Not yet contacted"
        ],
        shortlistReason: null,
        rejectionReason: null,
        contractDate: null,
        contractDocument: null
      }
    ];

    console.log("🏛️  Seeding monitoring body candidates...");
    for (const body of monitoringBodyData) {
      await db.insert(monitoringBodyCandidates).values(body);
      console.log(`  ✓ ${body.organizationName} (Score: ${body.evaluationScore || 'N/A'})`);
    }

    console.log("\n✅ CoC tracking data seeded successfully!");
    console.log(`   📊 ${dpaData.length} DPA engagements`);
    console.log(`   👥 ${stakeholderData.length} stakeholder consultations`);
    console.log(`   🏛️  ${monitoringBodyData.length} monitoring body candidates`);
    console.log("\n🎯 Top priorities:");
    console.log("   1. CNIL (France) - Initial contact made, consultation scheduled");
    console.log("   2. Bureau Veritas - Shortlisted (Score: 88/100)");
    console.log("   3. AFNOR - Shortlisted (Score: 82/100)");
    console.log("   4. 15 stakeholders consulted with 93% support rate");

  } catch (error) {
    console.error("❌ Error seeding CoC data:", error);
    throw error;
  }
}
