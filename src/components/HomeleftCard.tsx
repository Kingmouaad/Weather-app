import { Fragment } from "react/jsx-runtime";
import { Droplets, Eye, SunMedium, Wind, MapPin } from "lucide-react";

type WeatherData = {
  weather: {
    current: {
      temperature_2m: number;
      weathercode: number;
      windspeed_10m: number;
      relative_humidity_2m: number;
      visibility: number;
      time?: string;
    };
    daily: {
      sunrise: string[];
      sunset: string[];
      uv_index_max: number[];
    };
  };
  location: {
    name: string;
    country: string;
  };
};

function formatTime(isoString: string) {
  return new Date(isoString).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function getUvLabel(uv: number) {
  if (uv <= 2) return "Low UV";
  if (uv <= 5) return "Moderate UV";
  if (uv <= 7) return "High UV";
  if (uv <= 10) return "Very High UV";
  return "Extreme UV";
}

function getHumidityLabel(humidity: number) {
  if (humidity < 30) return "Humidity is low";
  if (humidity <= 60) return "Humidity is good";
  if (humidity <= 80) return "Humidity is high";
  return "Humidity is very high";
}

export default function HomeLeftCard({
  data,
  tem,
  weatherCodeToImage,
  weatherCodeToLabel,
}: {
  data: WeatherData;
  tem: (temperature: number) => string;
  weatherCodeToImage: Record<number, string>;
  weatherCodeToLabel: Record<number, string>;
}) {
  const { current, daily } = data.weather;
  const observationTime = current.time
    ? formatTime(current.time)
    : formatTime(new Date().toISOString());

  const highlights = [
    {
      key: "sunrise",
      content: (
        <>
          <img
            src="/sunrise.png"
            alt="Sunrise"
            className="h-24 w-24 object-contain"
          />
          <span className="text-base text-[#888888]">Sunrise</span>
          <span className="text-4xl font-semibold">
            {formatTime(daily.sunrise[0])}
          </span>
        </>
      ),
      className: "items-center justify-center gap-3 text-center",
    },
    {
      key: "wind",
      content: (
        <>
          <div className="flex items-center gap-3">
            <Wind size={32} className="text-[#bdbecb]" />
            <span className="text-lg font-medium text-[#888888]">Wind Status</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-5xl font-semibold">
              {current.windspeed_10m}
            </span>
            <span className="text-lg text-[#888888]">km/h</span>
          </div>
          <span className="text-sm text-[#666666]">{observationTime}</span>
        </>
      ),
      className: "items-center justify-center gap-4",
    },
    {
      key: "humidity",
      content: (
        <>
          <div className="flex items-center gap-3">
            <Droplets size={32} className="text-[#bdbecb]" />
            <span className="text-lg font-medium text-[#888888]">Humidity</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-5xl font-semibold">
              {current.relative_humidity_2m}
            </span>
            <span className="text-lg text-[#888888]">%</span>
          </div>
          <span className="text-sm text-[#666666]">
            {getHumidityLabel(current.relative_humidity_2m)}
          </span>
        </>
      ),
      className: "items-center justify-center gap-4",
    },
    {
      key: "sunset",
      content: (
        <>
          <img
            src="/sunset.png"
            alt="Sunset"
            className="h-24 w-24 object-contain"
          />
          <span className="text-base text-[#888888]">Sunset</span>
          <span className="text-4xl font-semibold">
            {formatTime(daily.sunset[0])}
          </span>
        </>
      ),
      className: "items-center justify-center gap-3 text-center",
    },
    {
      key: "uv",
      content: (
        <>
          <div className="flex items-center gap-3">
            <SunMedium size={32} className="text-[#bdbecb]" />
            <span className="text-lg font-medium text-[#888888]">UV Index</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-5xl font-semibold">
              {daily.uv_index_max[0]}
            </span>
            <span className="text-lg text-[#888888]">UV</span>
          </div>
          <span className="text-sm text-[#666666]">
            {getUvLabel(daily.uv_index_max[0])}
          </span>
        </>
      ),
      className: "items-center justify-center gap-4",
    },
    {
      key: "visibility",
      content: (
        <>
          <div className="flex items-center gap-3">
            <Eye size={32} className="text-[#bdbecb]" />
            <span className="text-lg font-medium text-[#888888]">Visibility</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-5xl font-semibold">
              {(current.visibility / 1000).toFixed(1)}
            </span>
            <span className="text-lg text-[#888888]">km</span>
          </div>
          <span className="text-sm text-[#666666]">{observationTime}</span>
        </>
      ),
      className: "items-center justify-center gap-4",
    },
  ];

  return (
    <Fragment>
      <div className="flex justify-between w-full max-h-112.5 h-[30%]">
        <img
          src={`${weatherCodeToImage[current.weathercode]}`}
          alt="Current weather"
          className="h-full object-contain"
        />
        <div className="flex flex-col items-end justify-center gap-2">
          <h1 className="text-6xl font-bold">{tem(current.temperature_2m)}</h1>
          <p className="text-xl font-medium text-white">{weatherCodeToLabel[current.weathercode]}</p>
          <div className="flex items-center gap-2 text-lg text-[#888888]">
            <MapPin size={20} />
            <span>{data.location.name}, {data.location.country}</span>
          </div>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-4 rounded-2xl bg-[#181818] p-4">
        <h2 className="text-2xl font-semibold italic">
          Today&apos;s Highlight
        </h2>
        <div className="grid flex-1 grid-cols-3 grid-rows-2 gap-5">
          {highlights.map(({ key, content, className }) => (
            <div
              key={key}
              className={`flex min-h-[140px] flex-col rounded-xl bg-[#1f1f1f] px-5 py-6 ${className}`}
            >
              {content}
            </div>
          ))}
        </div>
      </div>
    </Fragment>
  );
}
