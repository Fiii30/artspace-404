import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getArtworkById } from "../services/artworkService";
import Lightbox from "../components/gallery/Lightbox";
import { MoveLeft } from "lucide-react";

export default function WorkDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [work, setWork] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const data = await getArtworkById(id);
        if (active) setWork(data);
      } catch {
        if (active) setError("Karya tidak ditemukan.");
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
        <p className="text-sm text-neutral-500">Loading Artwork...</p>
      </main>
    );
  }

  if (error || !work) {
    return (
      <main className="px-5 py-16 md:px-10">
        <p className="text-sm text-red-700">{error}</p>
      </main>
    );
  }

  const media = work.media ?? [];
  const cover = media.find((item) => item.is_cover) ?? media[0];
  const pictures = media.filter(
    (item) => item.media_type === "Picture" && item.id !== cover?.id,
  );
  const videos = media.filter((item) => item.media_type === "Video");

  const allMedia = [
    ...(cover ? [cover] : []),
    ...media.filter((item) => item.id !== cover?.id),
  ];

  function openMedia(item) {
    setLightboxIndex(allMedia.findIndex((m) => m.id === item.id));
  }

  return (
    <main className="px-5 py-10 md:px-10 md:py-16">
      <button
        type="button"
        onClick={() =>
          window.history.state?.idx > 0 ? navigate(-1) : navigate("/gallery")
        }
        className="mb-4 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-neutral-500 transition hover:text-[#ff3b00]"
      >
        <MoveLeft className="h-4 w-4" />
        Back
      </button>

      <h1 className="mt-2 text-3xl font-extrabold uppercase tracking-tight md:text-5xl">
        {work.title}
      </h1>

      <p className="mt-2 text-[11px] uppercase tracking-[0.2em] text-neutral-500">
        {work.location ?? "Unknown"}
        {work.taken_at ? ` · ${work.taken_at.slice(0, 4)}` : ""}
      </p>

      {cover && (
        <button
          type="button"
          onClick={() => openMedia(cover)}
          className="mt-6 block w-full"
        >
          <img
            src={cover.url}
            alt={work.title}
            className="w-full object-cover"
          />
        </button>
      )}

      {work.description && (
        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-neutral-700">
          {work.description}
        </p>
      )}

      {pictures.length > 0 && (
        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3">
          {pictures.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => openMedia(item)}
              className="block"
            >
              <img
                src={item.url}
                alt={work.title}
                loading="lazy"
                className="aspect-square w-full object-cover transition active:opacity-70 md:hover:opacity-80"
              />
            </button>
          ))}
        </div>
      )}

      {videos.length > 0 && (
        <div className="mt-8 grid gap-4">
          {videos.map((item) => (
            <video key={item.id} src={item.url} controls className="w-full" />
          ))}
        </div>
      )}

      {lightboxIndex !== null && (
        <Lightbox
          items={allMedia}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onChange={setLightboxIndex}
        />
      )}
    </main>
  );
}
