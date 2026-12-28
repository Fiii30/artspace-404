import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import WorkCard from "../components/gallery/WorkCard";
import CollectionCover from "../components/gallery/CollectionCover";
import { getAllArtwork } from "../services/artworkService";
import { getCollections } from "../services/collectionService";
import { getCategories } from "../services/categoryService";

export default function GalleryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get("category") ?? "";

  const [works, setWorks] = useState([]);
  const [collections, setCollections] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      const [workResult, collectionResult, categoryResult] =
        await Promise.allSettled([
          getAllArtwork(),
          getCollections(),
          getCategories(),
        ]);

      if (!active) return;

      if (workResult.status === "fulfilled") {
        setWorks(workResult.value);
      } else {
        setError("Gagal memuat karya. Pastikan backend berjalan.");
      }

      if (collectionResult.status === "fulfilled") {
        setCollections(collectionResult.value);
      }

      if (categoryResult.status === "fulfilled") {
        setCategories(categoryResult.value);
      }

      setLoading(false);
    }

    load();

    return () => {
      active = false;
    };
  }, []);

  function selectCategory(categoryId) {
    if (!categoryId) {
      setSearchParams({}, { replace: true });
      return;
    }

    setSearchParams({ category: categoryId }, { replace: true });
  }

  const filteredWorks = useMemo(() => {
    if (!activeCategory) return works;

    return works.filter(
      (work) =>
        String(work.category_id ?? work.category?.id ?? "") === activeCategory,
    );
  }, [works, activeCategory]);

  const filteredCollections = useMemo(() => {
    if (!activeCategory) return collections;

    return collections.filter((item) =>
      (item.categories ?? []).some(
        (category) => String(category.id) === activeCategory,
      ),
    );
  }, [collections, activeCategory]);

  return (
    <main className="px-5 py-10 md:px-10 md:py-16">
      <p className="mb-3 text-[11px] uppercase tracking-[0.2em] text-neutral-500 md:text-xs">
        Archive
      </p>

      <h1 className="text-4xl font-extrabold uppercase tracking-tight sm:text-5xl md:text-7xl">
        Gallery
      </h1>

      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => selectCategory("")}
          className={`min-h-[38px] border px-4 text-[11px] uppercase tracking-widest transition ${
            !activeCategory
              ? "border-black bg-black text-[#f4f2ee]"
              : "border-neutral-400 text-neutral-700 hover:border-black hover:text-black"
          }`}
        >
          Semua
        </button>

        {categories.map((category) => {
          const isActive = activeCategory === String(category.id);

          return (
            <button
              key={category.id}
              type="button"
              onClick={() => selectCategory(String(category.id))}
              className={`min-h-[38px] border px-4 text-[11px] uppercase tracking-widest transition ${
                isActive
                  ? "border-black bg-black text-[#f4f2ee]"
                  : "border-neutral-400 text-neutral-700 hover:border-black hover:text-black"
              }`}
            >
              {category.name}
            </button>
          );
        })}
      </div>

      {loading && (
        <p className="mt-8 text-sm text-neutral-500">Memuat karya...</p>
      )}

      {error && <p className="mt-8 text-sm text-red-700">{error}</p>}

      {!loading &&
        !error &&
        filteredWorks.length === 0 &&
        filteredCollections.length === 0 && (
          <p className="mt-8 text-sm text-neutral-500">
            {activeCategory
              ? "Belum ada karya atau collection pada kategori ini."
              : "Belum ada karya dalam arsip."}
          </p>
        )}

      {!loading && filteredCollections.length > 0 && (
        <section className="mt-10 border-t border-neutral-300 pt-8 md:mt-12 md:pt-10">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-xl font-extrabold uppercase tracking-tight md:text-2xl">
              Collections
            </h2>
            <span className="text-[11px] uppercase tracking-widest text-neutral-500">
              {filteredCollections.length} item
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 md:gap-8 lg:grid-cols-4">
            {filteredCollections.map((item) => (
              <div key={item.id} className="block">
                <CollectionCover covers={item.covers} name={item.name} />
                <div className="mt-2">
                  <p className="truncate text-lg font-momo-trust-display">
                    {item.name}
                  </p>
                  <div className="mt-0.5 flex items-center justify-between gap-2 text-[11px] uppercase tracking-widest">
                    <span className="truncate text-[#ff3b00]">
                      {(item.categories ?? []).map((c) => c.name).join(", ") ||
                        "Tanpa kategori"}
                    </span>
                    <span className="shrink-0 text-neutral-500">
                      {item.artworks?.length ?? 0} artwork
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {!loading && filteredWorks.length > 0 && (
        <section className="mt-10 border-t border-neutral-300 pt-8 md:mt-12 md:pt-10">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-xl font-extrabold uppercase tracking-tight md:text-2xl">
              Artwork
            </h2>
            <span className="text-[11px] uppercase tracking-widest text-neutral-500">
              {filteredWorks.length} item
            </span>
          </div>

          <div className="mt-5 grid gap-3 sm:gap-5 md:grid-cols-3 md:gap-8">
            {filteredWorks.map((work) => (
              <WorkCard key={work.id} work={work} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
