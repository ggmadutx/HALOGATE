import type { Express } from "express";
import { registerRoutes as registerblockchainAttestationRoutests } from "./routes/blockchainAttestationRoutes";
import { registerRoutes as registerblockchainCompliancets } from "./routes/blockchainCompliance";
import { registerRoutes as registerblockchainComplianceGapsRoutests } from "./routes/blockchainComplianceGapsRoutes";
import { registerRoutes as registerblockchainDominanceRoutests } from "./routes/blockchainDominanceRoutes";
import { registerRoutes as registerchainConnectorts } from "./routes/chainConnector";
import { registerRoutes as registerchainEvidenceRoutests } from "./routes/chainEvidenceRoutes";
import { registerRoutes as registertestnetAnchorRoutests } from "./routes/testnetAnchorRoutes";
import { registerRoutes as registertravelRuleDemots } from "./routes/travelRuleDemo";
import { registerRoutes as registerstablecoinReservets } from "./routes/stablecoinReserve";
import { registerRoutes as registercustodyDoctrineSeedRoutests } from "./routes/custodyDoctrineSeedRoutes";
import { registerRoutes as registercustodyOutsourcingts } from "./routes/custodyOutsourcing";
import { registerRoutes as registerprotocolSecurityRoutests } from "./routes/protocolSecurityRoutes";
import { registerRoutes as registerdaoGovernanceDemoRoutests } from "./routes/daoGovernanceDemoRoutes";

export function registerBlockchainVaspRoutes(app: Express) {
  registerblockchainAttestationRoutests(app);
  registerblockchainCompliancets(app);
  registerblockchainComplianceGapsRoutests(app);
  registerblockchainDominanceRoutests(app);
  registerchainConnectorts(app);
  registerchainEvidenceRoutests(app);
  registertestnetAnchorRoutests(app);
  registertravelRuleDemots(app);
  registerstablecoinReservets(app);
  registercustodyDoctrineSeedRoutests(app);
  registercustodyOutsourcingts(app);
  registerprotocolSecurityRoutests(app);
  registerdaoGovernanceDemoRoutests(app);
}
