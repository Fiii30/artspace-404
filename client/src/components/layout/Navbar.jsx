import { useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { MoveLeft } from "lucide-react";

const links = [
  { label: "Home", to: "/" },
  { label: "Gallery", to: "/gallery" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  function closeMenu() {
    setOpen(false);
  }

  const { isAuthenticated } = useAuth();

  const location = useLocation();
  const navigate = useNavigate();

  const isDetailPage = location.pathname.startsWith("/work/");

  function handleBack() {
    setOpen(false);

    // Kalau ada riwayat sebelumnya, kembali. Kalau tidak (buka lewat link langsung), ke Gallery.
    if (window.history.state && window.history.state.idx > 0) {
      navigate(-1);
    } else {
      navigate("/gallery");
    }
  }
  return (
    <header className="sticky top-0 z-50 border-b border-neutral-300 bg-[#f4f2ee]/95 backdrop-blur">
      <nav className="flex items-center justify-between px-5 py-4 md:px-10 md:py-5">
        {isDetailPage ? (
          <button
            type="button"
            onClick={handleBack}
            aria-label="Kembali"
            className="-ml-2 flex h-11 items-center gap-2 px-2 text-xs font-bold uppercase tracking-widest"
          >
            <MoveLeft size={25} />
          </button>
        ) : (
          <Link
            to="/"
            onClick={closeMenu}
            className="text-lg font-extrabold uppercase tracking-tight w-10 md:w-15"
          >
            <img src="pgmicon.png" alt="" className="h-full object-cover" />
          </Link>
        )}

        <ul className="hidden items-center gap-6 text-xs uppercase tracking-widest md:flex">
          {links.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                className={({ isActive }) =>
                  `transition hover:text-[#ff3b00] ${
                    isActive ? "text-[#ff3b00]" : ""
                  }`
                }
              >
                {link.label}
              </NavLink>
            </li>
          ))}
          {isAuthenticated && (
            <li>
              <NavLink to="/admin" className="transition hover:text-[#ff3b00]">
                Admin
              </NavLink>
            </li>
          )}
        </ul>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-label={open ? "Tutup menu" : "Buka menu"}
          aria-expanded={open}
          className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 md:hidden"
        >
          <span
            className={`h-0.5 w-6 bg-black transition ${
              open ? "translate-y-2 rotate-45" : ""
            }`}
          />
          <span
            className={`h-0.5 w-6 bg-black transition ${
              open ? "opacity-0" : ""
            }`}
          />
          <span
            className={`h-0.5 w-6 bg-black transition ${
              open ? "-translate-y-2 -rotate-45" : ""
            }`}
          />
        </button>
      </nav>

      {/* Panel menu HP */}
      {open && (
        <div className="border-t border-neutral-300 bg-[#f4f2ee] px-5 pb-6 pt-2 md:hidden">
          <ul className="grid gap-1">
            {links.map((link) => (
              <li key={link.to}>
                <NavLink
                  to={link.to}
                  onClick={closeMenu}
                  className="block py-4 text-2xl font-extrabold uppercase tracking-tight"
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
            {isAuthenticated && (
              <li>
                <NavLink
                  to="/admin"
                  onClick={closeMenu}
                  className="block py-4 text-2xl font-extrabold uppercase tracking-tight"
                >
                  Admin
                </NavLink>
              </li>
            )}
          </ul>
        </div>
      )}
    </header>
  );
}
