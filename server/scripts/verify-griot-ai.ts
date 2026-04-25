/**
 * Griot AI Verification Script
 * This script verifies the multi-provider configuration and switchboard logic.
 */
import { AnthropicProvider, VertexAIProvider } from "../services/aiProviders";

async function verify() {
  console.log("--- Griot AI Configuration Verification ---");

  const anthropicKey =
    process.env.ANTHROPIC_API_KEY || process.env.AI_INTEGRATIONS_ANTHROPIC_API_KEY;
  const googleProject = process.env.GOOGLE_PROJECT_ID;
  const googleLocation = process.env.GOOGLE_LOCATION || "us-central1";

  console.log(`Anthropic Configured: ${anthropicKey ? "YES" : "NO"}`);
  console.log(`Vertex AI Configured: ${googleProject ? "YES" : "NO"}`);
  if (googleProject) {
    console.log(`Vertex Project: ${googleProject}`);
    console.log(`Vertex Location: ${googleLocation}`);
  }

  console.log("\n--- Provider Initialization Test ---");
  try {
    const ap = new AnthropicProvider(anthropicKey || "mock-key");
    console.log("✅ AnthropicProvider initialized");
  } catch (e) {
    console.log("❌ AnthropicProvider failed:", e);
  }

  try {
    const vp = new VertexAIProvider(googleProject || "mock-project", googleLocation);
    console.log("✅ VertexAIProvider initialized");
  } catch (e) {
    console.log("❌ VertexAIProvider failed:", e);
  }

  console.log("\n--- Logic Flow Verification ---");
  const isHeavyTask = true; // e.g., risk_assessment
  const hasVertex = !!googleProject;

  const primaryName = hasVertex ? "VertexAI (Gemini)" : "Anthropic (Claude)";
  const model = hasVertex
    ? isHeavyTask
      ? "gemini-1.5-pro-002"
      : "gemini-1.5-flash-002"
    : "claude-sonnet-4-5-20250929";

  console.log(`Task Type: ${isHeavyTask ? "Heavy (Risk/Policy)" : "Light (Advisor)"}`);
  console.log(`Determined Primary Provider: ${primaryName}`);
  console.log(`Determined Model: ${model}`);

  console.log("\n--- Verification Complete ---");
}

verify().catch(console.error);
