import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, checking } = useAuth();
  const location = useLocation();

  // Selagi token diperiksa, jangan tampilkan apa pun
  // agar admin tidak sempat melihat halaman.
  if (checking) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-5">
        <p className="text-xs uppercase tracking-widest text-neutral-500">
          Memeriksa sesi...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Simpan halaman asal agar bisa kembali setelah login.
    return (
      <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
    );
  }

  return children;
}
