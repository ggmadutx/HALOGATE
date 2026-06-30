import type { Express } from "express";
import { registerRoutes as registeraiAgentGovernancets } from "./routes/aiAgentGovernance";
import { registerRoutes as registeraiAgentRoutests } from "./routes/aiAgentRoutes";
import { registerRoutes as registeraiAssistantRoutests } from "./routes/aiAssistantRoutes";
import { registerRoutes as registeraiFeedbackts } from "./routes/aiFeedback";
import { registerRoutes as registeraiGovernanceRoutests } from "./routes/aiGovernanceRoutes";
import { registerRoutes as registeraiImpactAssessmentRoutests } from "./routes/aiImpactAssessmentRoutes";
import { registerRoutes as registeraiRecommendationsts } from "./routes/aiRecommendations";
import { registerRoutes as registeraiTemplatests } from "./routes/aiTemplates";
import { registerRoutes as registeraiValidationts } from "./routes/aiValidation";
import { registerRoutes as registerautonomousAgentRoutests } from "./routes/autonomousAgentRoutes";
import { registerRoutes as registerautonomousAgentsts } from "./routes/autonomousAgents";
import { registerRoutes as registergriotActionsRoutests } from "./routes/griotActionsRoutes";
import { registerRoutes as registerneuralBriefingRoutests } from "./routes/neuralBriefingRoutes";
import { registerRoutes as registerpredictiveAgentRoutests } from "./routes/predictiveAgentRoutes";
import { registerRoutes as registerpredictiveRoutests } from "./routes/predictiveRoutes";
import { registerRoutes as registerreasoningNexusRoutests } from "./routes/reasoningNexusRoutes";

export function registerAiAgentRoutes(app: Express) {
  registeraiAgentGovernancets(app);
  registeraiAgentRoutests(app);
  registeraiAssistantRoutests(app);
  registeraiFeedbackts(app);
  registeraiGovernanceRoutests(app);
  registeraiImpactAssessmentRoutests(app);
  registeraiRecommendationsts(app);
  registeraiTemplatests(app);
  registeraiValidationts(app);
  registerautonomousAgentRoutests(app);
  registerautonomousAgentsts(app);
  registergriotActionsRoutests(app);
  registerneuralBriefingRoutests(app);
  registerpredictiveAgentRoutests(app);
  registerpredictiveRoutests(app);
  registerreasoningNexusRoutests(app);
}
