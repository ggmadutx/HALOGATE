/**
 * Professional Services Seed Data (Traditional Track)
 * 
 * Comprehensive seed for DEA Controlled Substances, State Licensing,
 * and Veterinary-specific compliance features.
 * 
 * COMPLIANCE TRACK: Traditional Enterprise
 * - Veterinary practices (beachhead market)
 * - Healthcare clinics
 * - Legal practices
 * - Accounting firms
 */

import { db } from "../db";
import { eq } from "drizzle-orm";
import {
  controlledSubstances,
  deaUsageLogs,
  deaWasteLogs,
  deaAuthorizedPersonnel,
  deaReconciliations,
  stateLicenses,
  ceCredits,
  licenseRenewalReminders,
  professionalServiceClients,
  complianceChecklists,
  orgProfiles,
  oshaChemicals,
  oshaInjuryLogs,
  oshaSafetyPrograms,
  oshaRadiationExposure,
  oshaPpeAssessments,
  type InsertControlledSubstance,
  type InsertDeaUsageLog,
  type InsertDeaWasteLog,
  type InsertDeaAuthorizedPersonnel,
  type InsertDeaReconciliation,
  type InsertStateLicense,
  type InsertCeCredit,
  type InsertLicenseRenewalReminder,
  type InsertProfessionalServiceClient,
  type InsertComplianceChecklist,
  type InsertOshaChemical,
  type InsertOshaInjuryLog,
  type InsertOshaSafetyProgram,
  type InsertOshaRadiationExposure,
  type InsertOshaPpeAssessment,
} from "@shared/schema";
import { addDays, subDays, addMonths, subMonths } from "date-fns";
import { nanoid } from "nanoid";
import { logger } from "../logger";

const now = new Date();

// Helper to generate IDs
const genId = () => nanoid(12);

// ============================================
// CONTROLLED SUBSTANCES - DEA Schedule II-V
// ============================================

function getControlledSubstances(orgProfileId: string): InsertControlledSubstance[] {
  return [
    {
      id: genId(),
      orgProfileId,
      drugName: "Ketamine HCl",
      schedule: "III",
      ndc: "0409-2051-05",
      strength: "100mg/mL",
      formulation: "Injectable Solution",
      manufacturer: "Hospira",
      containerId: `KET-${now.getFullYear()}-001`,
      containerType: "opened",
      quantityReceived: 10,
      currentBalance: 7.5,
      unit: "mL",
      lotNumber: "LOT2024A",
      expirationDate: addMonths(now, 6),
      receivedDate: subMonths(now, 2),
      openedDate: subMonths(now, 1),
      supplierName: "Patterson Veterinary",
      supplierDEA: "PA0123456",
      invoiceNumber: "INV-2024-0156",
      location: "Main Safe - Shelf A",
      status: "active",
    },
    {
      id: genId(),
      orgProfileId,
      drugName: "Butorphanol Tartrate",
      schedule: "IV",
      ndc: "0409-2054-01",
      strength: "10mg/mL",
      formulation: "Injectable Solution",
      manufacturer: "Zoetis",
      containerId: `BUT-${now.getFullYear()}-001`,
      containerType: "opened",
      quantityReceived: 10,
      currentBalance: 4.2,
      unit: "mL",
      lotNumber: "LOT2024B",
      expirationDate: addMonths(now, 8),
      receivedDate: subMonths(now, 1),
      openedDate: subDays(now, 25),
      supplierName: "MWI Animal Health",
      supplierDEA: "MW9876543",
      invoiceNumber: "INV-2024-0289",
      location: "Main Safe - Shelf A",
      status: "active",
    },
    {
      id: genId(),
      orgProfileId,
      drugName: "Hydromorphone HCl",
      schedule: "II",
      ndc: "0409-1310-01",
      strength: "2mg/mL",
      formulation: "Injectable Solution",
      manufacturer: "Pfizer",
      containerId: `HYD-${now.getFullYear()}-001`,
      containerType: "opened",
      quantityReceived: 20,
      currentBalance: 12.8,
      unit: "mL",
      lotNumber: "LOT2024C",
      expirationDate: addMonths(now, 4),
      receivedDate: subMonths(now, 3),
      openedDate: subMonths(now, 2),
      supplierName: "Patterson Veterinary",
      supplierDEA: "PA0123456",
      invoiceNumber: "INV-2024-0098",
      location: "Schedule II Safe",
      status: "active",
    },
    {
      id: genId(),
      orgProfileId,
      drugName: "Diazepam",
      schedule: "IV",
      ndc: "0409-1273-32",
      strength: "5mg/mL",
      formulation: "Injectable Solution",
      manufacturer: "Hospira",
      containerId: `DIA-${now.getFullYear()}-001`,
      containerType: "unopened",
      quantityReceived: 10,
      currentBalance: 10,
      unit: "mL",
      lotNumber: "LOT2024D",
      expirationDate: addMonths(now, 12),
      receivedDate: subDays(now, 30),
      supplierName: "MWI Animal Health",
      supplierDEA: "MW9876543",
      invoiceNumber: "INV-2024-0445",
      location: "Main Safe - Shelf B",
      status: "active",
    },
    {
      id: genId(),
      orgProfileId,
      drugName: "Phenobarbital",
      schedule: "IV",
      ndc: "0641-6066-25",
      strength: "65mg",
      formulation: "Tablet",
      manufacturer: "West-Ward",
      containerId: `PHE-${now.getFullYear()}-001`,
      containerType: "opened",
      quantityReceived: 100,
      currentBalance: 72,
      unit: "tablets",
      lotNumber: "LOT2024E",
      expirationDate: addMonths(now, 18),
      receivedDate: subMonths(now, 1),
      openedDate: subDays(now, 20),
      supplierName: "Patterson Veterinary",
      supplierDEA: "PA0123456",
      invoiceNumber: "INV-2024-0312",
      location: "Dispensing Cabinet",
      status: "active",
    },
  ];
}

// ============================================
// AUTHORIZED PERSONNEL
// ============================================

function getAuthorizedPersonnel(orgProfileId: string): InsertDeaAuthorizedPersonnel[] {
  return [
    {
      id: genId(),
      orgProfileId,
      name: "Dr. Jennifer Smith, DVM",
      title: "Lead Veterinarian",
      licenseNumber: "TX-VET-12345",
      licenseType: "DVM",
      licenseState: "TX",
      licenseExpiration: addMonths(now, 12),
      deaNumber: "AS1234567",
      deaExpiration: addMonths(now, 6),
      backgroundCheckDate: subMonths(now, 12),
      accessLevel: "full",
      status: "active",
      addedDate: subMonths(now, 36),
      lastTrainingDate: subMonths(now, 2),
    },
    {
      id: genId(),
      orgProfileId,
      name: "Dr. Andrew Johnson, DVM",
      title: "Associate Veterinarian",
      licenseNumber: "TX-VET-23456",
      licenseType: "DVM",
      licenseState: "TX",
      licenseExpiration: addMonths(now, 8),
      deaNumber: "AJ2345678",
      deaExpiration: addMonths(now, 8),
      backgroundCheckDate: subMonths(now, 18),
      accessLevel: "full",
      status: "active",
      addedDate: subMonths(now, 18),
      lastTrainingDate: subMonths(now, 1),
    },
    {
      id: genId(),
      orgProfileId,
      name: "Mary Kennedy, RVT",
      title: "Registered Veterinary Technician",
      licenseNumber: "TX-RVT-34567",
      licenseType: "RVT",
      licenseState: "TX",
      licenseExpiration: addDays(now, 90),
      backgroundCheckDate: subMonths(now, 24),
      accessLevel: "limited",
      status: "active",
      addedDate: subMonths(now, 24),
      lastTrainingDate: subMonths(now, 2),
    },
    {
      id: genId(),
      orgProfileId,
      name: "Carlos Rodriguez",
      title: "Veterinary Assistant",
      licenseNumber: "TX-VACSP-45678",
      licenseType: "VACSP",
      licenseState: "TX",
      licenseExpiration: addMonths(now, 6),
      backgroundCheckDate: subMonths(now, 9),
      accessLevel: "limited",
      status: "active",
      addedDate: subMonths(now, 9),
      lastTrainingDate: subMonths(now, 2),
    },
  ];
}

// ============================================
// STATE LICENSES
// ============================================

function getStateLicenses(orgProfileId: string): InsertStateLicense[] {
  return [
    {
      id: genId(),
      orgProfileId,
      staffId: "staff-001",
      staffName: "Dr. Jennifer Smith, DVM",
      licenseType: "DVM",
      licenseNumber: "TX-VET-12345",
      issuingState: "TX",
      issuingAuthority: "Texas State Board of Veterinary Medical Examiners",
      issueDate: subMonths(now, 60),
      expirationDate: addMonths(now, 12),
      renewalFee: 150,
      status: "active",
      ceCreditsRequired: 20,
      ceCreditsCompleted: 16,
      lastRenewalDate: subMonths(now, 12),
      autoRenewal: true,
      renewalUrl: "https://www.veterinary.texas.gov/renewals",
    },
    {
      id: genId(),
      orgProfileId,
      staffId: "staff-001",
      staffName: "Dr. Jennifer Smith, DVM",
      licenseType: "DEA",
      licenseNumber: "AS1234567",
      issuingState: "Federal",
      issuingAuthority: "Drug Enforcement Administration",
      issueDate: subMonths(now, 30),
      expirationDate: addMonths(now, 6),
      renewalFee: 888,
      status: "expiring_soon",
      ceCreditsRequired: 0,
      ceCreditsCompleted: 0,
      lastRenewalDate: subMonths(now, 30),
      autoRenewal: false,
      renewalUrl: "https://www.deadiversion.usdoj.gov/",
    },
    {
      id: genId(),
      orgProfileId,
      staffId: "staff-002",
      staffName: "Dr. Andrew Johnson, DVM",
      licenseType: "DVM",
      licenseNumber: "TX-VET-23456",
      issuingState: "TX",
      issuingAuthority: "Texas State Board of Veterinary Medical Examiners",
      issueDate: subMonths(now, 42),
      expirationDate: addMonths(now, 8),
      renewalFee: 150,
      status: "active",
      ceCreditsRequired: 20,
      ceCreditsCompleted: 20,
      lastRenewalDate: subMonths(now, 16),
      autoRenewal: true,
      renewalUrl: "https://www.veterinary.texas.gov/renewals",
    },
    {
      id: genId(),
      orgProfileId,
      staffId: "staff-003",
      staffName: "Mary Kennedy, RVT",
      licenseType: "RVT",
      licenseNumber: "TX-RVT-34567",
      issuingState: "TX",
      issuingAuthority: "Texas State Board of Veterinary Medical Examiners",
      issueDate: subMonths(now, 36),
      expirationDate: addDays(now, 90),
      renewalFee: 75,
      status: "expiring_soon",
      ceCreditsRequired: 10,
      ceCreditsCompleted: 6,
      lastRenewalDate: subMonths(now, 12),
      autoRenewal: false,
      renewalUrl: "https://www.veterinary.texas.gov/renewals",
    },
    {
      id: genId(),
      orgProfileId,
      staffId: "staff-004",
      staffName: "Carlos Rodriguez",
      licenseType: "VACSP",
      licenseNumber: "TX-VACSP-45678",
      issuingState: "TX",
      issuingAuthority: "Texas State Board of Veterinary Medical Examiners",
      issueDate: subMonths(now, 9),
      expirationDate: addMonths(now, 6),
      renewalFee: 50,
      status: "active",
      ceCreditsRequired: 5,
      ceCreditsCompleted: 5,
      lastRenewalDate: subMonths(now, 9),
      autoRenewal: true,
      renewalUrl: "https://www.veterinary.texas.gov/renewals",
    },
    {
      id: genId(),
      orgProfileId,
      staffId: "facility",
      staffName: "Sunshine Animal Hospital",
      licenseType: "Facility",
      licenseNumber: "TX-FAC-98765",
      issuingState: "TX",
      issuingAuthority: "Texas State Board of Veterinary Medical Examiners",
      issueDate: subMonths(now, 48),
      expirationDate: addMonths(now, 12),
      renewalFee: 250,
      status: "active",
      ceCreditsRequired: 0,
      ceCreditsCompleted: 0,
      lastRenewalDate: subMonths(now, 12),
      autoRenewal: true,
      renewalUrl: "https://www.veterinary.texas.gov/renewals",
    },
  ];
}

// ============================================
// CE CREDITS
// ============================================

function getCECredits(orgProfileId: string): InsertCeCredit[] {
  return [
    {
      id: genId(),
      orgProfileId,
      staffId: "staff-001",
      staffName: "Dr. Jennifer Smith, DVM",
      courseName: "Advanced Anesthesia Techniques",
      provider: "AVMA Continuing Education",
      completedDate: subMonths(now, 1),
      credits: 4,
      category: "Clinical",
      approved: true,
    },
    {
      id: genId(),
      orgProfileId,
      staffId: "staff-001",
      staffName: "Dr. Jennifer Smith, DVM",
      courseName: "DEA Controlled Substance Management",
      provider: "VetFolio",
      completedDate: subMonths(now, 2),
      credits: 2,
      category: "Regulatory",
      approved: true,
    },
    {
      id: genId(),
      orgProfileId,
      staffId: "staff-001",
      staffName: "Dr. Jennifer Smith, DVM",
      courseName: "Emergency Medicine Update",
      provider: "WVC Conference",
      completedDate: subDays(now, 15),
      credits: 10,
      category: "Clinical",
      approved: true,
    },
    {
      id: genId(),
      orgProfileId,
      staffId: "staff-003",
      staffName: "Mary Kennedy, RVT",
      courseName: "Veterinary Dentistry for Technicians",
      provider: "NAVTA",
      completedDate: subDays(now, 30),
      credits: 3,
      category: "Clinical",
      approved: true,
    },
    {
      id: genId(),
      orgProfileId,
      staffId: "staff-003",
      staffName: "Mary Kennedy, RVT",
      courseName: "Client Communication Skills",
      provider: "VetBloom",
      completedDate: subMonths(now, 2),
      credits: 3,
      category: "Professional Development",
      approved: true,
    },
  ];
}

// ============================================
// RECONCILIATIONS
// ============================================

function getReconciliations(orgProfileId: string): InsertDeaReconciliation[] {
  return [
    {
      id: genId(),
      orgProfileId,
      reconciliationDate: now,
      reconciliationType: "daily",
      performedBy: "Dr. Jennifer Smith",
      substancesReconciled: 5,
      discrepancy: "none",
      discrepancyDetails: null,
      status: "complete",
      notes: "All controlled substances accounted for. Physical count matches log entries.",
      signedOff: true,
      signedOffBy: "Dr. Andrew Johnson",
      signedOffDate: now,
    },
    {
      id: genId(),
      orgProfileId,
      reconciliationDate: subDays(now, 1),
      reconciliationType: "daily",
      performedBy: "Mary Kennedy, RVT",
      substancesReconciled: 5,
      discrepancy: "none",
      discrepancyDetails: null,
      status: "complete",
      notes: "Daily reconciliation complete. No issues noted.",
      signedOff: true,
      signedOffBy: "Dr. Jennifer Smith",
      signedOffDate: subDays(now, 1),
    },
  ];
}

// ============================================
// PROFESSIONAL SERVICE CLIENTS (Patients)
// ============================================

function getClients(orgProfileId: string): InsertProfessionalServiceClient[] {
  return [
    {
      id: genId(),
      orgProfileId,
      clientType: "patient",
      name: "Max",
      species: "Canine",
      breed: "Golden Retriever",
      ownerName: "Johnson, Sarah",
      ownerEmail: "sarah.johnson@example.com",
      ownerPhone: "555-0101",
      microchipId: "985121033245678",
      status: "active",
      lastVisitDate: subDays(now, 7),
      notes: "Up to date on vaccinations. Last dental cleaning 6 months ago.",
    },
    {
      id: genId(),
      orgProfileId,
      clientType: "patient",
      name: "Bella",
      species: "Canine",
      breed: "Labrador Mix",
      ownerName: "Williams, Michael",
      ownerEmail: "m.williams@example.com",
      ownerPhone: "555-0102",
      microchipId: "985121033245679",
      status: "active",
      lastVisitDate: subDays(now, 3),
      notes: "Post-operative recovery from spay surgery. Follow-up in 10 days.",
    },
    {
      id: genId(),
      orgProfileId,
      clientType: "patient",
      name: "Rocky",
      species: "Canine",
      breed: "German Shepherd",
      ownerName: "Davis, Emily",
      ownerEmail: "emily.davis@example.com",
      ownerPhone: "555-0103",
      microchipId: "985121033245680",
      status: "active",
      lastVisitDate: now,
      notes: "Orthopedic surgery scheduled. Pre-operative bloodwork complete.",
    },
    {
      id: genId(),
      orgProfileId,
      clientType: "patient",
      name: "Whiskers",
      species: "Feline",
      breed: "Maine Coon",
      ownerName: "Thompson, Robert",
      ownerEmail: "r.thompson@example.com",
      ownerPhone: "555-0104",
      microchipId: "985121033245681",
      status: "active",
      lastVisitDate: subDays(now, 14),
      notes: "Chronic kidney disease management. Monthly bloodwork required.",
    },
  ];
}

// ============================================
// COMPLIANCE CHECKLISTS
// ============================================

function getChecklists(orgProfileId: string): InsertComplianceChecklist[] {
  return [
    {
      id: genId(),
      orgProfileId,
      checklistType: "dea_daily",
      checklistDate: now,
      completedBy: "Dr. Jennifer Smith",
      items: JSON.stringify([
        { item: "Safe secured and locked", completed: true },
        { item: "Access log reviewed", completed: true },
        { item: "Inventory count verified", completed: true },
        { item: "Temperature log checked", completed: true },
        { item: "No discrepancies noted", completed: true },
      ]),
      status: "complete",
      notes: "Morning checklist completed without issues.",
    },
    {
      id: genId(),
      orgProfileId,
      checklistType: "facility_inspection",
      checklistDate: subDays(now, 7),
      completedBy: "Carlos Rodriguez",
      items: JSON.stringify([
        { item: "Emergency exits clear", completed: true },
        { item: "Fire extinguishers inspected", completed: true },
        { item: "First aid kit stocked", completed: true },
        { item: "Biohazard disposal current", completed: true },
        { item: "Equipment calibrated", completed: true },
      ]),
      status: "complete",
      notes: "Weekly facility inspection complete.",
    },
  ];
}

// ============================================
// OSHA CHEMICALS (SDS Library)
// ============================================

function getOshaChemicals(orgProfileId: string): InsertOshaChemical[] {
  return [
    {
      id: genId(),
      orgProfileId,
      productName: "Isoflurane",
      manufacturer: "Piramal Healthcare",
      hazardClassification: "Acute Toxicity Category 4, Specific Target Organ Toxicity Category 3",
      storageLocation: "Anesthesia Cart - Surgery Suite",
      quantity: 6,
      unit: "bottles",
      sdsDocumentUrl: "/docs/sds/isoflurane-sds.pdf",
      sdsRevisionDate: subMonths(now, 6),
      sdsExpirationDate: addMonths(now, 30),
      pictograms: JSON.stringify(["health-hazard", "exclamation-mark"]),
      signalWord: "Warning",
      hazardStatements: JSON.stringify(["H332: Harmful if inhaled", "H336: May cause drowsiness or dizziness"]),
      precautionaryStatements: JSON.stringify(["P261: Avoid breathing vapors", "P271: Use only outdoors or in well-ventilated area"]),
      status: "active",
    },
    {
      id: genId(),
      orgProfileId,
      productName: "Sevoflurane",
      manufacturer: "AbbVie",
      hazardClassification: "Acute Toxicity Category 4",
      storageLocation: "Anesthesia Cart - Surgery Suite",
      quantity: 4,
      unit: "bottles",
      sdsDocumentUrl: "/docs/sds/sevoflurane-sds.pdf",
      sdsRevisionDate: subMonths(now, 3),
      sdsExpirationDate: addMonths(now, 33),
      pictograms: JSON.stringify(["exclamation-mark"]),
      signalWord: "Warning",
      hazardStatements: JSON.stringify(["H332: Harmful if inhaled"]),
      precautionaryStatements: JSON.stringify(["P261: Avoid breathing vapors"]),
      status: "active",
    },
    {
      id: genId(),
      orgProfileId,
      productName: "Formaldehyde 10% Neutral Buffered",
      manufacturer: "Fisher Scientific",
      hazardClassification: "Carcinogen Category 1A, Acute Toxicity Category 3, Skin Sensitizer",
      storageLocation: "Laboratory - Hazmat Cabinet",
      quantity: 2,
      unit: "gallons",
      sdsDocumentUrl: "/docs/sds/formaldehyde-sds.pdf",
      sdsRevisionDate: subMonths(now, 2),
      sdsExpirationDate: addMonths(now, 34),
      pictograms: JSON.stringify(["health-hazard", "skull-crossbones", "corrosion"]),
      signalWord: "Danger",
      hazardStatements: JSON.stringify(["H350: May cause cancer", "H301: Toxic if swallowed", "H317: May cause allergic skin reaction"]),
      precautionaryStatements: JSON.stringify(["P201: Obtain special instructions before use", "P280: Wear protective gloves/eye protection"]),
      status: "active",
    },
    {
      id: genId(),
      orgProfileId,
      productName: "Chlorhexidine Gluconate 2%",
      manufacturer: "Hibiclens",
      hazardClassification: "Eye Irritant Category 2A",
      storageLocation: "Exam Room Storage",
      quantity: 12,
      unit: "bottles",
      sdsDocumentUrl: "/docs/sds/chlorhexidine-sds.pdf",
      sdsRevisionDate: subMonths(now, 8),
      sdsExpirationDate: addMonths(now, 28),
      pictograms: JSON.stringify(["exclamation-mark"]),
      signalWord: "Warning",
      hazardStatements: JSON.stringify(["H319: Causes serious eye irritation"]),
      precautionaryStatements: JSON.stringify(["P264: Wash hands thoroughly after handling", "P305+P351+P338: IF IN EYES: Rinse cautiously with water"]),
      status: "active",
    },
    {
      id: genId(),
      orgProfileId,
      productName: "Ethanol 70% Disinfectant",
      manufacturer: "Decon Labs",
      hazardClassification: "Flammable Liquid Category 2",
      storageLocation: "Supply Closet",
      quantity: 8,
      unit: "liters",
      sdsDocumentUrl: "/docs/sds/ethanol-sds.pdf",
      sdsRevisionDate: subMonths(now, 4),
      sdsExpirationDate: addMonths(now, 32),
      pictograms: JSON.stringify(["flame"]),
      signalWord: "Danger",
      hazardStatements: JSON.stringify(["H225: Highly flammable liquid and vapor"]),
      precautionaryStatements: JSON.stringify(["P210: Keep away from heat/sparks/open flames", "P233: Keep container tightly closed"]),
      status: "active",
    },
  ];
}

// ============================================
// OSHA INJURY LOGS (Form 300)
// ============================================

function getOshaInjuryLogs(orgProfileId: string): InsertOshaInjuryLog[] {
  return [
    {
      id: genId(),
      orgProfileId,
      caseNumber: `${now.getFullYear()}-001`,
      employeeName: "Sarah Johnson",
      jobTitle: "Veterinary Technician",
      dateOfInjury: subMonths(now, 4),
      whereInjuryOccurred: "Surgery Suite A",
      descriptionOfInjury: "Minor laceration from surgical instrument during procedure",
      injuryOrIllness: "injury",
      bodyPartAffected: "Left hand - index finger",
      objectOrSubstanceCausedHarm: "Surgical scalpel",
      daysAwayFromWork: 0,
      daysJobTransfer: 0,
      daysRestricted: 2,
      oshaRecordable: true,
      deathOccurred: false,
      status: "closed",
      notes: "First aid administered. Employee returned to full duty after 2 days restricted work.",
    },
    {
      id: genId(),
      orgProfileId,
      caseNumber: `${now.getFullYear()}-002`,
      employeeName: "Michael Chen",
      jobTitle: "Kennel Attendant",
      dateOfInjury: subMonths(now, 2),
      whereInjuryOccurred: "Kennel Area B",
      descriptionOfInjury: "Dog bite while handling aggressive patient",
      injuryOrIllness: "injury",
      bodyPartAffected: "Right forearm",
      objectOrSubstanceCausedHarm: "Animal bite - large breed dog",
      daysAwayFromWork: 1,
      daysJobTransfer: 0,
      daysRestricted: 3,
      oshaRecordable: true,
      deathOccurred: false,
      status: "closed",
      notes: "Wound cleaned and dressed. Tetanus shot administered. Reviewed animal handling procedures with staff.",
    },
  ];
}

// ============================================
// OSHA SAFETY PROGRAMS (IIPP, EAP, etc.)
// ============================================

function getOshaSafetyPrograms(orgProfileId: string): InsertOshaSafetyProgram[] {
  return [
    {
      id: genId(),
      orgProfileId,
      programName: "Injury and Illness Prevention Program (IIPP)",
      programType: "iipp",
      description: "Comprehensive workplace safety program to identify and eliminate hazards, prevent injuries and illnesses, and ensure regulatory compliance.",
      responsiblePerson: "Dr. Jennifer Martinez",
      lastReviewDate: subMonths(now, 1),
      nextReviewDate: addMonths(now, 11),
      status: "active",
      sections: JSON.stringify([
        { title: "Management Commitment", content: "Leadership commitment to maintaining a safe workplace environment.", lastUpdated: subMonths(now, 1).toISOString() },
        { title: "Hazard Assessment", content: "Regular workplace inspections and hazard identification procedures.", lastUpdated: subMonths(now, 1).toISOString() },
        { title: "Hazard Correction", content: "Procedures for correcting identified hazards in a timely manner.", lastUpdated: subMonths(now, 1).toISOString() },
        { title: "Training", content: "Initial and ongoing safety training for all employees.", lastUpdated: subMonths(now, 1).toISOString() },
      ]),
    },
    {
      id: genId(),
      orgProfileId,
      programName: "Emergency Action Plan (EAP)",
      programType: "eap",
      description: "Procedures for emergency evacuation, fire response, severe weather, and other emergency situations.",
      responsiblePerson: "Dr. Jennifer Martinez",
      lastReviewDate: subMonths(now, 2),
      nextReviewDate: addMonths(now, 10),
      status: "active",
      sections: JSON.stringify([
        { title: "Evacuation Routes", content: "Primary and secondary evacuation routes posted at all exits.", lastUpdated: subMonths(now, 2).toISOString() },
        { title: "Assembly Points", content: "Designated assembly areas in parking lot for headcount.", lastUpdated: subMonths(now, 2).toISOString() },
        { title: "Emergency Contacts", content: "911, Fire Department, Poison Control, and management contacts.", lastUpdated: subMonths(now, 2).toISOString() },
      ]),
    },
    {
      id: genId(),
      orgProfileId,
      programName: "Hazard Communication Program",
      programType: "hazcom",
      description: "OSHA HazCom 2012 compliant program for chemical hazard communication and SDS management.",
      responsiblePerson: "Lisa Thompson",
      lastReviewDate: subMonths(now, 3),
      nextReviewDate: addMonths(now, 9),
      status: "active",
      sections: JSON.stringify([
        { title: "Chemical Inventory", content: "Maintained list of all hazardous chemicals on site.", lastUpdated: subMonths(now, 3).toISOString() },
        { title: "SDS Library", content: "Safety Data Sheets accessible to all employees electronically and in binder.", lastUpdated: subMonths(now, 3).toISOString() },
        { title: "Container Labeling", content: "All secondary containers properly labeled with chemical identity and hazards.", lastUpdated: subMonths(now, 3).toISOString() },
      ]),
    },
    {
      id: genId(),
      orgProfileId,
      programName: "Bloodborne Pathogen Exposure Control Plan",
      programType: "bbp",
      description: "OSHA 29 CFR 1910.1030 compliant exposure control plan for bloodborne pathogens.",
      responsiblePerson: "Dr. Robert Williams",
      lastReviewDate: subMonths(now, 1),
      nextReviewDate: addMonths(now, 11),
      status: "active",
      sections: JSON.stringify([
        { title: "Exposure Determination", content: "Job classifications with occupational exposure identified.", lastUpdated: subMonths(now, 1).toISOString() },
        { title: "Engineering Controls", content: "Sharps containers, biosafety cabinets, and ventilation systems.", lastUpdated: subMonths(now, 1).toISOString() },
        { title: "PPE Requirements", content: "Gloves, face shields, lab coats required for exposure tasks.", lastUpdated: subMonths(now, 1).toISOString() },
        { title: "Post-Exposure Protocol", content: "Immediate response and medical evaluation procedures.", lastUpdated: subMonths(now, 1).toISOString() },
      ]),
    },
    {
      id: genId(),
      orgProfileId,
      programName: "Radiation Safety Program",
      programType: "radiation",
      description: "Radiation protection program for diagnostic X-ray equipment use per state regulations.",
      responsiblePerson: "Dr. Jennifer Martinez",
      lastReviewDate: subMonths(now, 2),
      nextReviewDate: addMonths(now, 10),
      status: "active",
      sections: JSON.stringify([
        { title: "Radiation Safety Officer", content: "Dr. Martinez designated as RSO with full authority.", lastUpdated: subMonths(now, 2).toISOString() },
        { title: "Dosimetry", content: "Monthly badge readings through Landauer dosimetry service.", lastUpdated: subMonths(now, 2).toISOString() },
        { title: "Equipment Inspection", content: "Annual X-ray equipment inspection by state health department.", lastUpdated: subMonths(now, 2).toISOString() },
        { title: "ALARA", content: "As Low As Reasonably Achievable principles enforced.", lastUpdated: subMonths(now, 2).toISOString() },
      ]),
    },
  ];
}

// ============================================
// OSHA RADIATION EXPOSURE RECORDS
// ============================================

function getOshaRadiationExposure(orgProfileId: string): InsertOshaRadiationExposure[] {
  return [
    {
      id: genId(),
      orgProfileId,
      employeeName: "Dr. Jennifer Martinez",
      jobTitle: "Veterinarian / RSO",
      badgeNumber: `RAD-${now.getFullYear()}-001`,
      monitoringPeriod: "monthly",
      periodStart: subMonths(now, 1),
      periodEnd: now,
      deepDose: "0.02",
      eyeDose: "0.01",
      shallowDose: "0.03",
      cumulativeYearDose: "0.18",
      actionLevel: false,
      exceedsLimit: false,
      lastBadgeChange: subMonths(now, 1),
      status: "current",
      notes: "Within normal limits. No action required.",
    },
    {
      id: genId(),
      orgProfileId,
      employeeName: "Sarah Johnson",
      jobTitle: "Veterinary Technician",
      badgeNumber: `RAD-${now.getFullYear()}-002`,
      monitoringPeriod: "monthly",
      periodStart: subMonths(now, 1),
      periodEnd: now,
      deepDose: "0.05",
      eyeDose: "0.03",
      shallowDose: "0.06",
      cumulativeYearDose: "0.45",
      actionLevel: false,
      exceedsLimit: false,
      lastBadgeChange: subMonths(now, 1),
      status: "current",
      notes: "Slightly elevated due to increased radiology workload. Monitoring closely.",
    },
    {
      id: genId(),
      orgProfileId,
      employeeName: "Emily Rodriguez",
      jobTitle: "Radiology Technician",
      badgeNumber: `RAD-${now.getFullYear()}-003`,
      monitoringPeriod: "monthly",
      periodStart: subMonths(now, 1),
      periodEnd: now,
      deepDose: "0.08",
      eyeDose: "0.05",
      shallowDose: "0.09",
      cumulativeYearDose: "0.72",
      actionLevel: false,
      exceedsLimit: false,
      lastBadgeChange: subMonths(now, 1),
      status: "current",
      notes: "Primary radiology staff. All readings within acceptable limits.",
    },
  ];
}

// ============================================
// OSHA PPE ASSESSMENTS
// ============================================

function getOshaPpeAssessments(orgProfileId: string): InsertOshaPpeAssessment[] {
  return [
    {
      id: genId(),
      orgProfileId,
      workArea: "surgery",
      workAreaName: "Surgery Suite A",
      assessmentDate: subMonths(now, 2),
      assessedBy: "Dr. Jennifer Martinez",
      hazardsIdentified: JSON.stringify(["Sharp instruments", "Blood/bodily fluid exposure", "Chemical splash (anesthetics)", "Laser hazards"]),
      ppeRequired: JSON.stringify([
        { type: "Gloves", specification: "Sterile surgical gloves", taskRequiring: "All surgical procedures" },
        { type: "Eye Protection", specification: "Safety glasses or face shield", taskRequiring: "Procedures with splash risk" },
        { type: "Gown", specification: "Fluid-resistant surgical gown", taskRequiring: "All surgical procedures" },
        { type: "Mask", specification: "Surgical mask or N95 for aerosol-generating procedures", taskRequiring: "All procedures" },
      ]),
      certificationDate: subMonths(now, 2),
      certifiedBy: "Dr. Jennifer Martinez",
      nextReviewDate: addMonths(now, 10),
      status: "current",
    },
    {
      id: genId(),
      orgProfileId,
      workArea: "radiology",
      workAreaName: "Radiology Suite",
      assessmentDate: subMonths(now, 2),
      assessedBy: "Dr. Jennifer Martinez",
      hazardsIdentified: JSON.stringify(["Ionizing radiation", "Animal handling injuries", "Heavy lifting"]),
      ppeRequired: JSON.stringify([
        { type: "Lead Apron", specification: "0.5mm Pb equivalent", taskRequiring: "All radiographic procedures" },
        { type: "Thyroid Shield", specification: "0.5mm Pb equivalent", taskRequiring: "All radiographic procedures" },
        { type: "Lead Gloves", specification: "0.25mm Pb equivalent", taskRequiring: "Holding animals during exposure" },
        { type: "Dosimeter Badge", specification: "Landauer InLight badge", taskRequiring: "All radiation work" },
      ]),
      certificationDate: subMonths(now, 2),
      certifiedBy: "Dr. Jennifer Martinez",
      nextReviewDate: addMonths(now, 10),
      status: "current",
    },
    {
      id: genId(),
      orgProfileId,
      workArea: "laboratory",
      workAreaName: "In-House Laboratory",
      assessmentDate: subMonths(now, 3),
      assessedBy: "Lisa Thompson",
      hazardsIdentified: JSON.stringify(["Chemical exposure", "Biological specimens", "Sharps", "Formaldehyde"]),
      ppeRequired: JSON.stringify([
        { type: "Gloves", specification: "Nitrile exam gloves", taskRequiring: "All sample handling" },
        { type: "Lab Coat", specification: "Fluid-resistant lab coat", taskRequiring: "All laboratory work" },
        { type: "Eye Protection", specification: "Safety glasses with side shields", taskRequiring: "Chemical handling" },
        { type: "Face Shield", specification: "Full face shield", taskRequiring: "Formalin handling" },
      ]),
      certificationDate: subMonths(now, 3),
      certifiedBy: "Dr. Robert Williams",
      nextReviewDate: addMonths(now, 9),
      status: "current",
    },
    {
      id: genId(),
      orgProfileId,
      workArea: "kennel",
      workAreaName: "Kennel & Boarding Area",
      assessmentDate: subMonths(now, 1),
      assessedBy: "Lisa Thompson",
      hazardsIdentified: JSON.stringify(["Animal bites/scratches", "Slip hazards", "Cleaning chemical exposure", "Noise"]),
      ppeRequired: JSON.stringify([
        { type: "Gloves", specification: "Heavy-duty bite-resistant gloves for aggressive animals", taskRequiring: "Handling aggressive patients" },
        { type: "Safety Footwear", specification: "Non-slip, closed-toe shoes", taskRequiring: "All kennel work" },
        { type: "Eye Protection", specification: "Safety glasses", taskRequiring: "Pressure washing" },
        { type: "Hearing Protection", specification: "Ear plugs (NRR 25+)", taskRequiring: "Extended kennel work with barking" },
      ]),
      certificationDate: subMonths(now, 1),
      certifiedBy: "Lisa Thompson",
      nextReviewDate: addMonths(now, 11),
      status: "current",
    },
  ];
}

// ============================================
// MAIN SEED FUNCTION
// ============================================

export async function seedProfessionalServices(orgProfileId?: string) {
  logger.info("🏥 Seeding Professional Services (Traditional Track)...");

  try {
    // Get a demo org profile ID if not provided
    let targetOrgId = orgProfileId;
    if (!targetOrgId) {
      const [demoOrg] = await db
        .select({ id: orgProfiles.id })
        .from(orgProfiles)
        .limit(1);
      
      if (demoOrg) {
        targetOrgId = demoOrg.id;
      } else {
        logger.info("⚠️  No organization found. Skipping professional services seed.");
        return { success: false, message: "No organization found" };
      }
    }

    logger.info(`📋 Seeding for organization: ${targetOrgId}`);

    // Check if DEA data already exists
    const existingSubstances = await db
      .select()
      .from(controlledSubstances)
      .where(eq(controlledSubstances.orgProfileId, targetOrgId))
      .limit(1);

    // Check if OSHA data already exists
    const existingOshaChemicals = await db
      .select()
      .from(oshaChemicals)
      .where(eq(oshaChemicals.orgProfileId, targetOrgId))
      .limit(1);

    const counts: Record<string, number> = {};

    // Seed DEA data if not exists
    if (existingSubstances.length > 0) {
      logger.info("  ℹ️  DEA data already exists. Skipping DEA seed.");
    } else {
      // Seed controlled substances
      const substances = getControlledSubstances(targetOrgId);
      await db.insert(controlledSubstances).values(substances);
      logger.info(`  ✓ Created ${substances.length} controlled substance containers`);
      counts.substances = substances.length;

      // Seed authorized personnel
      const personnel = getAuthorizedPersonnel(targetOrgId);
      await db.insert(deaAuthorizedPersonnel).values(personnel);
      logger.info(`  ✓ Created ${personnel.length} authorized personnel records`);
      counts.personnel = personnel.length;

      // Seed reconciliations
      const reconciliations = getReconciliations(targetOrgId);
      await db.insert(deaReconciliations).values(reconciliations);
      logger.info(`  ✓ Created ${reconciliations.length} reconciliation records`);
      counts.reconciliations = reconciliations.length;
    }

    // Always seed these as they may be missing
    const existingLicenses = await db
      .select()
      .from(stateLicenses)
      .where(eq(stateLicenses.orgProfileId, targetOrgId))
      .limit(1);

    if (existingLicenses.length === 0) {
      const licenses = getStateLicenses(targetOrgId);
      await db.insert(stateLicenses).values(licenses);
      logger.info(`  ✓ Created ${licenses.length} state license records`);
      counts.licenses = licenses.length;

      const credits = getCECredits(targetOrgId);
      await db.insert(ceCredits).values(credits);
      logger.info(`  ✓ Created ${credits.length} CE credit records`);
      counts.ceCredits = credits.length;

      const clients = getClients(targetOrgId);
      await db.insert(professionalServiceClients).values(clients);
      logger.info(`  ✓ Created ${clients.length} patient records`);
      counts.clients = clients.length;

      const checklists = getChecklists(targetOrgId);
      await db.insert(complianceChecklists).values(checklists);
      logger.info(`  ✓ Created ${checklists.length} compliance checklists`);
      counts.checklists = checklists.length;
    }

    // Seed OSHA data if not exists
    if (existingOshaChemicals.length > 0) {
      logger.info("  ℹ️  OSHA data already exists. Skipping OSHA seed.");
    } else {
      // Seed OSHA chemicals (SDS Library)
      const chemicals = getOshaChemicals(targetOrgId);
      await db.insert(oshaChemicals).values(chemicals);
      logger.info(`  ✓ Created ${chemicals.length} OSHA chemical/SDS records`);
      counts.oshaChemicals = chemicals.length;

      // Seed OSHA injury logs
      const injuries = getOshaInjuryLogs(targetOrgId);
      await db.insert(oshaInjuryLogs).values(injuries);
      logger.info(`  ✓ Created ${injuries.length} OSHA injury log records`);
      counts.oshaInjuries = injuries.length;

      // Seed OSHA safety programs
      const safetyPrograms = getOshaSafetyPrograms(targetOrgId);
      await db.insert(oshaSafetyPrograms).values(safetyPrograms);
      logger.info(`  ✓ Created ${safetyPrograms.length} OSHA safety programs`);
      counts.oshaSafetyPrograms = safetyPrograms.length;

      // Seed OSHA radiation exposure records
      const radiationRecords = getOshaRadiationExposure(targetOrgId);
      await db.insert(oshaRadiationExposure).values(radiationRecords);
      logger.info(`  ✓ Created ${radiationRecords.length} OSHA radiation exposure records`);
      counts.oshaRadiation = radiationRecords.length;

      // Seed OSHA PPE assessments
      const ppeAssessments = getOshaPpeAssessments(targetOrgId);
      await db.insert(oshaPpeAssessments).values(ppeAssessments);
      logger.info(`  ✓ Created ${ppeAssessments.length} OSHA PPE assessments`);
      counts.oshaPpe = ppeAssessments.length;
    }

    logger.info("✅ Professional Services seed complete!");
    return { 
      success: true, 
      message: "Seeded successfully",
      counts
    };
  } catch (error) {
    logger.error("❌ Error seeding professional services:", error);
    return { success: false, error: String(error) };
  }
}

export default seedProfessionalServices;
