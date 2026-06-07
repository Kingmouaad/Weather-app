# 🌤️ Lumin Weather

Lumin Weather is a premium, modern, and highly responsive weather application built with React , Vite, and Tailwind CSS. It features a sleek dark-mode glassmorphism aesthetic and leverages advanced React Router v7 data loading patterns to deliver incredibly fast, seamless user experiences without jarring loading spinners.

## ✨ Features

- **Premium Dark Mode UI:** A gorgeous, glassmorphism-inspired design with subtle gradients, rounded corners, and beautiful weather iconography.
- **Dynamic Calendar Forecast:** A custom-built, full-month calendar grid that seamlessly merges past weather history (Archive API) with future forecasts (Forecast API) so you can view the weather for any day of the current month.
- **Responsive Design:** Flawlessly adapts to any screen size. Features a sleek side navigation bar on desktop that intelligently morphs into a bottom tab bar on mobile devices.
- **D3.js World Map:** An interactive, beautifully rendered SVG world map utilizing `d3-geo` and TopoJSON.
- **Global Search:** Instantly search for any city in the world using the Open-Meteo Geocoding API, complete with robust pre-validation and custom error boundaries to prevent app crashes.
- **Unit Toggling:** Easily switch between Celsius and Fahrenheit globally with a stylish toggle switch.

## 🛠️ Tech Stack

- **Framework:** React 19 + Vite
- **Styling:** Tailwind CSS + styled-components (for advanced animated inputs)
- **Routing & Data Fetching:** React Router v7 (`createBrowserRouter`, `loader`, `action`)
- **Icons:** `lucide-react`
- **Date Math:** `date-fns` (Powers the complex calendar grid logic)
- **Map Rendering:** `d3-geo` & `topojson-client`
- **APIs:** Open-Meteo (Forecast, Archive, and Geocoding APIs)

## 🚀 How It Works Under the Hood

### Advanced React Router Loaders
Instead of using traditional `useEffect` hooks that cause "waterfall" loading and empty UI states, this app uses React Router's `loader` pattern. 
When you search for a city or click "Next Month", the router intercepts the URL change, fetches all required data from Open-Meteo in the background, and *then* renders the page perfectly in one go.

### Intelligent Calendar Merging
Because standard forecast APIs only provide data 14-16 days into the future, a full calendar month usually has missing data. Lumin Weather solves this by simultaneously hitting the **Forecast API** and the **Archive API** in parallel, merging their results, and removing duplicates to create a complete, uninterrupted 30-day weather grid.

### Bulletproof Error Handling
The app features comprehensive error handling:
1. **Action Validation:** When you search for a city, the app verifies the city exists via the Geocoding API *before* navigating. If it's invalid, it displays a neat popup without destroying your current page state.
2. **Global Error Boundaries:** If an unexpected error occurs or a user manually types a bad URL, a beautiful, custom fallback UI catches the crash and guides the user back to safety.

## 💻 Getting Started

1. **Clone the repository**
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Run the development server:**
   ```bash
   npm run dev
   ```
4. **Open your browser** to `http://localhost:5173`

---
*Designed with ❤️ for a flawless user experience.*
