import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Pin } from "lucide-react";
import { getAllArtwork } from "../../services/artworkService";
import {
  deleteArtwork,
  togglePinArtwork,
} from "../../services/adminArtworkService";
import {
  getCollections,
  deleteCollection,
} from "../../services/collectionService";
import { useAuth } from "../../context/AuthContext";
import CollectionCover from "../../components/gallery/CollectionCover";

const TABS = [
  { key: "works", label: "Karya" },
  { key: "collections", label: "Collection" },
];

export default function DashboardPage() {
  const { logout } = useAuth();

  const [tab, setTab] = useState("works");
  const [works, setWorks] = useState([]);
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [collectionError, setCollectionError] = useState("");
  const [pinningId, setPinningId] = useState(null);

  useEffect(() => {
    let active = true;

    async function load() {
      const [workResult, collectionResult] = await Promise.allSettled([
        getAllArtwork(),
        getCollections(),
      ]);

      if (!active) return;

      if (workResult.status === "fulfilled") {
        setWorks(workResult.value);
      } else {
        setError("Gagal memuat karya.");
      }

      if (collectionResult.status === "fulfilled") {
        setCollections(collectionResult.value);
      } else {
        setCollectionError("Gagal memuat collection.");
      }

      setLoading(false);
    }

    load();

    return () => {
      active = false;
    };
  }, []);

  async function handleTogglePin(work) {
    setPinningId(work.id);

    try {
      const updated = await togglePinArtwork(work.id);
      setWorks((prev) =>
        prev.map((item) => (item.id === work.id ? updated : item)),
      );
    } catch (err) {
      window.alert(
        err?.response?.data?.message || "Gagal mengubah status pin.",
      );
    } finally {
      setPinningId(null);
    }
  }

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

  async function handleDeleteCollection(item) {
    const confirmed = window.confirm(
      `Hapus collection "${item.name}"? Artwork aslinya tidak ikut terhapus.`,
    );

    if (!confirmed) return;

    try {
      await deleteCollection(item.id);
      setCollections((prev) => prev.filter((x) => x.id !== item.id));
    } catch {
      window.alert("Gagal menghapus collection.");
    }
  }

  const isWorks = tab === "works";
  const list = isWorks ? works : collections;
  const pinnedCount = works.filter((item) => item.is_pinned).length;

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

      <div className="mt-6 grid grid-cols-2 border-b border-neutral-300">
        {TABS.map((item) => {
          const count =
            item.key === "works" ? works.length : collections.length;
          const active = tab === item.key;

          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`min-h-[44px] border-b-2 text-xs uppercase tracking-widest transition ${
                active
                  ? "border-black font-bold text-black"
                  : "border-transparent text-neutral-500"
              }`}
            >
              {item.label} ({count})
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Link
          to={isWorks ? "/admin/new" : "/admin/collections/new"}
          className="flex min-h-[42px] w-full items-center justify-center bg-black text-xs uppercase tracking-widest text-[#f4f2ee] transition active:bg-[#ff3b00] md:w-fit md:px-8 md:hover:bg-[#ff3b00]"
        >
          {isWorks ? "+ Tambah Karya" : "+ Tambah Collection"}
        </Link>

        {isWorks && (
          <p className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-widest text-neutral-500">
            <Pin className="h-3.5 w-3.5" />
            Pin Homepage: {pinnedCount}/3
          </p>
        )}
      </div>

      {loading && <p className="mt-8 text-sm text-neutral-500">Loading...</p>}

      {isWorks && error && <p className="mt-8 text-sm text-red-700">{error}</p>}
      {!isWorks && collectionError && (
        <p className="mt-8 text-sm text-red-700">{collectionError}</p>
      )}

      {!loading &&
        list.length === 0 &&
        !(isWorks ? error : collectionError) && (
          <p className="mt-8 text-sm text-neutral-500">
            {isWorks
              ? "Belum ada karya. Mulai dengan menambah karya."
              : "Belum ada collection. Mulai dengan menambah collection."}
          </p>
        )}

      <div className="mt-6 grid gap-3">
        {isWorks &&
          works.map((work) => {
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
                  <span className="text-xs font-normal capitalize">
                    {work.category?.name || "Tanpa Kategori"}
                  </span>
                  <p className="mt-0.5 truncate text-[11px] uppercase tracking-widest text-neutral-500">
                    {work.location ?? "Unknown"} · {work.year ?? "-"}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    disabled={pinningId === work.id}
                    onClick={() => handleTogglePin(work)}
                    aria-label={
                      work.is_pinned
                        ? `Lepas pin ${work.title}`
                        : `Pin ${work.title} ke homepage`
                    }
                    className={`inline-flex min-h-[34px] items-center gap-1 border px-3 text-[11px] uppercase tracking-widest transition disabled:opacity-50 ${
                      work.is_pinned
                        ? "border-[#ff3b00] bg-[#ff3b00] text-[#f4f2ee]"
                        : "border-neutral-400 text-neutral-600 hover:border-black hover:text-black"
                    }`}
                  >
                    <Pin className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">
                      {work.is_pinned ? "Dipin" : "Pin"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(work)}
                    className="min-h-[34px] shrink-0 border border-red-300 px-3 text-[11px] uppercase tracking-widest text-red-700 transition active:bg-red-700 active:text-white"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            );
          })}

        {!isWorks &&
          collections.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-3 border border-neutral-300 p-3"
            >
              <div className="w-16 shrink-0 overflow-hidden">
                <CollectionCover covers={item.covers} name={item.name} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="mt-0.5 truncate text-[11px] uppercase tracking-widest text-neutral-500">
                  {item.artworks.length} artwork · {item.media?.length ?? 0}{" "}
                  media
                </p>
                <p className="mt-0.5 truncate text-[11px] uppercase tracking-widest text-[#ff3b00]">
                  {item.categories.map((c) => c.name).join(", ") ||
                    "Tanpa kategori"}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleDeleteCollection(item)}
                className="min-h-[34px] shrink-0 border border-red-300 px-3 text-[11px] uppercase tracking-widest text-red-700 transition active:bg-red-700 active:text-white"
              >
                Hapus
              </button>
            </div>
          ))}
      </div>
    </main>
  );
}
