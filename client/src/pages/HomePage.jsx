import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCategories } from "../services/categoryService";

export default function HomePage() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    let active = true;

    getCategories()
      .then((data) => {
        if (active) setCategories(data);
      })
      .catch(() => {});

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

          <p className="font-outfit text-xl leading-relaxed tracking-tight text-neutral-700 md:text-2xl md:mr-25">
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

          {categories.map((category) => (
            <Link
              key={category.id}
              to={`/gallery?category=${encodeURIComponent(category.id)}`}
              className="inline-flex min-h-[38px] items-center border border-neutral-400 px-4 text-[11px] uppercase tracking-widest text-neutral-700 transition hover:border-black hover:bg-black hover:text-[#f4f2ee]"
            >
              {category.name}
            </Link>
          ))}
        </div>
      </section>

      <section className="border-t border-neutral-300 px-5 py-12 md:px-10 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-10">
          <div>
            <div className="w-full aspect-4/3 overflow-hidden">
              <img
                src="assets/tangsel-02.jpg"
                alt="Tagging"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex justify-between items-center mt-1">
              <p className="text-lg font-momo-trust-display">Tagging</p>
              <p className="text-[11px] uppercase tracking-widest text-neutral-500">
                Jakarta Barat
              </p>
            </div>
          </div>

          <div>
            <div className="w-full aspect-4/3 overflow-hidden">
              <img
                src="assets/tangsel-04.jpg"
                alt="Throw Up"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex justify-between items-center mt-1">
              <p className="text-lg font-momo-trust-display">Throw Up</p>
              <p className="text-[11px] uppercase tracking-widest text-neutral-500">
                Jakarta Barat
              </p>
            </div>
          </div>

          <div>
            <div className="w-full aspect-4/3 overflow-hidden">
              <img
                src="assets/tangsel-02.jpg"
                alt="Piece"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex justify-between items-center mt-1">
              <p className="text-lg font-momo-trust-display">Piece</p>
              <p className="text-[11px] uppercase tracking-widest text-neutral-500">
                Jakarta Barat
              </p>
            </div>
          </div>
        </div>
      </section>

      <section></section>
    </main>
  );
}
