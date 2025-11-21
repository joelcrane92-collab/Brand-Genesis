import { GoogleGenAI, Type, Schema } from "@google/genai";
import { BrandTextData, ImageSize } from "../types";

// Initialize the client safely. 
// Note: We must re-instantiate this before calls if the key changes, 
// but effectively in this env, we rely on process.env.API_KEY being populated.
const getAiClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const checkApiKeySelection = async (): Promise<boolean> => {
  if (window.aistudio && window.aistudio.hasSelectedApiKey) {
    return await window.aistudio.hasSelectedApiKey();
  }
  return true; // Fallback for dev environments without the wrapper
};

export const promptApiKeySelection = async (): Promise<void> => {
  if (window.aistudio && window.aistudio.openSelectKey) {
    await window.aistudio.openSelectKey();
  }
};

const brandSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    companyName: { type: Type.STRING, description: "A creative name for the company based on the mission." },
    missionSummary: { type: Type.STRING, description: "A concise 1-sentence summary of the mission." },
    colors: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          hex: { type: Type.STRING, description: "Hex code, e.g., #FF5733" },
          name: { type: Type.STRING, description: "Creative color name" },
          usage: { type: Type.STRING, description: "Usage note (e.g., Primary Action, Background)" },
        },
        required: ["hex", "name", "usage"]
      },
      description: "A palette of exactly 5 harmonious colors."
    },
    fonts: {
      type: Type.OBJECT,
      properties: {
        headerFont: { type: Type.STRING, description: "Name of a Google Font for headers." },
        bodyFont: { type: Type.STRING, description: "Name of a Google Font for body text." },
        reasoning: { type: Type.STRING, description: "Why these fonts pair well." },
      },
      required: ["headerFont", "bodyFont", "reasoning"]
    },
    logoPrompt: { type: Type.STRING, description: "A highly detailed prompt to generate a minimalist, vector-style primary logo." },
    secondaryMarkPrompt: { type: Type.STRING, description: "A prompt to generate a simplified secondary brand mark or icon." }
  },
  required: ["companyName", "missionSummary", "colors", "fonts", "logoPrompt", "secondaryMarkPrompt"]
};

export const generateBrandTextStrategy = async (mission: string): Promise<BrandTextData> => {
  const ai = getAiClient();
  const model = "gemini-3-pro-preview";

  const response = await ai.models.generateContent({
    model,
    contents: `Create a comprehensive brand identity for a company with this mission: "${mission}". 
    The output must be valid JSON matching the schema. 
    Ensure colors are high contrast and modern. 
    Ensure fonts are real, popular Google Fonts.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: brandSchema,
      systemInstruction: "You are a world-class Brand Strategist and Creative Director.",
    },
  });

  if (!response.text) throw new Error("No text returned from API");
  return JSON.parse(response.text) as BrandTextData;
};

export const generateBrandImage = async (prompt: string, size: ImageSize): Promise<string> => {
  const ai = getAiClient();
  const model = "gemini-3-pro-image-preview"; // Specific model requirement

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [{ text: prompt }]
    },
    config: {
      imageConfig: {
        imageSize: size, // 1K, 2K, 4K
        aspectRatio: "1:1",
      }
    }
  });

  // Extract image
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData && part.inlineData.data) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image data found in response");
};

export const createChatSession = (context: string) => {
  const ai = getAiClient();
  const model = "gemini-3-pro-preview"; // Chat requirement

  return ai.chats.create({
    model,
    config: {
      systemInstruction: `You are a Brand Assistant bot. 
      The user is currently viewing a brand identity with the following context: ${context}.
      Answer questions about branding, design choices, or marketing strategy based on this identity.
      Keep answers concise and helpful.`,
    }
  });
};
