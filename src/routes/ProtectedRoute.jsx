import { Navigate, Outlet } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import useAuth from "../hooks/useAuth.js";

export default function ProtectedRoute() {
  const { isAuthenticated, loading, authError } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <LoaderCircle className="size-8 animate-spin" />
      </div>
    );
  }

  if (authError) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4">
        <p className="text-sm text-muted-foreground">{authError}</p>

        <button
          onClick={() => window.location.reload()}
          className="text-sm font-medium underline"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
