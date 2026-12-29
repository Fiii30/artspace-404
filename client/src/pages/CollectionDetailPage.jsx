import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getCollectionById } from "../services/collectionService";
import WorkCard from "../components/gallery/WorkCard";
import Lightbox from "../components/gallery/Lightbox";
import {MoveLeft} from "lucide-react"

export default function CollectionDetailPage() {
  const { id } = useParams();
  const [collection, setCollection] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const data = await getCollectionById(id);
        if (active) setCollection(data);
      } catch {
        if (active) setError("Collection tidak ditemukan.");
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <main className="px-5 py-16 md:px-10">
        <p className="text-sm text-neutral-500">Loading collection...</p>
      </main>
    );
  }

  if (error || !collection) {
    return (
      <main className="px-5 py-16 md:px-10">
        <p className="text-sm text-red-700">{error}</p>
        <Link
          to="/gallery?tab=collections"
          className="mt-4 inline-block text-xs uppercase tracking-widest underline underline-offset-4 hover:text-[#ff3b00]"
        >
          Kembali ke Gallery
        </Link>
      </main>
    );
  }

  const artworks = collection.artworks ?? [];
  const media = collection.media ?? [];
  const categories = collection.categories ?? [];
  const pictures = media.filter((item) => item.media_type === "Picture");
  const videos = media.filter((item) => item.media_type === "Video");

  function openMedia(item) {
    setLightboxIndex(media.findIndex((m) => m.id === item.id));
  }

  return (
    <main className="px-5 py-10 md:px-10 md:py-16">
      <Link
        to="/gallery?tab=collections"
        className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-neutral-500 transition hover:text-[#ff3b00]"
      >
        <MoveLeft className="h-4 w-4" />
        Collections
      </Link>

      <h1 className="mt-3 text-3xl font-extrabold uppercase tracking-tight md:text-5xl">
        {collection.name}
      </h1>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] uppercase tracking-widest">
        {categories.length > 0 && (
          <span className="text-[#ff3b00]">
            {categories.map((c) => c.name).join(", ")}
          </span>
        )}
        <span className="text-neutral-500">
          {artworks.length} artwork · {media.length} media
        </span>
      </div>

      {collection.description && (
        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-neutral-700">
          {collection.description}
        </p>
      )}

      {media.length > 0 && (
        <section className="mt-10 border-t border-neutral-300 pt-8">
          <h2 className="text-xl font-extrabold uppercase tracking-tight md:text-2xl">
            Media Tambahan
          </h2>

          {pictures.length > 0 && (
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6">
              {pictures.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openMedia(item)}
                  className="group block text-left"
                >
                  <div className="aspect-4/3 w-full overflow-hidden bg-neutral-200">
                    <img
                      src={item.url}
                      alt={collection.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition md:group-hover:opacity-85"
                    />
                  </div>
                  {item.category?.name && (
                    <p className="mt-1 font-momo-trust-display text-[18px] tracking-tighter text-neutral-700">
                      {item.category.name}
                    </p>
                  )}
                </button>
              ))}
            </div>
          )}

          {videos.length > 0 && (
            <div className="mt-5 grid gap-4">
              {videos.map((item) => (
                <div key={item.id}>
                  <video src={item.url} controls className="w-full" />
                  {item.category?.name && (
                    <p className="mt-1 text-[11px] uppercase tracking-tighter text-neutral-500">
                      {item.category.name}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      <section className="mt-10 border-t border-neutral-300 pt-8">
        <h2 className="text-xl font-extrabold uppercase tracking-tight md:text-2xl">
          Artwork ({artworks.length})
        </h2>

        {artworks.length === 0 ? (
          <p className="mt-4 text-sm text-neutral-500">
            Belum ada artwork di dalam collection ini.
          </p>
        ) : (
          <div className="mt-5 grid gap-3 sm:gap-5 md:grid-cols-3 md:gap-8">
            {artworks.map((work) => (
              <WorkCard key={work.id} work={work} />
            ))}
          </div>
        )}
      </section>

      {lightboxIndex !== null && (
        <Lightbox
          items={media}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onChange={setLightboxIndex}
        />
      )}
    </main>
  );
}
