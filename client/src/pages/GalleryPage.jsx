import { useEffect, useState } from "react";
import WorkCard from "../components/gallery/WorkCard";
import { getAllArtwork } from "../services/artworkService";

export default function GalleryPage() {
  const [works, setWorks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const data = await getAllArtwork();

        if (active) {
          setWorks(data);
        }
      } catch {
        if (active) {
          setError("Gagal memuat karya. Pastikan backend berjalan.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="px-5 py-10 md:px-10 md:py-16">
      <p className="mb-3 text-[11px] uppercase tracking-[0.2em] text-neutral-500 md:text-xs">
        Archive
      </p>

      <h1 className="text-4xl font-extrabold uppercase tracking-tight sm:text-5xl md:text-7xl">
        Gallery
      </h1>

      {loading && (
        <p className="mt-8 text-sm text-neutral-500">Memuat karya...</p>
      )}

      {error && <p className="mt-8 text-sm text-red-700">{error}</p>}

      {!loading && !error && works.length === 0 && (
        <p className="mt-8 text-sm text-neutral-500">
          Belum ada karya dalam arsip.
        </p>
      )}

      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 md:mt-12 md:grid-cols-3 md:gap-8">
        {works.map((work) => (
          <WorkCard key={work.id} work={work} />
        ))}
      </div>
    </main>
  );
}
