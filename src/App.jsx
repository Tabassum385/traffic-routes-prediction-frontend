import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { BarChart3, MapPinned } from "lucide-react";
import { useAuth } from "./context/AuthContext";
import HomePage from "./pages/HomePage";
import MapPage from "./pages/MapPage";
import AdminPage from "./pages/AdminPage";
import SettingsPage from "./pages/SettingsPage";
import NotificationsPage from "./pages/NotificationsPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import HelpPage from "./pages/HelpPage";

function AdminOnly({ children }) {
  const { user, isAdmin } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return children;
}

function App() {
  const location = useLocation();
  const { isAdmin } = useAuth();
  const isFullPageMap = location.pathname === "/map";
  const isLandingPage = location.pathname === "/";
  const isDashboardPage = location.pathname === "/admin";
  const isSettingsPage = location.pathname === "/settings";
  const isNotificationsPage = location.pathname === "/notifications";
  const isAuthPage = location.pathname === "/login" || location.pathname === "/signup";
  const isHelpPage = location.pathname === "/help";
  const navBase =
    "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-all duration-200";

  return (
    <div className="min-h-screen text-slate-900">
      {!isFullPageMap && !isLandingPage && !isDashboardPage && !isSettingsPage && !isNotificationsPage && !isAuthPage && !isHelpPage && <header className="sticky top-0 z-[999] border-b border-slate-200/80 bg-white/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-6">
          <Link to="/" className="inline-flex items-center gap-3">
            <img src="/favicon.svg" alt="" className="h-8 w-8" />
            <span className="text-lg font-semibold tracking-tight text-slate-900">Traffic Route Finder</span>
          </Link>
          <nav className="flex items-center gap-2">
            <Link
              to="/map"
              className={`${navBase} ${
                location.pathname === "/map"
                  ? "border-teal-300 bg-teal-50 text-teal-800 shadow-sm"
                  : "border-slate-300 bg-white text-slate-700 hover:border-teal-200 hover:text-teal-800"
              }`}
            >
              <MapPinned size={16} /> Map
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                className={`${navBase} ${
                  location.pathname === "/admin"
                    ? "border-teal-300 bg-teal-50 text-teal-800 shadow-sm"
                    : "border-slate-300 bg-white text-slate-700 hover:border-teal-200 hover:text-teal-800"
                }`}
              >
                <BarChart3 size={16} /> Admin
              </Link>
            )}
          </nav>
        </div>
      </header>}

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/admin" element={<AdminOnly><AdminPage /></AdminOnly>} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/help" element={<HelpPage />} />
      </Routes>
    </div>
  );
}

export default App;
