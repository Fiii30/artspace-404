import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";

import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import ProtectedRoute from "./components/admin/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";

import HomePage from "./pages/HomePage";
import GalleryPage from "./pages/GalleryPage";
import LoginPage from "./pages/admin/LoginPage";
import DashboardPage from "./pages/admin/DashboardPage";
import ArtworkFormPage from "./pages/admin/ArtworkFormPage";
import WorkDetailPage from "./pages/WorkDetailPage";
import CollectionDetailPage from "./pages/CollectionDetailPage";
import CollectionFormPage from "./pages/admin/CollectionFormPage";
import AboutPage from "./pages/AboutPage";

function AdminLayout() {
  return (
    <ProtectedRoute>
      <Outlet />
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="flex min-h-screen flex-col">
          <Navbar />

          <div className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/gallery" element={<GalleryPage />} />

              <Route path="/admin/login" element={<LoginPage />} />

              <Route path="/work/:id" element={<WorkDetailPage />} />

              <Route path="/about" element={<AboutPage/>} />

              <Route
                path="/collection/:id"
                element={<CollectionDetailPage />}
              />

              <Route element={<AdminLayout />}>
                <Route path="/admin" element={<DashboardPage />} />
                <Route path="/admin/new" element={<ArtworkFormPage />} />
                <Route path="/admin/edit/:id" element={<ArtworkFormPage />} />
                <Route
                  path="/admin/collections/new"
                  element={<CollectionFormPage />}
                />
              </Route>
            </Routes>
          </div>

          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
