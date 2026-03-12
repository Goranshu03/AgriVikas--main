"use node";

import { v } from "convex/values";
import { action } from "./_generated/server";

export const fetchWeatherData = action({
  args: {
    district: v.string(),
  },
  handler: async (ctx, args) => {
    const apiKey = process.env.OPENWEATHER_API_KEY?.trim();
    
    if (!apiKey || apiKey === "demo" || apiKey === "") {
      console.warn("⚠️ OpenWeatherMap API key not configured");
      return null;
    }

    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(args.district)},IN&units=metric&appid=${apiKey}`;
      
      const response = await fetch(url);
      
      if (!response.ok) {
        console.error(`Weather API error: ${response.status}`);
        return null;
      }

      const data = await response.json();
      
      const iconMap: Record<string, string> = {
        "Clear": "☀️",
        "Clouds": "☁️",
        "Rain": "🌧️",
        "Drizzle": "🌦️",
        "Thunderstorm": "⛈️",
        "Snow": "❄️",
        "Mist": "🌫️",
        "Fog": "🌫️",
        "Haze": "🌥️",
      };

      const weatherCondition = data.weather[0].main;
      const icon = iconMap[weatherCondition] || "🌤️";
      
      return {
        temperature: Math.round(data.main.temp),
        condition: weatherCondition,
        icon: icon,
        humidity: data.main.humidity,
        rainfall: data.rain?.["1h"] || 0,
      };
    } catch (error) {
      console.error("Error fetching weather:", error);
      return null;
    }
  },
});