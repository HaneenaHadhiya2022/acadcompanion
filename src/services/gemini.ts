import { GoogleGenerativeAI } from "@google/generative-ai";

export async function askGemini(prompt: string): Promise<string> {
  const key = process.env.EXPO_PUBLIC_GEMINI_API_KEY?.replace(/^\"|\"$/g, "")?.trim();

  if (!key) {
    throw new Error("Gemini API key missing. Set EXPO_PUBLIC_GEMINI_API_KEY in your .env");
  }

  try {
    const genAI = new GoogleGenerativeAI(key);
    
    try {
      // First try the primary model
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
      const result = await model.generateContent(prompt);
      return result.response.text().trim() || "Sorry, I couldn't generate a response.";
    } catch (primaryError: any) {
      // If we hit a 503 (high demand) on 2.5-flash, fallback to 1.5-flash
      if (primaryError.message?.includes("503") || primaryError.status === 503) {
        console.warn("Gemini 2.5 is busy. Falling back to Gemini 1.5-flash...");
        const fallbackModel = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await fallbackModel.generateContent(prompt);
        return result.response.text().trim() || "Sorry, I couldn't generate a response.";
      }
      throw primaryError; // Re-throw if it's not a 503
    }

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    
    // Provide a more user-friendly error message for 503s if both fail
    if (error.message?.includes("503") || error.message?.includes("high demand")) {
      throw new Error("The AI Tutor is currently experiencing high traffic. Please wait a few moments and try again.");
    }
    throw new Error(`Gemini API error: ${error.message}`);
  }
}
