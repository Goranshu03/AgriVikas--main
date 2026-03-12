"use node";

import { v } from "convex/values";
import { action } from "./_generated/server";
import { api, internal } from "./_generated/api";
import { callOpenRouterAPI, fetchWeatherData } from "./config";

export const getCropRecommendations = action({
  args: {
    landArea: v.number(),
    soilType: v.string(),
    currentCrop: v.string(),
    district: v.string(),
    waterAvailability: v.string(),
    language: v.string(),
  },
  handler: async (ctx, args) => {
    try {
      // Fetch weather data for the district using centralized helper
      const weatherApiKey = process.env.OPENWEATHER_API_KEY;
      let weatherData = {
        temperature: 28,
        humidity: 65,
        condition: "Partly Cloudy",
      };

      console.log("🔑 Backend Weather API Key Status:", weatherApiKey ? "✅ Set" : "❌ Not Set");
      console.log("📍 Fetching weather for district:", args.district);

      if (weatherApiKey) {
        try {
          const weather = await fetchWeatherData(weatherApiKey, args.district, true);
          weatherData = {
            temperature: weather.temperature,
            humidity: weather.humidity,
            condition: weather.condition,
          };
          console.log("✅ Backend Weather Data:", weatherData, "for", weather.cityName);
        } catch (error) {
          console.error("🚨 Backend Weather API Exception:", error);
          console.log("🔄 Using simulated weather data");
        }
      } else {
        console.log("⚠️ Backend API key not configured. Using simulated data.");
        console.log("💡 Add OPENWEATHER_API_KEY in Backend API Keys tab");
      }

      // Check if OpenRouter API key is configured
      const openRouterApiKey = process.env.OPENROUTER_API_KEY;

      if (openRouterApiKey) {
        // Use AI for recommendations with centralized helper
        try {
          const prompt = `You are an agricultural expert for Punjab, India. Analyze the following farmer data and provide crop recommendations:

- Land Area: ${args.landArea} acres
- Soil Type: ${args.soilType}
- Current Crop: ${args.currentCrop}
- District: ${args.district}
- Water Availability: ${args.waterAvailability}
- Current Weather: ${weatherData.temperature}°C, ${weatherData.humidity}% humidity, ${weatherData.condition}

Provide recommendations in JSON format:
{
  "recommendedCrops": [
    {"name": "Maize", "waterSavings": "40%", "soilBenefit": "Improves fertility", "profitPotential": "High"},
    ...
  ],
  "advice": [
    "Avoid paddy this season due to low groundwater",
    "Consider intercropping for soil fertility",
    ...
  ],
  "cropComparison": [
    {"crop": "Paddy", "waterUse": "High", "profit": "Moderate", "soilImpact": "Reduces fertility"},
    ...
  ]
}

Focus on water conservation, soil health, and profitability for small farmers. Provide 3-4 crop recommendations, 4-5 advice points, and 5 crops in comparison table.`;

          const response = await callOpenRouterAPI(openRouterApiKey, prompt);

          if (response.ok) {
            const data = await response.json();
            const content = data.choices[0].message.content;
            
            // Extract JSON from response
            const jsonMatch = content.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              const recommendations = JSON.parse(jsonMatch[0]);
              return {
                ...recommendations,
                weatherData,
              };
            }
          }
        } catch (error) {
          console.error("OpenRouter API error:", error);
        }
      }

      // Fallback to simulated recommendations
      const { getSimulatedAdvisory } = await import("./cropAdvisory");
      const recommendations = getSimulatedAdvisory(
        args.soilType,
        args.currentCrop,
        args.waterAvailability,
        weatherData.temperature,
        args.language
      );

      return {
        ...recommendations,
        weatherData,
      };
    } catch (error) {
      console.error("Error in getCropRecommendations:", error);
      throw new Error("Failed to generate crop recommendations");
    }
  },
});