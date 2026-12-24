import { useEffect, useRef } from "react";

export default function Lightbox({ items, index, onClose, onChange }) {
  const touchStartX = useRef(null);
  const current = items[index];

  function prev() {
    onChange((index - 1 + items.length) % items.length);
  }

  function next() {
    onChange((index + 1) % items.length);
  }

  // Keyboard + kunci scroll halaman saat lightbox terbuka.
  useEffect(() => {
    function handleKey(event) {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") prev();
      if (event.key === "ArrowRight") next();
    }

    window.addEventListener("keydown", handleKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = previousOverflow;
    };
  });

  function handleTouchStart(event) {
    touchStartX.current = event.touches[0].clientX;
  }

  function handleTouchEnd(event) {
    if (touchStartX.current === null) return;

    const diff = event.changedTouches[0].clientX - touchStartX.current;

    if (Math.abs(diff) > 50) {
      if (diff > 0) prev();
      else next();
    }

    touchStartX.current = null;
  }

  if (!current) return null;

  return (
    <div
      className="fixed inset-0 z-100 flex flex-col bg-black/95"
      onClick={onClose}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="flex items-center justify-between px-5 py-4 text-xs uppercase tracking-widest text-white">
        <span>
          {index + 1} / {items.length}
        </span>

        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="flex h-11 w-11 items-center justify-center text-2xl"
        >
          ×
        </button>
      </div>

      <div className="relative flex flex-1 items-center justify-center overflow-hidden px-2">
        {current.media_type === "Video" ? (
          <video
            key={current.id}
            src={current.url}
            controls
            autoPlay
            playsInline
            onClick={(event) => event.stopPropagation()}
            className="max-h-full max-w-full"
          />
        ) : (
          <img
            key={current.id}
            src={current.url}
            alt=""
            onClick={(event) => event.stopPropagation()}
            className="max-h-full max-w-full object-contain"
          />
        )}

        {items.length > 1 && (
          <>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                prev();
              }}
              aria-label="Sebelumnya"
              className="absolute left-2 hidden h-12 w-12 items-center justify-center bg-white/10 text-2xl text-white md:flex"
            >
              ‹
            </button>

            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                next();
              }}
              aria-label="Berikutnya"
              className="absolute right-2 hidden h-12 w-12 items-center justify-center bg-white/10 text-2xl text-white md:flex"
            >
              ›
            </button>
          </>
        )}
      </div>

      <div className="safe-bottom" />
    </div>
  );
}
