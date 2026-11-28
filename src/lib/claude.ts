import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod";
import { SYSTEM_PROMPT } from "./prompts";

const MODEL = process.env.LESSON_PLANNER_MODEL || "claude-opus-5-5";
type Effort = "low" | "medium" | "high" | "xhigh" | "max";
const EFFORT = (process.env.LESSON_PLANNER_EFFORT as Effort | undefined) || "medium";

let client: Anthropic | null = null;
function getClient(): Anthropic {
  // Reads ANTHROPIC_API_KEY from the environment.
  client ??= new Anthropic();
  return client;
}

export class GenerationError extends Error {
  constructor(
    message: string,
    readonly status = 502,
  ) {
    super(message);
  }
}

/** Ask Claude for a structured result that matches `schema`. */
export async function generateStructured<S extends z.ZodType>(schema: S, prompt: string): Promise<z.infer<S>> {
  if (!process.env.ANTHROPIC_API_KEY && !process.env.ANTHROPIC_AUTH_TOKEN) {
    throw new GenerationError(
      "No Anthropic API key is set. Copy .env.example to .env.local, add your key, then restart the app.",
      500,
    );
  }
  let response;
  try {
    response = await getClient().beta.messages.parse({
      model: MODEL,
      max_tokens: 16000,
      // If the model declines, the API retries on a suitable fallback model in the same call.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: EFFORT, format: betaZodOutputFormat(schema) },
      system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: prompt }],
    });
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) {
      throw new GenerationError("The Anthropic API key is missing or invalid. Check ANTHROPIC_API_KEY in .env.local.", 500);
    }
    if (error instanceof Anthropic.RateLimitError) {
      throw new GenerationError("Too many requests right now. Wait a moment and try again.", 429);
    }
    if (error instanceof Anthropic.APIConnectionError) {
      throw new GenerationError("Couldn't reach the Anthropic API. Check your internet connection.", 503);
    }
    if (error instanceof Anthropic.APIError) {
      throw new GenerationError(`The AI service returned an error (${error.status}): ${error.message}`);
    }
    throw error;
  }

  if (response.stop_reason === "refusal") {
    throw new GenerationError("The AI declined to write this plan. Try rewording the topic or notes.", 422);
  }
  if (response.stop_reason === "max_tokens") {
    throw new GenerationError("The plan was too long and got cut off. Try fewer lessons or shorter notes.");
  }
  if (!response.parsed_output) {
    throw new GenerationError("The AI returned a plan in an unexpected format. Please try again.");
  }
  return response.parsed_output as z.infer<S>;
}
