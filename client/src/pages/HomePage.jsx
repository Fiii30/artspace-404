import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCategories } from "../services/categoryService";
import { getPinnedArtwork } from "../services/artworkService";

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [pinnedWorks, setPinnedWorks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [categoryResult, pinnedResult] = await Promise.allSettled([
          getCategories(),
          getPinnedArtwork(),
        ]);

        if (!active) return;

        if (categoryResult.status === "fulfilled") {
          setCategories(categoryResult.value);
        }

        if (pinnedResult.status === "fulfilled") {
          setPinnedWorks(pinnedResult.value ?? []);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, []);

  return (
    <main>
      <section className="px-5 pb-16 pt-12 md:px-10 md:pb-32 md:pt-10">
        <p className="mb-5 text-[11px] uppercase tracking-[0.2em] text-neutral-500 md:text-xs">
          Street Art Archive
        </p>

        <div className="flex flex-col md:flex-row md:justify-between md:gap-100 md:items-center">
          <img
            src="pgm.png"
            alt="PGM"
            className="w-auto md:mx-5 md:object-left md:w-xl"
          />

          <p className="font-mono text-xl leading-relaxed tracking-tighter text-neutral-700 md:text-2xl md:mr-25">
            The Program Graffiti Machine (PGM) is a group of graffiti artists
            from a neighborhood in Jakarta, Indonesia. Formed by street kids who
            share a common interest in software development, and street art.
          </p>
        </div>

        <Link
          to="/gallery"
          className="mt-8 flex w-full items-center justify-center bg-black px-8 py-4 text-xs uppercase tracking-widest text-[#f4f2ee] transition active:bg-[#ff3b00] md:mt-2 md:mr-20 md:w-lg md:ml-auto md:hover:bg-[#ff3b00]"
        >
          View Gallery
        </Link>
      </section>

      <section className="border-t border-neutral-300 px-5 py-12 md:px-10 md:py-16">
        {loading ? (
          <div>
            <p className="mb-4 text-[11px] uppercase tracking-[0.2em] text-neutral-500">
              Memuat karya...
            </p>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-10">
              {[0, 1, 2].map((item) => (
                <div key={item} className="animate-pulse">
                  <div className="aspect-4/3 w-full bg-neutral-200" />
                  <div className="mt-2 flex items-center justify-between gap-4">
                    <div className="h-5 w-1/2 bg-neutral-200" />
                    <div className="h-3 w-1/4 bg-neutral-200" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : pinnedWorks.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-10">
            {pinnedWorks.slice(0, 3).map((work) => {
              const cover =
                work.media?.find((item) => item.is_cover) ?? work.media?.[0];

              return (
                <Link
                  key={work.id}
                  to={`/work/${work.id}`}
                  className="group block"
                >
                  <div className="aspect-4/3 w-full overflow-hidden bg-neutral-200">
                    {cover && (
                      <img
                        src={cover.url}
                        alt={work.title}
                        className="h-full w-full object-cover transition md:group-hover:opacity-90"
                      />
                    )}
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <p className="truncate text-lg font-mono font-extrabold transition group-hover:text-[#ff3b00]">
                      {work.category?.name || work.title}
                    </p>
                    <p className="shrink-0 text-[11px] uppercase tracking-widest text-neutral-500">
                      {work.location ?? "Unknown"}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <h3 className="font-momo-trust-display uppercase">Belum ada Artwork yang di Pin</h3>
        )}
      </section>

      <section className="border-t border-neutral-300 px-5 py-8 md:px-10 md:py-10">
        <p className="mb-4 text-[11px] uppercase tracking-[0.2em] text-neutral-500 md:text-xs">
          Explore by Category
        </p>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/gallery"
            className="inline-flex min-h-[38px] items-center border border-black bg-black px-4 text-[11px] uppercase tracking-widest text-[#f4f2ee] transition hover:border-[#ff3b00] hover:bg-[#ff3b00]"
          >
            Semua
          </Link>

          {loading ? (
            <>
              {[0, 1, 2].map((item) => (
                <div
                  key={item}
                  className="h-[38px] w-24 animate-pulse border border-neutral-300 bg-neutral-200"
                />
              ))}
            </>
          ) : (
            categories.map((category) => (
              <Link
                key={category.id}
                to={`/gallery?category=${encodeURIComponent(category.id)}`}
                className="inline-flex min-h-[38px] items-center border border-neutral-400 px-4 text-[11px] uppercase tracking-widest text-neutral-700 transition hover:border-black hover:bg-black hover:text-[#f4f2ee]"
              >
                {category.name}
              </Link>
            ))
          )}
        </div>
      </section>
    </main>
  );
}
