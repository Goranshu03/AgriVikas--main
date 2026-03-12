"use node";

import { v } from "convex/values";
import { action } from "./_generated/server";
import { fetchWeatherData } from "./config";

export const fetchRealTimeWeather = action({
  args: {
    location: v.string(),
  },
  handler: async (ctx, args) => {
    const apiKey = process.env.OPENWEATHER_API_KEY?.trim();
    
    if (!apiKey || apiKey === "demo" || apiKey === "") {
      console.log("⚠️ OpenWeatherMap API key not configured, using fallback data");
      // Return fallback simulated data
      return {
        temperature: 28,
        humidity: 65,
        condition: "Partly Cloudy",
        description: "partly cloudy",
        rainProbability: 0,
        cityName: args.location,
      };
    }

    try {
      console.log("🌐 Fetching real-time weather for:", args.location);
      const weatherData = await fetchWeatherData(apiKey, args.location, true);
      
      return {
        temperature: weatherData.temperature,
        humidity: weatherData.humidity,
        condition: weatherData.condition,
        description: weatherData.description,
        rainProbability: weatherData.rainProbability,
        cityName: weatherData.cityName,
      };
    } catch (error) {
      console.error("❌ Error fetching weather:", error);
      // Return fallback data on error
      return {
        temperature: 28,
        humidity: 65,
        condition: "Partly Cloudy",
        description: "partly cloudy",
        rainProbability: 0,
        cityName: args.location,
      };
    }
  },
});