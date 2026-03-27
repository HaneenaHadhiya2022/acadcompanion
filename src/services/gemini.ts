import { GoogleGenerativeAI } from "@google/generative-ai";

export async function askGemini(prompt: string): Promise<string> {
  const key = process.env.EXPO_PUBLIC_GEMINI_API_KEY?.replace(/^\"|\"$/g, "")?.trim();

  if (!key) {
    throw new Error("Gemini API key missing. Set EXPO_PUBLIC_GEMINI_API_KEY in your .env");
  }

  try {
    const genAI = new GoogleGenerativeAI(key);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    return text.trim() || "Sorry, I couldn't generate a response.";
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(`Gemini API error: ${error.message}`);
  }
}
