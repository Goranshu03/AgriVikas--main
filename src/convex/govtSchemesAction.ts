"use node";

import { v } from "convex/values";
import { action } from "./_generated/server";
import { filterSchemes } from "./govtSchemes";
import { callOpenRouterAPI } from "./config";

export const getPersonalizedSchemes = action({
  args: {
    farmerCategory: v.string(),
    cropType: v.string(),
    district: v.string(),
    irrigationMethod: v.optional(v.string()),
    language: v.string(),
  },
  handler: async (ctx, args) => {
    try {
      // Filter schemes based on criteria
      const filteredSchemes = filterSchemes(
        args.farmerCategory,
        args.cropType,
        args.district
      );

      // Check if OpenRouter API key is configured
      const openRouterApiKey = process.env.OPENROUTER_API_KEY;
      
      console.log("🔑 OpenRouter API Key Status:", openRouterApiKey ? "✅ Configured" : "❌ Not Set");
      console.log("📊 Filtered Schemes Count:", filteredSchemes.length);

      if (openRouterApiKey && filteredSchemes.length > 0) {
        console.log("🤖 Using AI for personalized scheme reasoning...");
        // Use AI for personalized reasoning with centralized helper
        try {
          const prompt = `You are an agricultural policy expert for Punjab, India. Analyze the following farmer profile and suggest why these government schemes are suitable:

Farmer Profile:
- Category: ${args.farmerCategory}
- Crop Type: ${args.cropType}
- District: ${args.district}
- Irrigation Method: ${args.irrigationMethod || "Not specified"}

Available Schemes:
${filteredSchemes.map((s, i) => `${i + 1}. ${s.name}\n   Benefit: ${s.benefit}\n   Eligibility: ${s.eligibility}`).join("\n\n")}

For each scheme, provide a brief 1-2 sentence reasoning explaining why it's suitable for this farmer. Return as JSON:
{
  "schemes": [
    {
      "name": "Scheme Name",
      "reasoning": "Why this scheme is suitable for the farmer"
    },
    ...
  ]
}`;

          const response = await callOpenRouterAPI(openRouterApiKey, prompt);

          if (response.ok) {
            const data = await response.json();
            const content = data.choices[0].message.content;
            console.log("✅ AI Response received successfully");
            
            // Extract JSON from response
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              const aiResponse = JSON.parse(jsonMatch[0]);
              
              // Merge AI reasoning with scheme data
              const schemesWithReasoning = filteredSchemes.map((scheme) => {
                const aiScheme = aiResponse.schemes.find((s: any) => s.name === scheme.name);
                return {
                  name: scheme.name,
                  benefit: scheme.benefit,
                  eligibility: scheme.eligibility,
                  applyLink: scheme.applyLink,
                  reasoning: aiScheme?.reasoning || "Suitable for your farming profile.",
                };
              });

              return { schemes: schemesWithReasoning };
            }
          }
        } catch (error) {
          console.error("❌ OpenRouter API error:", error);
        }
      } else {
        console.log("⚠️ Falling back to generic reasoning (API key not configured or no schemes found)");
      }

      // Fallback: Return schemes without AI reasoning
      const schemes = filteredSchemes.map((scheme) => ({
        name: scheme.name,
        benefit: scheme.benefit,
        eligibility: scheme.eligibility,
        applyLink: scheme.applyLink,
        reasoning: "This scheme matches your farming profile and location.",
      }));

      return { schemes };
    } catch (error) {
      console.error("Error in getPersonalizedSchemes:", error);
      throw new Error("Failed to fetch government schemes");
    }
  },
});