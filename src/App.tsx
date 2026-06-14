import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { MoodProvider } from "@/context/MoodContext";
import { Dashboard } from "@/pages/Dashboard";
import { Journal } from "@/pages/Journal";
import { Analytics } from "@/pages/Analytics";
import { Settings } from "@/pages/Settings";

const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: "journal", element: <Journal /> },
      { path: "analytics", element: <Analytics /> },
      { path: "settings", element: <Settings /> },
    ],
  },
]);

export default function App() {
  return (
    <MoodProvider>
      <RouterProvider router={router} />
    </MoodProvider>
  );
}
