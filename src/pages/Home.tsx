import { Loader } from "lucide-react";
import SecondBar from "../components/SecondBar";
import {
  useLoaderData,
  redirect,
  type LoaderFunctionArgs,
  useNavigate,
} from "react-router";
import HomeRightCard from "../components/HomeRightCard";
import HomeLeftCard from "../components/HomeleftCard";
import { useState } from "react";
export default function Home() {
  const data = useLoaderData();
  const [unitOfTemperature, setUnitOfTemperature] = useState(true); // true = Celsius, false = Fahrenheit
  console.log("from the component data ", data);
  const navigate = useNavigate();
  const isLoading = (navigate as any).state === "loading";

  const toggleUnit = () => {
    setUnitOfTemperature(!unitOfTemperature);
  };

  const weatherCodeToImage: Record<number, string> = {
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

  const weatherCodeToLabel: Record<number, string> = {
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

  let displaytem: (temperature: number) => string = () => "";
  if (data) {
    displaytem = (temperature: number) => {
      if (unitOfTemperature) {
        return Math.round(temperature) + "°C";
      } else {
        return Math.round((temperature * 9) / 5 + 32) + "°F";
      }
    };
  }

  return isLoading ? (
    <div className="flex justify-center items-center size-full">
      <Loader />
    </div>
  ) : (
    <div className="size-full flex flex-col gap-4  ">
      <div className="w-full h-15 justify-between flex items-center p-6 ">
        <SecondBar
          unitOfTemperature={unitOfTemperature}
          onToggleUnit={toggleUnit}
        />
      </div>
      <div className="flex-1 flex gap-4">
        <div className="border-[#161616] border-2 flex-1 rounded-2xl flex flex-col p-5 rounded-xl">
          <HomeLeftCard
            data={data}
            tem={displaytem}
            weatherCodeToImage={weatherCodeToImage}
            weatherCodeToLabel={weatherCodeToLabel}
          />
        </div>
        <div className=" flex-1  flex flex-col p-3">
          <HomeRightCard
            data={data}
            tem={displaytem}
            weatherCodeToImage={weatherCodeToImage}
            weatherCodeToLabel={weatherCodeToLabel}
          />
        </div>
      </div>
    </div>
  );
}

const DEFAULT_CITY = "London";

export async function weatherloader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const city = url.searchParams.get("city")?.trim();

  if (!city) {
    return redirect(`/?city=${DEFAULT_CITY}`);
  }

  async function fetchCity(cityName: string) {
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1`,
    );
    const geoData = await geoRes.json();

    if (!geoData.results?.length) {
      return null;
    }

    const { latitude, longitude, name, country } = geoData.results[0];

    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast` +
        `?latitude=${latitude}&longitude=${longitude}` +
        `&current=temperature_2m,weathercode,windspeed_10m,relative_humidity_2m,visibility` +
        `&daily=weathercode,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max,precipitation_sum` +
        `&timezone=auto`,
    );
    const weather = await weatherRes.json();
    return { weather, location: { name, country } };
  }

  const [mainCityData, tokyo, newYork, paris, dubai] = await Promise.all([
    fetchCity(city),
    fetchCity("Tokyo"),
    fetchCity("New York"),
    fetchCity("Paris"),
    fetchCity("Dubai"),
  ]);

  if (!mainCityData) {
    throw new Response(`City "${city}" not found.`, { status: 404 });
  }

  return { 
    weather: mainCityData.weather, 
    location: mainCityData.location,
    otherCities: [tokyo, newYork, paris, dubai].filter(Boolean)
  };
}

export async function weatheraction({ request }: LoaderFunctionArgs) {
  const formData = await request.formData();
  const name = formData.get("city")?.toString().trim();

  if (!name) {
    return redirect(`/?city=${DEFAULT_CITY}`);
  }

  return redirect(`/?city=${encodeURIComponent(name)}`);
}
