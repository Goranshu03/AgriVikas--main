"use node";

import { v } from "convex/values";
import { action } from "./_generated/server";
import { internal } from "./_generated/api";
import { callOpenRouterAPI } from "./config";

export const getChatResponse = action({
  args: {
    message: v.string(),
    language: v.string(),
    weatherData: v.optional(v.any()),
    location: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const apiKey = process.env.OPENROUTER_API_KEY;
    
    // Enhanced logging for debugging
    console.log("=== OpenRouter API Debug ===");
    console.log("API Key exists:", !!apiKey);
    console.log("API Key length:", apiKey?.length || 0);
    console.log("API Key starts with:", apiKey?.substring(0, 10) || "N/A");
    
    if (!apiKey || apiKey === "demo" || apiKey.trim() === "") {
      console.log("❌ API key not configured properly");
      return "⚠️ OpenRouter API key is not configured. Please add OPENROUTER_API_KEY in the Backend Environment Variables section of the API Keys tab.";
    }

    try {
      // Build context for the AI
      const context = buildContext(args);
      
      console.log("✅ Calling OpenRouter API with DeepSeek model...");
      console.log("Context preview:", context.substring(0, 200));
      
      // Use centralized API helper
      const response = await callOpenRouterAPI(apiKey, context, 0.7, 500);

      console.log("📡 OpenRouter API response status:", response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("❌ OpenRouter API error response:", errorText);
        return `⚠️ OpenRouter API Error (${response.status}): The API key may be invalid or there's a connection issue. Please check your OPENROUTER_API_KEY in Backend Environment Variables.`;
      }

      const data = await response.json();
      console.log("✅ OpenRouter API response received successfully");
      console.log("Response structure:", JSON.stringify(data).substring(0, 200));
      
      const botResponse = data.choices?.[0]?.message?.content;
      
      if (!botResponse) {
        console.error("❌ No response text found in OpenRouter API response");
        return "⚠️ Received empty response from OpenRouter API. Please try again.";
      }
      
      console.log("✅ Returning AI response:", botResponse.substring(0, 100));
      return botResponse;
    } catch (error) {
      console.error("❌ OpenRouter API error:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      return `⚠️ Failed to connect to OpenRouter API: ${errorMessage}. Please check your internet connection and API key configuration.`;
    }
  },
});

function buildContext(args: any): string {
  const { message, language, weatherData, location } = args;
  
  const languageNames: Record<string, string> = {
    en: "English",
    hi: "Hindi",
    pa: "Punjabi",
  };
  
  let context = `You are AgriVikas Smart Assistant, a helpful AI companion for Indian farmers. You provide advice on weather, irrigation, crop health, government schemes, and general farming guidance.

Current Context:
- Language: ${languageNames[language] || "English"}
- Location: ${location || "Punjab, India"}`;

  if (weatherData) {
    context += `
- Current Weather: ${weatherData.temperature}°C, ${weatherData.condition}, Humidity: ${weatherData.humidity}%`;
  }

  context += `

User Question: ${message}

Instructions:
1. Respond in ${languageNames[language] || "English"} language ONLY
2. Be concise and practical (2-3 sentences max)
3. Use farming terminology appropriate for small farmers
4. Include relevant emojis (🌾🌧️💧🌡️🌿) to make it friendly
5. If asked about irrigation, consider the weather data provided
6. For government schemes, mention PM-KISAN, PMFBY, or Soil Health Card if relevant
7. Be encouraging and supportive
8. Provide specific, actionable advice based on the question

Response:`;

  return context;
}