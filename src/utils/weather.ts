export const weatherCodeToImage: Record<number, string> = {
  0: "../public/ClearSky.png", // Clear sky
  1: "../public/MainlyClear.png", // Mainly clear
  2: "../public/PartlyCloudy.png", // Partly cloudy
  3: "../public/Overcast.png", // Overcast
  45: "../public/Fog.png", // Fog
  48: "../public/Fog.png", // Depositing rime fog
  51: "../public/Drizzle.png", // Light drizzle
  53: "../public/Drizzle.png", // Moderate drizzle
  55: "../public/Drizzle.png", // Dense drizzle
  61: "../public/Rain.png", // Slight rain
  63: "../public/Rain.png", // Moderate rain
  65: "../public/HeavyRain.png", // Heavy rain
  71: "../public/Snow.png", // Slight snow
  73: "../public/Snow.png", // Moderate snow
  75: "../public/Snow.png", // Heavy snow
  80: "../public/Showers.png", // Rain showers
  81: "../public/Showers.png", // Moderate rain showers
  82: "../public/Showers.png", // Violent rain showers
  85: "../public/Snow.png", // Slight snow showers
  86: "../public/Snow.png", // Heavy snow showers
  95: "../public/Thunderstorm.png", // Thunderstorm
  96: "../public/Thunderstorm.png", // Thunderstorm with hail
  99: "../public/Thunderstorm.png", // Thunderstorm with heavy hail
};

export const weatherCodeToLabel: Record<number, string> = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Depositing rime fog",
  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",
  61: "Slight rain",
  63: "Moderate rain",
  65: "Heavy rain",
  71: "Slight snow",
  73: "Moderate snow",
  75: "Heavy snow",
  80: "Rain showers",
  81: "Moderate rain showers",
  82: "Violent rain showers",
  85: "Slight snow showers",
  86: "Heavy snow showers",
  95: "Thunderstorm",
  96: "Thunderstorm with hail",
  99: "Thunderstorm with heavy hail",
};
