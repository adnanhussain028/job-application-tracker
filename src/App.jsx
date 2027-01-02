import { Routes, Route, Navigate } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";

import ProtectedRoute from "./routes/ProtectedRoute";
import PublicRoute from "./routes/PublicRoute";

import Dashboard from "./pages/Dashboard";
import Applications from "./pages/Applications";

import { lazy, Suspense } from "react";
import AnalyticsSkeleton from "./components/analytics/AnalyticsSkeleton";

import Settings from "./pages/Settings";
import Login from "./pages/Login";
import Register from "./pages/Register";

import Interviews from "./pages/Interviews";

const Analytics = lazy(() => import("./pages/Analytics"));

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/applications" element={<Applications />} />

          <Route path="/interviews" element={<Interviews />} />

          <Route
              path="/analytics"
              element={
                  <Suspense fallback={<AnalyticsSkeleton />}>
                      <Analytics />
                  </Suspense>
              }
          />

          <Route path="/settings" element={<Settings />} />
        </Route>
      </Route>

      {/* Fallback Route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
