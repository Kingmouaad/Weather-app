import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
export default function HomeRightCard({
  data,
  tem,
  weatherCodeToImage,
  weatherCodeToLabel,
}: {
  data: any;
  tem: (temperature: number) => string;
  weatherCodeToImage: Record<number, string>;
  weatherCodeToLabel: Record<number, string>;
}) {
  const navigate = useNavigate();
  const [count, setCount] = useState(0);
  const days = data.weather.daily.time.map((date: string, index: number) => ({
    date,
    weathercode: data.weather.daily.weathercode[index],
    maxTemp: data.weather.daily.temperature_2m_max[index],
    precipitation_sum: data.weather.daily.precipitation_sum[index],
  }));

  return (
    <div className="flex flex-col h-full w-full gap-4 min-h-0">
      <div className="flex shrink-0 w-full flex-col gap-4 rounded-2xl bg-black p-4 sm:p-5 border-[#161616] border-2">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">7 Days Forecast</h2>
        <div className="flex gap-3">
          <button
            type="button"
            className={`flex size-9 cursor-pointer items-center justify-center rounded-full border border-[#444444] text-white transition-colors hover:border-[#666666] ${count === 0 ? "opacity-50 pointer-events-none" : ""}`}
            aria-label="Previous days"
            onClick={() => setCount(count - 1)}
            disabled={count === 0}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            className="flex size-9 cursor-pointer items-center justify-center rounded-full border border-[#444444] text-white transition-colors hover:border-[#666666]"
            aria-label="Next days"
            onClick={() => setCount(count + 1)}
            disabled={count === days.length - 1}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="flex flex-1 gap-4 overflow-x-auto pb-1">
        {days.map(
          (
            day: { date: string; weathercode: number; maxTemp: number },
            index: number,
          ) => (
            <div
              key={day.date}
              className={`flex min-w-[100px] shrink-0 flex-col items-center gap-3 rounded-3xl border border-[#333333] px-4 py-5 ${
                index === count ? "bg-[#2a2a2a]" : "bg-transparent"
              }`}
            >
              <span className="text-sm font-medium text-white">
                {index === 0
                  ? "Today"
                  : new Date(day.date).toLocaleDateString("en-US", {
                      weekday: "short",
                    })}
              </span>

              <div className="h-px w-full bg-gradient-to-r from-transparent via-[#555555] to-transparent" />

              <img
                src={weatherCodeToImage[day.weathercode]}
                alt=""
                className="h-14 w-14 object-contain"
              />

              <span className="text-2xl font-semibold text-white">
                {tem(day.maxTemp)}
              </span>
            </div>
          ),
        )}
      </div>
    </div>
    
    <div className="flex flex-col lg:flex-row flex-1 gap-4 min-h-0">
      <div className="flex-1 flex flex-col gap-4 rounded-2xl bg-black p-4 sm:p-5 border-[#161616] border-2 overflow-x-auto min-h-[250px]">
        <h2 className="text-xl font-bold text-white">Precipitation</h2>
        <div className="flex flex-1 items-end justify-between gap-3 pt-2">
          {days.map((day: any) => {
            const maxPrecipitation = Math.max(...days.map((d: any) => d.precipitation_sum || 0));
            const heightPercent = maxPrecipitation === 0 ? 0 : ((day.precipitation_sum || 0) / maxPrecipitation) * 100;
            return (
              <div key={day.date} className="flex flex-col items-center gap-2 flex-1 h-full group">
                <div className="relative w-full flex-1 flex items-end justify-center rounded-t-md overflow-hidden bg-[#1a1a1a]">
                  <div 
                    className="w-full bg-[#444444] group-hover:bg-[#888888] transition-all duration-300 rounded-t-sm" 
                    style={{ height: `${heightPercent}%`, minHeight: heightPercent > 0 ? '4px' : '0' }}
                  />
                  {day.precipitation_sum > 0 && (
                    <span className="absolute bottom-full mb-1 text-[10px] text-white opacity-0 group-hover:opacity-100 transition-opacity">
                      {day.precipitation_sum}mm
                    </span>
                  )}
                </div>
                <span className="text-xs text-[#888888]">{new Date(day.date).toLocaleDateString("en-US", { weekday: "short" })}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex-[1_1_auto] lg:flex-1 flex flex-col gap-4 rounded-2xl bg-black p-4 sm:p-5 ">
        <h2 className="text-xl font-bold text-white">Other Countries</h2>
        <div className="flex  flex-col gap-3 flex-1 justify-center ">
          {data.otherCities?.map((cityData: any) => {
            const imageName = cityData.location.name.toLowerCase().replace(' ', '');
            return (
            <button
              key={cityData.location.name}
              type="button"
              onClick={() => navigate(`/?city=${encodeURIComponent(cityData.location.name)}`)}
              className="group relative p-3 rounded-xl bg-[#1a1a1a] border border-[#333333] text-left text-white flex-1 font-medium hover:scale-102 hover:border-[#555555] transition-all duration-300 cursor-pointer flex justify-between items-center overflow-hidden"
            >
              <div 
                className="absolute inset-0 bg-cover bg-center z-0 opacity-40 transition-opacity duration-300 group-hover:opacity-70"
                style={{ backgroundImage: `url('/${imageName}.jpg')` }}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent z-0" />
              <div className="flex flex-col relative z-10 drop-shadow-lg">
                <span className="text-sm font-semibold">{cityData.location.name}, {cityData.location.country}</span>
                <span className="text-xs text-[#d0d0d0]">{weatherCodeToLabel[cityData.weather.current.weathercode]}</span>
              </div>
              <div className="flex items-center gap-3 relative z-10 drop-shadow-lg">
                <span className="text-lg font-bold">{tem(cityData.weather.current.temperature_2m)}</span>
                <ChevronRight size={16} className="text-white" />
              </div>
            </button>
            );
          })}
        </div>
      </div>
    </div>
  </div>
  );
}
