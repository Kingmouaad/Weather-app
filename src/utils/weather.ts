export const weatherCodeToImage: Record<number, string> = {
  0: "/ClearSky.png", // Clear sky
  1: "/MainlyClear.png", // Mainly clear
  2: "/PartlyCloudy.png", // Partly cloudy
  3: "/Overcast.png", // Overcast
  45: "/Fog.png", // Fog
  48: "/Fog.png", // Depositing rime fog
  51: "/Drizzle.png", // Light drizzle
  53: "/Drizzle.png", // Moderate drizzle
  55: "/Drizzle.png", // Dense drizzle
  61: "/Rain.png", // Slight rain
  63: "/Rain.png", // Moderate rain
  65: "/HeavyRain.png", // Heavy rain
  71: "/Snow.png", // Slight snow
  73: "/Snow.png", // Moderate snow
  75: "/Snow.png", // Heavy snow
  80: "/Showers.png", // Rain showers
  81: "/Showers.png", // Moderate rain showers
  82: "/Showers.png", // Violent rain showers
  85: "/Snow.png", // Slight snow showers
  86: "/Snow.png", // Heavy snow showers
  95: "/Thunderstorm.png", // Thunderstorm
  96: "/Thunderstorm.png", // Thunderstorm with hail
  99: "/Thunderstorm.png", // Thunderstorm with heavy hail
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
