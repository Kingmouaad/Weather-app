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
import { weatherCodeToImage, weatherCodeToLabel } from "../utils/weather";
export default function Home() {
  const data = useLoaderData();
  const [unitOfTemperature, setUnitOfTemperature] = useState(true); // true = Celsius, false = Fahrenheit
  console.log("from the component data ", data);
  const navigate = useNavigate();
  const isLoading = (navigate as any).state === "loading";

  const toggleUnit = () => {
    setUnitOfTemperature(!unitOfTemperature);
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
      <Loader className="animate-spin" />
    </div>
  ) : (
    <div className="size-full flex flex-col gap-4 overflow-y-auto overflow-x-hidden md:overflow-hidden">
      <div className="w-full shrink-0 justify-between flex items-center p-4 sm:p-6">
        <SecondBar
          unitOfTemperature={unitOfTemperature}
          onToggleUnit={toggleUnit}
        />
      </div>
      <div className="flex-1 flex flex-col xl:flex-row gap-4 min-h-0">
        <div className="border-[#161616] border-2 flex-[1_1_auto] xl:flex-1 min-w-0 rounded-2xl flex flex-col p-4 sm:p-5">
          <HomeLeftCard
            data={data}
            tem={displaytem}
            weatherCodeToImage={weatherCodeToImage}
            weatherCodeToLabel={weatherCodeToLabel}
          />
        </div>
        <div className="flex-[1_1_auto] xl:flex-1 min-w-0 flex flex-col p-2 sm:p-3">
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
