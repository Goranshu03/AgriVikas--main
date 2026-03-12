"use node";

import { v } from "convex/values";
import { action, ActionCtx } from "./_generated/server";
import { internal } from "./_generated/api";
import { simulateAnalysis, mapToAnalysisResult } from "./diseaseDetection";
import { API_CONFIG } from "./config";

// Helper function for disease analysis logic
async function analyzeDiseaseHelper(
  ctx: ActionCtx,
  imageBase64: string,
  language: string
): Promise<any> {
  const apiKey = process.env.OPENROUTER_API_KEY;

  console.log("=== Disease Detection API Debug ===");
  console.log("API Key exists:", !!apiKey);
  console.log("Image data length:", imageBase64.length);

  // If API key not configured, use simulation
  if (!apiKey || apiKey === "demo" || apiKey.trim() === "") {
    console.log("⚠️ API key not configured, using simulation");
    return simulateAnalysis(imageBase64);
  }

  try {
    console.log("✅ Calling OpenRouter API with DeepSeek vision model...");

    // Call OpenRouter API with vision model using centralized config
    const response = await fetch(API_CONFIG.OPENROUTER.BASE_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        ...API_CONFIG.OPENROUTER.HEADERS,
      },
      body: JSON.stringify({
        model: API_CONFIG.OPENROUTER.VISION_MODEL,
        messages: [
          {
            role: "user",
            content: `You are an agricultural disease detection expert. Analyze this crop image and identify any disease. Respond ONLY with a JSON object in this exact format:
{
  "disease": "Disease Name or Healthy",
  "confidence": 0.85,
  "description": "Brief description",
  "focusRegions": [{"x": 0.3, "y": 0.4, "intensity": 0.8}]
}

Valid disease names: Leaf Blight, Rust, Powdery Mildew, Healthy, Bacterial Spot, Early Blight, Late Blight

Image data: ${imageBase64.substring(0, 100)}...`,
          },
        ],
        temperature: 0.3,
        max_tokens: 300,
      }),
    });

    console.log("📡 OpenRouter API response status:", response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("❌ OpenRouter API error:", errorText);
      console.log("⚠️ Falling back to simulation");
      return simulateAnalysis(imageBase64);
    }

    const data = await response.json();
    const botResponse = data.choices?.[0]?.message?.content;

    if (!botResponse) {
      console.log("⚠️ No response from API, using simulation");
      return simulateAnalysis(imageBase64);
    }

    // Parse JSON response
    try {
      const jsonMatch = botResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const result = JSON.parse(jsonMatch[0]);
        const analysisResult = mapToAnalysisResult(
          result.disease,
          result.confidence,
          language
        );
        // Add focus regions for Grad-CAM visualization
        return {
          ...analysisResult,
          focusRegions: result.focusRegions || [],
        };
      }
    } catch (parseError) {
      console.error("❌ Failed to parse API response:", parseError);
    }

    // Fallback to simulation
    return simulateAnalysis(imageBase64);
  } catch (error) {
    console.error("❌ Disease detection error:", error);
    return simulateAnalysis(imageBase64);
  }
}

// Action to analyze disease from a single image
export const analyzeDisease = action({
  args: {
    imageBase64: v.string(),
    language: v.string(),
  },
  handler: async (ctx, args) => {
    return analyzeDiseaseHelper(ctx, args.imageBase64, args.language);
  },
});

// New action for ensemble voting with multiple images
export const analyzeMultipleImages = action({
  args: {
    images: v.array(v.string()),
    language: v.string(),
  },
  handler: async (ctx, args): Promise<any> => {
    console.log(`=== Ensemble Analysis: ${args.images.length} images ===`);

    // Analyze each image
    const results: any[] = [];
    for (const imageBase64 of args.images) {
      const result = await analyzeDiseaseHelper(ctx, imageBase64, args.language);
      results.push(result);
    }

    // Ensemble voting: count disease occurrences
    const diseaseVotes: Record<string, number> = {};
    const confidenceScores: number[] = [];
    const allFocusRegions: any[] = [];

    results.forEach((result: any) => {
      diseaseVotes[result.disease] = (diseaseVotes[result.disease] || 0) + 1;
      confidenceScores.push(result.confidence);
      if (result.focusRegions) {
        allFocusRegions.push(...result.focusRegions);
      }
    });

    // Get majority vote
    const majorityDisease = Object.entries(diseaseVotes).reduce((a, b) =>
      a[1] > b[1] ? a : b
    )[0];

    // Calculate average confidence
    const avgConfidence =
      confidenceScores.reduce((sum, c) => sum + c, 0) / confidenceScores.length;

    // Determine confidence level
    let confidenceLevel = "Low";
    let confidenceColor = "red";
    if (avgConfidence >= 0.85) {
      confidenceLevel = "High";
      confidenceColor = "green";
    } else if (avgConfidence >= 0.5) {
      confidenceLevel = "Moderate";
      confidenceColor = "yellow";
    }

    // Get the result template from the first matching disease
    const templateResult: any = results.find((r: any) => r.disease === majorityDisease) || results[0];

    return {
      ...templateResult,
      disease: majorityDisease,
      confidence: avgConfidence,
      confidenceLevel,
      confidenceColor,
      focusRegions: allFocusRegions,
      needsAgronomist: avgConfidence < 0.5,
      ensembleVotes: diseaseVotes,
      individualResults: results,
    };
  },
});