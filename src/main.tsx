import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router";
import "./index.css";

import ParentLayout from "./pages/ParentLayout.tsx";
import ErrorBoundary from "./components/ErrorBoundary.tsx";
import Home, { weatherloader, weatheraction } from "./pages/Home.tsx";
import Calender, { calendarLoader, calendarAction } from "./pages/Calender.tsx";
import Map from "./pages/Map.tsx";

const router = createBrowserRouter([
  {
    path: "/",
    element: <ParentLayout />,
    errorElement: <ErrorBoundary />,
    children: [
      {
        index: true,
        element: <Home />,
        loader: weatherloader,
        action: weatheraction,
      },
      {
        path: "calender",
        element: <Calender />,
        loader: calendarLoader,
        action: calendarAction,
      },
      {
        path: "map",
        element: <Map />,
      },
    ],
  },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
