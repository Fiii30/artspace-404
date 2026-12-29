import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import WorkCard from "../components/gallery/WorkCard";
import CollectionCover from "../components/gallery/CollectionCover";
import { getAllArtwork } from "../services/artworkService";
import { getCollections } from "../services/collectionService";
import { getCategories } from "../services/categoryService";

const TABS = [
  { key: "works", label: "Artwork" },
  { key: "collections", label: "Collection" },
];

export default function GalleryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get("category") ?? "";
  const activeTab =
    searchParams.get("tab") === "collections" ? "collections" : "works";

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
    const next = {};
    if (activeTab === "collections") next.tab = "collections";
    if (categoryId) next.category = categoryId;

    setSearchParams(next, { replace: true });
  }

  function selectTab(tabKey) {
    const next = {};
    if (tabKey === "collections") next.tab = "collections";
    if (activeCategory) next.category = activeCategory;

    setSearchParams(next, { replace: true });
  }

  const filteredWorks = activeCategory
    ? works.filter(
        (work) =>
          String(work.category_id ?? work.category?.id ?? "") ===
          activeCategory,
      )
    : works;

  const filteredCollections = activeCategory
    ? collections.filter((item) =>
        (item.categories ?? []).some(
          (category) => String(category.id) === activeCategory,
        ),
      )
    : collections;

  return (
    <main className="px-5 py-10 md:px-10 md:py-16">
      <p className="mb-3 text-[11px] uppercase tracking-[0.2em] text-neutral-500 md:text-xs">
        Archive
      </p>

      <h1 className="text-4xl font-extrabold uppercase tracking-tight sm:text-5xl md:text-7xl">
        Gallery
      </h1>

      <div className="mt-6 grid grid-cols-2 border-b border-neutral-300 md:w-fit md:min-w-[320px]">
        {TABS.map((item) => {
          const count =
            item.key === "works"
              ? filteredWorks.length
              : filteredCollections.length;
          const active = activeTab === item.key;

          return (
            <button
              key={item.key}
              type="button"
              onClick={() => selectTab(item.key)}
              className={`min-h-[44px] border-b-2 px-4 text-xs uppercase tracking-widest transition ${
                active
                  ? "border-black font-bold text-black"
                  : "border-transparent text-neutral-500 hover:text-black"
              }`}
            >
              {item.label} ({count})
            </button>
          );
        })}
      </div>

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

      {error && activeTab === "works" && (
        <p className="mt-8 text-sm text-red-700">{error}</p>
      )}

      {!loading && activeTab === "works" && !error && (
        filteredWorks.length === 0 ? (
          <p className="mt-8 text-sm text-neutral-500">
            {activeCategory
              ? "Belum ada karya pada kategori ini."
              : "Belum ada karya dalam arsip."}
          </p>
        ) : (
          <div className="mt-8 grid gap-3 sm:gap-5 md:mt-10 md:grid-cols-3 md:gap-8">
            {filteredWorks.map((work) => (
              <WorkCard key={work.id} work={work} />
            ))}
          </div>
        )
      )}

      {!loading && activeTab === "collections" && (
        filteredCollections.length === 0 ? (
          <p className="mt-8 text-sm text-neutral-500">
            {activeCategory
              ? "Belum ada collection pada kategori ini."
              : "Belum ada collection dalam arsip."}
          </p>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 md:mt-10 md:grid-cols-3 md:gap-8 lg:grid-cols-4">
            {filteredCollections.map((item) => (
              <Link
                key={item.id}
                to={`/collection/${item.id}`}
                className="group block"
              >
                <CollectionCover covers={item.covers} name={item.name} />
                <div className="mt-2">
                  <p className="truncate tracking-tighter text-lg font-momo-trust-display transition group-hover:text-[#ff3b00]">
                    {item.name}
                  </p>
                  <div className="mt-0.5 flex items-center justify-between gap-2 text-[11px] uppercase tracking-widest">
                    <span className="truncate text-[#ff3b00] font-mono">
                      {(item.categories ?? []).map((c) => c.name).join(", ") ||
                        "Tanpa kategori"}
                    </span>
                    <span className="shrink-0 text-neutral-500">
                      {item.artworks?.length ?? 0} artwork
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )
      )}
    </main>
  );
}
