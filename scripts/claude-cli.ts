#!/usr/bin/env npx tsx
/**
 * Claude CLI Chat Tool
 * 
 * Interactive command-line chat with Claude using Replit AI Integrations.
 * Usage: npx tsx scripts/claude-cli.ts
 * 
 * Commands during chat:
 *   /clear - Clear conversation history
 *   /exit or /quit - Exit the chat
 *   /model <name> - Switch model (opus, sonnet, haiku)
 */

import Anthropic from "@anthropic-ai/sdk";
import * as readline from "readline";

const anthropic = new Anthropic({
  apiKey: process.env.AI_INTEGRATIONS_ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY,
});

type Message = { role: "user" | "assistant"; content: string };

let conversationHistory: Message[] = [];
let currentModel = "claude-sonnet-4-5";

const modelMap: Record<string, string> = {
  opus: "claude-opus-4-5",
  sonnet: "claude-sonnet-4-5",
  haiku: "claude-haiku-4-5",
};

async function chat(userMessage: string): Promise<string> {
  conversationHistory.push({ role: "user", content: userMessage });

  try {
    const response = await anthropic.messages.create({
      model: currentModel,
      max_tokens: 4096,
      messages: conversationHistory,
    });

    const assistantMessage = response.content[0];
    const text = assistantMessage.type === "text" ? assistantMessage.text : "";
    
    conversationHistory.push({ role: "assistant", content: text });
    return text;
  } catch (error) {
    conversationHistory.pop(); // Remove failed user message
    throw error;
  }
}

function printHelp(): void {
  console.log("\n Commands:");
  console.log("  /clear  - Clear conversation history");
  console.log("  /model <opus|sonnet|haiku> - Switch model");
  console.log("  /exit or /quit - Exit the chat\n");
}

async function main(): Promise<void> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  console.log("\n Claude CLI Chat");
  console.log("================");
  console.log(` Model: ${currentModel}`);
  console.log(" Type /help for commands, /exit to quit\n");

  const prompt = (): void => {
    rl.question("You: ", async (input) => {
      if (input === null) {
        console.log("\nGoodbye!\n");
        rl.close();
        return;
      }

      const trimmed = input.trim();

      if (!trimmed) {
        prompt();
        return;
      }

      // Handle commands
      if (trimmed.startsWith("/")) {
        const [cmd, ...args] = trimmed.slice(1).split(" ");
        
        switch (cmd.toLowerCase()) {
          case "exit":
          case "quit":
            console.log("\nGoodbye!\n");
            rl.close();
            process.exit(0);
            break;
          case "clear":
            conversationHistory = [];
            console.log("\n[Conversation cleared]\n");
            break;
          case "model":
            const modelArg = args[0]?.toLowerCase();
            if (modelArg && modelMap[modelArg]) {
              currentModel = modelMap[modelArg];
              console.log(`\n[Switched to ${currentModel}]\n`);
            } else {
              console.log("\n[Usage: /model <opus|sonnet|haiku>]\n");
            }
            break;
          case "help":
            printHelp();
            break;
          default:
            console.log("\n[Unknown command. Type /help for available commands]\n");
        }
        prompt();
        return;
      }

      // Send message to Claude
      try {
        process.stdout.write("\nClaude: ");
        const response = await chat(trimmed);
        console.log(response + "\n");
      } catch (error) {
        console.error("\n[Error:", error instanceof Error ? error.message : "Unknown error", "]\n");
      }

      prompt();
    });
  };

  prompt();
}

main().catch(console.error);
