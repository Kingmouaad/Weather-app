import { useState, useMemo, useEffect } from "react";
import { Search, Loader, MapPin, Droplets, Wind, ChevronLeft, ChevronRight } from "lucide-react";
import { weatherCodeToImage, weatherCodeToLabel } from "../utils/weather";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  getDay,
  isToday,
  addMonths,
  subMonths,
  isBefore,
  isAfter,
  parseISO,
} from "date-fns";
import { useLoaderData, useNavigation, Form, useSubmit, redirect, type LoaderFunctionArgs, useActionData } from "react-router";

// ─── Types ──────────────────────────────────────────────────────────────────
interface DailyForecast {
  date: string;
  weathercode: number;
  tempMax: number;
  tempMin: number;
  precipitationProb: number;
  windSpeed: number;
}

interface LocationInfo {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
}

interface CalendarData {
  location: LocationInfo;
  daily: DailyForecast[];
  currentMonthIso: string;
  city: string;
}

// ─── Loader & Action ────────────────────────────────────────────────────────
export async function calendarLoader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url);
  const cityParam = url.searchParams.get("city")?.trim() || "London";
  const dateParam = url.searchParams.get("date")?.trim() || format(new Date(), "yyyy-MM");

  const currentMonth = parseISO(`${dateParam}-01`);
  
  // Geocode
  const geoRes = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityParam)}&count=1`
  );
  const geoData = await geoRes.json();
  if (!geoData.results?.length) {
    throw new Response(`City "${cityParam}" not found`, { status: 404 });
  }
  const { latitude, longitude, name, country } = geoData.results[0];

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const today = new Date();

  const allDays: DailyForecast[] = [];

  // Past days → Open-Meteo Archive API
  if (isBefore(monthStart, today)) {
    const archiveEnd = isAfter(monthEnd, today) 
      ? format(new Date(today.getTime() - 86400000), "yyyy-MM-dd") 
      : format(monthEnd, "yyyy-MM-dd");
    const archiveStart = format(monthStart, "yyyy-MM-dd");

    if (archiveStart <= archiveEnd) {
      const archiveRes = await fetch(
        `https://archive-api.open-meteo.com/v1/archive` +
          `?latitude=${latitude}&longitude=${longitude}` +
          `&start_date=${archiveStart}&end_date=${archiveEnd}` +
          `&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_sum,windspeed_10m_max` +
          `&timezone=auto`
      );
      const archiveData = await archiveRes.json();
      if (archiveData.daily?.time) {
        archiveData.daily.time.forEach((date: string, i: number) => {
          allDays.push({
            date,
            weathercode: archiveData.daily.weathercode[i],
            tempMax: archiveData.daily.temperature_2m_max[i],
            tempMin: archiveData.daily.temperature_2m_min[i],
            precipitationProb: 0, // archive doesn't have probability
            windSpeed: archiveData.daily.windspeed_10m_max?.[i] ?? 0,
          });
        });
      }
    }
  }

  // Future days → Open-Meteo Forecast API (up to 16 days)
  const forecastRes = await fetch(
    `https://api.open-meteo.com/v1/forecast` +
      `?latitude=${latitude}&longitude=${longitude}` +
      `&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_probability_max,windspeed_10m_max` +
      `&timezone=auto&forecast_days=16`
  );
  const forecastData = await forecastRes.json();
  if (forecastData.daily?.time) {
    forecastData.daily.time.forEach((date: string, i: number) => {
      // Avoid duplicates
      if (!allDays.some((d) => d.date === date)) {
        allDays.push({
          date,
          weathercode: forecastData.daily.weathercode[i],
          tempMax: forecastData.daily.temperature_2m_max[i],
          tempMin: forecastData.daily.temperature_2m_min[i],
          precipitationProb: forecastData.daily.precipitation_probability_max[i],
          windSpeed: forecastData.daily.windspeed_10m_max?.[i] ?? 0,
        });
      }
    });
  }

  const data: CalendarData = {
    location: { name, country, latitude, longitude },
    daily: allDays,
    currentMonthIso: dateParam,
    city: cityParam,
  };
  return data;
}

export async function calendarAction({ request }: LoaderFunctionArgs) {
  const formData = await request.formData();
  const city = formData.get("city")?.toString().trim();
  const date = formData.get("date")?.toString().trim();

  const url = new URL(request.url);
  
  if (city) {
    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`
      );
      const geoData = await geoRes.json();
      if (!geoData.results?.length) {
        return { error: `City "${city}" does not exist. Please try a different name!` };
      }
      url.searchParams.set("city", city);
    } catch (err) {
      return { error: "Failed to search for city. Please try again later." };
    }
  }
  
  if (date) url.searchParams.set("date", date);

  return redirect(url.pathname + url.search);
}

// ─── Component ──────────────────────────────────────────────────────────────
export default function Calender() {
  const data = useLoaderData() as CalendarData;
  const actionData = useActionData() as { error?: string };
  const navigation = useNavigation();
  const submit = useSubmit();
  
  const [inputValue, setInputValue] = useState(data.city);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  useEffect(() => {
    if (actionData?.error) {
      window.alert(actionData.error);
    }
  }, [actionData]);

  const loading = navigation.state === "loading";
  const currentMonth = parseISO(`${data.currentMonthIso}-01`);

  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
    const startDay = getDay(monthStart);
    const paddedDays: (Date | null)[] = Array(startDay).fill(null);
    paddedDays.push(...daysInMonth);
    return paddedDays;
  }, [currentMonth]);

  const gridRows = Math.ceil(calendarDays.length / 7);

  const forecastMap = useMemo(() => {
    const map = new Map<string, DailyForecast>();
    data.daily.forEach((d) => map.set(d.date, d));
    return map;
  }, [data]);

  const selectedForecast = selectedDate ? forecastMap.get(selectedDate) : null;

  const navigateMonth = (direction: "prev" | "next") => {
    const newMonth = direction === "prev" ? subMonths(currentMonth, 1) : addMonths(currentMonth, 1);
    const formData = new FormData();
    formData.append("city", data.city);
    formData.append("date", format(newMonth, "yyyy-MM"));
    submit(formData, { method: "post" });
    setSelectedDate(null);
  };

  const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="h-full w-full flex flex-col lg:flex-row gap-4 p-1 lg:overflow-hidden overflow-auto">
      {/* ══════════ LEFT PANEL ══════════ */}
      <div className="flex flex-col gap-2 lg:overflow-hidden shrink-0 lg:flex-[0_0_65%] min-h-[400px]">
        {/* Header: Title + Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <h1 className="text-2xl font-bold text-white tracking-tight">Calendar</h1>
          <Form method="post" className="relative w-full sm:w-auto">
            <input type="hidden" name="date" value={data.currentMonthIso} />
            <input
              type="text"
              name="city"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Search city…"
              className="bg-[#161616] text-white text-sm rounded-xl border border-[#2a2a2a] py-2.5 pl-10 pr-4 w-full sm:w-64 outline-none focus:border-[#444] transition-colors placeholder:text-[#555]"
            />
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#555]"
            />
          </Form>
        </div>

        {/* Location badge */}
        <div className="flex items-center gap-2 text-xs text-[#888] shrink-0">
          <MapPin size={14} />
          <span>
            {data.location.name}, {data.location.country}
          </span>
          <span className="text-[#444] hidden sm:inline">·</span>
          <span className="text-[#555] text-xs hidden sm:inline">
            {data.location.latitude.toFixed(2)}°N, {data.location.longitude.toFixed(2)}°E
          </span>
        </div>

        {/* Month navigation */}
        <div className="flex items-center justify-between shrink-0 mt-1">
          <button
            onClick={() => navigateMonth("prev")}
            disabled={loading}
            className="p-1.5 rounded-lg border border-[#2a2a2a] text-[#888] hover:text-white hover:border-[#444] transition-colors cursor-pointer disabled:opacity-50"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="text-base font-semibold text-white tracking-wide">
            {format(currentMonth, "MMMM yyyy")}
          </span>
          <button
            onClick={() => navigateMonth("next")}
            disabled={loading}
            className="p-1.5 rounded-lg border border-[#2a2a2a] text-[#888] hover:text-white hover:border-[#444] transition-colors cursor-pointer disabled:opacity-50"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        {/* Loading Overlay / Calendar Grid */}
        <div className="flex flex-col flex-1 min-h-0 relative">
          {loading && (
            <div className="absolute inset-0 bg-black/50 z-10 flex items-center justify-center rounded-xl backdrop-blur-sm">
              <Loader size={28} className="animate-spin text-[#00c8e8]" />
            </div>
          )}
          
          {/* Weekday headers */}
          <div className="grid grid-cols-7 gap-1 shrink-0">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="text-center text-[10px] sm:text-[11px] text-[#555] font-semibold py-1 uppercase tracking-widest"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Day cells */}
          <div
            className="grid grid-cols-7 gap-1 flex-1 min-h-0"
            style={{ gridTemplateRows: `repeat(${gridRows}, 1fr)` }}
          >
            {calendarDays.map((day, idx) => {
              if (!day) {
                return <div key={`empty-${idx}`} />;
              }

              const dateStr = format(day, "yyyy-MM-dd");
              const forecast = forecastMap.get(dateStr);
              const hasForecast = !!forecast;
              const isSelected = selectedDate === dateStr;
              const todayFlag = isToday(day);

              return (
                <button
                  key={dateStr}
                  onClick={() => hasForecast && setSelectedDate(isSelected ? null : dateStr)}
                  disabled={!hasForecast || loading}
                  className={`
                    relative rounded-xl border flex flex-col items-center justify-center gap-[2px] transition-all duration-200 cursor-pointer overflow-hidden min-h-0
                    ${isSelected
                      ? "bg-[#1a2a3a] border-[#00c8e8] shadow-[0_0_12px_rgba(0,200,232,0.2)]"
                      : todayFlag
                        ? "bg-[#1c1c1c] border-[#333]"
                        : hasForecast
                          ? "bg-[#111] border-[#1e1e1e] hover:bg-[#1a1a1a] hover:border-[#333]"
                          : "bg-[#0a0a0a] border-[#141414] opacity-40 cursor-default"
                    }
                  `}
                >
                  <span
                    className={`text-xs sm:text-sm font-bold ${
                      todayFlag ? "text-[#00c8e8]" : isSelected ? "text-white" : "text-[#999]"
                    }`}
                  >
                    {format(day, "d")}
                  </span>

                  {hasForecast && (
                    <img
                      src={weatherCodeToImage[forecast.weathercode]}
                      alt={weatherCodeToLabel[forecast.weathercode]}
                      className="w-[40%] max-w-[48px] aspect-square object-contain"
                    />
                  )}

                  {hasForecast && (
                    <div className="flex items-center gap-1 text-[10px] sm:text-xs">
                      <span className="text-white font-semibold">
                        {Math.round(forecast.tempMax)}°
                      </span>
                      <span className="text-[#444] hidden sm:inline">/</span>
                      <span className="text-[#666] hidden sm:inline">
                        {Math.round(forecast.tempMin)}°
                      </span>
                    </div>
                  )}

                  {todayFlag && (
                    <div className="absolute top-1 right-1 w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full bg-[#00c8e8]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ══════════ RIGHT PANEL ══════════ */}
      <div className="flex flex-col gap-3 lg:overflow-hidden shrink-0 lg:flex-[0_0_calc(35%-16px)] min-h-[300px]">
        {/* Selected Day Detail Card */}
        {selectedForecast ? (
          <div className="bg-[#111] border border-[#1e1e1e] rounded-2xl p-4 sm:p-5 flex flex-col gap-3 sm:gap-4 animate-[fadeIn_0.25s_ease-out] shrink-0">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[#00c8e8] text-[10px] sm:text-xs font-semibold uppercase tracking-widest">
                  {format(new Date(selectedForecast.date), "EEEE")}
                </p>
                <p className="text-white text-base sm:text-lg font-bold mt-0.5">
                  {format(new Date(selectedForecast.date), "MMMM d, yyyy")}
                </p>
              </div>
              <img
                src={weatherCodeToImage[selectedForecast.weathercode]}
                alt=""
                className="w-10 h-10 sm:w-14 sm:h-14 object-contain"
              />
            </div>

            <div className="bg-[#1a1a1a] rounded-xl px-3 py-2 sm:px-4 sm:py-2.5">
              <p className="text-[#aaa] text-[10px] sm:text-xs uppercase tracking-wider mb-0.5">Condition</p>
              <p className="text-white font-semibold text-sm">
                {weatherCodeToLabel[selectedForecast.weathercode]}
              </p>
            </div>

            <div className="flex gap-2 sm:gap-3">
              <div className="flex-1 bg-[#1a1a1a] rounded-xl px-3 py-2 sm:px-4 sm:py-2.5">
                <p className="text-[#aaa] text-[10px] sm:text-xs uppercase tracking-wider mb-0.5">High</p>
                <p className="text-white text-lg sm:text-xl font-bold">
                  {Math.round(selectedForecast.tempMax)}°<span className="text-xs sm:text-sm text-[#666]">C</span>
                </p>
              </div>
              <div className="flex-1 bg-[#1a1a1a] rounded-xl px-3 py-2 sm:px-4 sm:py-2.5">
                <p className="text-[#aaa] text-[10px] sm:text-xs uppercase tracking-wider mb-0.5">Low</p>
                <p className="text-[#888] text-lg sm:text-xl font-bold">
                  {Math.round(selectedForecast.tempMin)}°<span className="text-xs sm:text-sm text-[#555]">C</span>
                </p>
              </div>
            </div>

            <div className="flex gap-2 sm:gap-3">
              <div className="flex-1 bg-[#1a1a1a] rounded-xl px-3 py-2 sm:px-3 sm:py-2.5 flex items-center gap-2 sm:gap-3">
                <Droplets size={16} className="text-[#00c8e8] shrink-0" />
                <div>
                  <p className="text-[#aaa] text-[9px] sm:text-[10px] uppercase tracking-wider">Precip.</p>
                  <p className="text-white text-xs sm:text-sm font-semibold">
                    {selectedForecast.precipitationProb}%
                  </p>
                </div>
              </div>
              <div className="flex-1 bg-[#1a1a1a] rounded-xl px-3 py-2 sm:px-3 sm:py-2.5 flex items-center gap-2 sm:gap-3">
                <Wind size={16} className="text-[#00c8e8] shrink-0" />
                <div>
                  <p className="text-[#aaa] text-[9px] sm:text-[10px] uppercase tracking-wider">Wind</p>
                  <p className="text-white text-xs sm:text-sm font-semibold">
                    {Math.round(selectedForecast.windSpeed)} km/h
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-[#111] border border-[#1e1e1e] rounded-2xl p-6 flex flex-col items-center justify-center text-center gap-3 shrink-0 h-48 lg:h-auto lg:flex-1">
            <div className="w-14 h-14 rounded-full bg-[#1a1a1a] flex items-center justify-center">
              <MapPin size={24} className="text-[#333]" />
            </div>
            <p className="text-[#555] text-sm leading-relaxed max-w-[200px]">
              Select a day with forecast data to see detailed weather information
            </p>
          </div>
        )}

        {/* Upcoming Days Summary */}
        {data.daily.length > 0 && (
          <div className="bg-[#111] border border-[#1e1e1e] rounded-2xl p-3 flex flex-col gap-2 shrink-0 h-64 lg:h-auto lg:min-h-0 lg:flex-1 overflow-hidden">
            <h3 className="text-white text-[10px] sm:text-xs font-semibold uppercase tracking-wider shrink-0">
              Upcoming Days
            </h3>
            <div className="flex flex-col gap-1 overflow-y-auto min-h-0 pr-1">
              {data.daily
                .filter((d) => {
                  const dayDate = new Date(d.date);
                  const todayDate = new Date();
                  todayDate.setHours(0, 0, 0, 0);
                  return dayDate >= todayDate;
                })
                .slice(0, 7)
                .map((day) => {
                const isActive = selectedDate === day.date;
                return (
                  <button
                    key={day.date}
                    onClick={() => setSelectedDate(isActive ? null : day.date)}
                    className={`flex flex-1 items-center justify-between px-3 py-2 rounded-xl transition-all duration-200 cursor-pointer shrink-0 ${
                      isActive
                        ? "bg-[#1a2a3a] border border-[#00c8e8]/30"
                        : "bg-[#161616] border border-transparent hover:bg-[#1a1a1a]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={weatherCodeToImage[day.weathercode]}
                        alt=""
                        className="w-6 h-6 sm:w-7 sm:h-7 object-contain"
                      />
                      <div className="flex flex-col items-start">
                        <span className="text-white text-[10px] sm:text-xs font-semibold">
                          {isToday(new Date(day.date))
                            ? "Today"
                            : format(new Date(day.date), "EEE, MMM d")}
                        </span>
                        <span className="text-[#555] text-[9px] sm:text-[10px] text-left line-clamp-1">
                          {weatherCodeToLabel[day.weathercode]}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] sm:text-xs shrink-0">
                      <span className="text-white font-semibold">
                        {Math.round(day.tempMax)}°
                      </span>
                      <span className="text-[#444]">/</span>
                      <span className="text-[#666]">{Math.round(day.tempMin)}°</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
