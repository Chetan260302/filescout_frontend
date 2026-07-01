import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAppSelector } from "@/redux/hooks";

export default function ProtectedRoutes() {
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const location = useLocation();

  // Redirect to login and preserve the attempted URL so we can redirect back after login
  if (!isAuthenticated) {
    const attemptedPath = location.pathname + location.search;
    return <Navigate to={`/login?pendingUrl=${encodeURIComponent(attemptedPath)}`} replace />;
  }

  return <Outlet />;
}
