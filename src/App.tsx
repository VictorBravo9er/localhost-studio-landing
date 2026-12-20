import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

const HomePage = lazy(() => import("@/pages/HomePage"));
const AdminPage = lazy(() => import("@/pages/AdminPage"));
const PrivacyPage = lazy(() => import("@/pages/PrivacyPage"));
const TermsPage = lazy(() => import("@/pages/TermsPage"));
const RestaurantDemoPage = lazy(
  () => import("@/pages/demos/RestaurantDemoPage"),
);
const ClinicDemoPage = lazy(() => import("@/pages/demos/ClinicDemoPage"));
const ShopDemoPage = lazy(() => import("@/pages/demos/ShopDemoPage"));

export default function App() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#1A1917]" />}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/demos/restaurant" element={<RestaurantDemoPage />} />
        <Route path="/demos/clinic" element={<ClinicDemoPage />} />
        <Route path="/demos/shop" element={<ShopDemoPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
