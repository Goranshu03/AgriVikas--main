/**
 * Centralized API Configuration
 * All external API endpoints and shared utilities
 */

export const API_CONFIG = {
  OPENROUTER: {
    BASE_URL: "https://openrouter.ai/api/v1/chat/completions",
    MODEL: "deepseek/deepseek-chat",
    VISION_MODEL: "openai/gpt-4-vision-preview", // Better for image analysis
    VISION_MODEL_ALT: "anthropic/claude-3-opus", // Fallback option
    HEADERS: {
      "Content-Type": "application/json",
      "HTTP-Referer": "https://agrivikas.app",
      "X-Title": "AgriVikas Smart Assistant",
    },
  },
  OPENWEATHER: {
    BASE_URL: "https://api.openweathermap.org/data/2.5/weather",
    UNITS: "metric",
    COUNTRY_CODE: "IN",
  },
} as const;

/**
 * Helper function to call OpenRouter API with consistent configuration
 */
export async function callOpenRouterAPI(
  apiKey: string,
  prompt: string,
  temperature: number = 0.7,
  maxTokens: number = 500
) {
  const response = await fetch(API_CONFIG.OPENROUTER.BASE_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      ...API_CONFIG.OPENROUTER.HEADERS,
    },
    body: JSON.stringify({
      model: API_CONFIG.OPENROUTER.MODEL,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature,
      max_tokens: maxTokens,
    }),
  });

  return response;
}

/**
 * Helper function to fetch weather data from OpenWeatherMap
 */
export async function fetchWeatherData(
  apiKey: string,
  location: string,
  includeCountry: boolean = true
) {
  const query = includeCountry ? `${location},${API_CONFIG.OPENWEATHER.COUNTRY_CODE}` : location;
  const url = `${API_CONFIG.OPENWEATHER.BASE_URL}?q=${query}&appid=${apiKey}&units=${API_CONFIG.OPENWEATHER.UNITS}`;
  
  console.log("🌐 Fetching weather for:", location);
  
  const response = await fetch(url);
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    console.error("❌ Weather API Error:", errorData);
    throw new Error(errorData.message || `HTTP ${response.status}: Failed to fetch weather data`);
  }
  
  const data = await response.json();
  
  return {
    temperature: Math.round(data.main.temp),
    humidity: data.main.humidity,
    condition: data.weather[0].main,
    description: data.weather[0].description,
    rainProbability: data.clouds?.all || 0,
    cityName: data.name,
  };
}
