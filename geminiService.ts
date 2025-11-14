import { GoogleGenAI, GenerateContentConfig } from "@google/genai";

export const runGemini = async (prompt: string, config?: GenerateContentConfig): Promise<string> => {
  // Assume process.env.API_KEY is available in the environment
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: config,
    });
    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error) {
        return `An error occurred: ${error.message}`;
    }
    return "An unknown error occurred while contacting the AI model.";
  }
};

export const runGeminiMultimodal = async (prompt: string, imageBase64: string, mimeType: string, config?: GenerateContentConfig): Promise<string> => {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set");
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const imagePart = {
        inlineData: {
            mimeType,
            data: imageBase64,
        },
    };

    const textPart = {
        text: prompt,
    };

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash', // This model supports multimodal
            contents: { parts: [textPart, imagePart] },
            config: config,
        });
        return response.text;
    } catch (error) {
        console.error("Error calling Gemini API for multimodal:", error);
        if (error instanceof Error) {
            return `An error occurred: ${error.message}`;
        }
        return "An unknown error occurred while contacting the AI model.";
    }
};