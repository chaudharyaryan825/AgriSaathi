import { lazy as reactLazy, Suspense } from "react";

/** lazy() that reloads the page once if a page's file is missing (the site was redeployed while open). */
function lazy(load) {
  return reactLazy(() => load().then((m) => { sessionStorage.removeItem("agrisaathi_chunk_reload"); return m; }).catch((err) => {
    if (!sessionStorage.getItem("agrisaathi_chunk_reload")) {
      sessionStorage.setItem("agrisaathi_chunk_reload", "1");
      window.location.reload();
      return new Promise(() => {});
    }
    throw err;
  }));
}
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { UserProvider, useUser } from "./context/UserContext";
import AppShell from "./components/AppShell";
import ErrorBoundary, { ProblemScreen } from "./components/ErrorBoundary";
import i18n, { useT } from "./i18n";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
const Onboarding = lazy(() => import("./pages/Onboarding"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const CropAdvisor = lazy(() => import("./pages/CropAdvisor"));
const MandiDiversification = lazy(() => import("./pages/MandiDiversification"));
const SeedAdvisor = lazy(() => import("./pages/SeedAdvisor"));
const Profile = lazy(() => import("./pages/Profile"));
const Schemes = lazy(() => import("./pages/Schemes"));
const Privacy = lazy(() => import("./pages/Privacy"));

function SessionProblem() {
  const { sessionError, retrySession } = useUser();
  const { t } = useT();
  return (
    <ProblemScreen
      title={t("Cannot reach AgriSaathi")}
      message={`${sessionError} ${t("You are still logged in.")}`}
      actionLabel={t("Try again")}
      onAction={retrySession}
    />
  );
}

function RequireAuth({ children }) {
  const { isAuthenticated, onboarded, loading, sessionError } = useUser();
  if (loading) return <PageFallback />;
  if (sessionError) return <SessionProblem />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!onboarded) return <Navigate to="/onboarding" replace />;
  return children;
}

/** Logged in, onboarding not required (used for the onboarding page itself). */
function RequireLogin({ children }) {
  const { isAuthenticated, loading, sessionError } = useUser();
  if (loading) return <PageFallback />;
  if (sessionError) return <SessionProblem />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
}

function RootRedirect() {
  const { isAuthenticated, onboarded, loading, sessionError } = useUser();
  if (loading) return <PageFallback />;
  if (sessionError) return <SessionProblem />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={onboarded ? "/dashboard" : "/onboarding"} replace />;
}

function i18nLoading() {
  return i18n.t("common.loading");
}

function PageFallback() {
  return (
    <div className="min-h-screen bg-mesh flex items-center justify-center" role="status" aria-label={i18nLoading()}>
      <div className="flex gap-1.5">
        {[0, 1, 2].map((i) => <span key={i} className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />)}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
    <UserProvider>
      <BrowserRouter>
        <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/onboarding" element={<RequireLogin><Onboarding /></RequireLogin>} />
          <Route path="/privacy" element={<Privacy />} />

          <Route
            element={
              <RequireAuth>
                <AppShell />
              </RequireAuth>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/crops" element={<CropAdvisor />} />
            <Route path="/mandi" element={<MandiDiversification />} />
            <Route path="/seeds" element={<SeedAdvisor />} />
            <Route path="/schemes" element={<Schemes />} />
            <Route path="/profile" element={<Profile />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </Suspense>
      </BrowserRouter>
    </UserProvider>
    </ErrorBoundary>
  );
}
