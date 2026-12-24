import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAllArtwork } from "../../services/artworkService";
import { deleteArtwork } from "../../services/adminArtworkService";
import { useAuth } from "../../context/AuthContext";

export default function DashboardPage() {
  const { logout } = useAuth();
  const [works, setWorks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadWorks() {
    setLoading(true);

    try {
      const data = await getAllArtwork();
      setWorks(data);
    } catch {
      setError("Gagal memuat karya.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadWorks();
  }, []);

  async function handleDelete(work) {
    const confirmed = window.confirm(
      `Hapus "${work.title}"? Tindakan ini tidak bisa dibatalkan.`,
    );

    if (!confirmed) return;

    try {
      await deleteArtwork(work.id);
      setWorks((prev) => prev.filter((item) => item.id !== work.id));
    } catch {
      window.alert("Gagal menghapus karya.");
    }
  }

  return (
    <main className="px-5 py-10 md:px-10 md:py-16">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-neutral-500">
            Admin
          </p>
          <h1 className="mt-2 text-3xl font-extrabold uppercase tracking-tight md:text-5xl">
            Manage Posts
          </h1>
        </div>

        <button
          type="button"
          onClick={logout}
          className="min-h-[32px] shrink-0 border border-neutral-400 px-4 text-[11px] uppercase tracking-widest transition active:bg-black active:text-[#f4f2ee]"
        >
          Keluar
        </button>
      </div>

      <Link
        to="/admin/new"
        className="mt-6 flex min-h-[42px] w-full items-center justify-center bg-black text-xs uppercase tracking-widest text-[#f4f2ee] transition active:bg-[#ff3b00] md:w-fit md:px-8 md:hover:bg-[#ff3b00]"
      >
        + Tambah Karya
      </Link>

      {loading && <p className="mt-8 text-sm text-neutral-500">Memuat...</p>}

      {error && <p className="mt-8 text-sm text-red-700">{error}</p>}

      {!loading && !error && works.length === 0 && (
        <p className="mt-8 text-sm text-neutral-500">
          Belum ada karya. Mulai dengan menambah karya.
        </p>
      )}

      <div className="mt-6 grid gap-3">
        {works.map((work) => {
          const cover =
            work.media?.find((item) => item.is_cover) ?? work.media?.[0];

          return (
            <div
              key={work.id}
              className="flex items-center gap-3 border border-neutral-300 p-3"
            >
              <div className="h-16 w-16 shrink-0 overflow-hidden bg-neutral-200">
                {cover && (
                  <img
                    src={cover.url}
                    alt={work.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold uppercase tracking-tight">
                  {work.title}
                </p>
                <p className="mt-0.5 truncate text-[11px] uppercase tracking-widest text-neutral-500">
                  {work.location ?? "Unknown"} · {work.year ?? "-"}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleDelete(work)}
                className="min-h-[34px] shrink-0 border border-red-300 px-3 text-[11px] uppercase tracking-widest text-red-700 transition active:bg-red-700 active:text-white"
              >
                Hapus
              </button>
            </div>
          );
        })}
      </div>
    </main>
  );
}
