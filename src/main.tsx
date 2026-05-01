import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";

import { createBrowserRouter, RouterProvider } from "react-router";
import ParentLayout from "./pages/ParentLayout.tsx";
import Home from "./pages/Home.tsx";
import Calender from "./pages/Calender.tsx";
import Settings from "./pages/Settings.tsx";
import Map from "./pages/Map.tsx";
const router = createBrowserRouter([
  {
    path: "/",
    element: <ParentLayout />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "calender",
        element: <Calender />,
      },
      {
        path: "map",
        element: <Map />,
      },
      {
        path: "settings",
        element: <Settings />,
      },
    ],
  },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
