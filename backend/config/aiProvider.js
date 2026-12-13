import { createOpenRouter } from "@openrouter/ai-sdk-provider";

// Connect to OpenRouter LLM provider
export function getLanguageModel() {
  const apikey = process.env.OPENROUTER_API_KEY;

  if (!apikey) {
    throw new Error("OPENROUTER_API_KEY is not provided.");
  }

  const baseURL = process.env.OPENROUTER_BASE_URL;

  const openrouter = createOpenRouter({
    apiKey: apikey,
    ...(baseURL ? { baseURL } : {}),
  });

  const modelName = process.env.OPENROUTER_MODEL_NAME;

  if (!modelName) {
    throw new Error("OPENROUTER_MODEL_NAME is not provided.");
  }
  return openrouter(modelName);
}

// Connect to OpenRouter image generation model
export function getImageModel() {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is not provided.");
  }

  const baseURL = process.env.OPENROUTER_BASE_URL;
  const openrouter = createOpenRouter({
    apiKey,
    ...(baseURL ? { baseURL } : {}),
  });

  const modelName =
    process.env.OPENROUTER_IMAGE_MODEL || process.env.OPENROUTER_IMAGE_MODEL_NAME;

  if (!modelName) {
    throw new Error("OPENROUTER_IMAGE_MODEL is not provided.");
  }

  return openrouter.imageModel(modelName);
}
