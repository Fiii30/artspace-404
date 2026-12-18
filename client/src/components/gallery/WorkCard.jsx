import { Link } from "react-router-dom";

export default function WorkCard({ work }) {
  const cover = work.media?.find((item) => item.is_cover) ?? work.media?.[0];

  return (
    <Link to={`/work/${work.id}`} className="group block">
      <div className="overflow-hidden bg-neutral-200">
        {cover ? (
          <img
            src={cover.url}
            alt={work.title}
            loading="lazy"
            className="aspect-4/5 w-full object-cover transition duration-500 md:grayscale md:group-hover:scale-105 md:group-hover:grayscale-0"
          />
        ) : (
          <div className="aspect-4/5 w-full" />
        )}
      </div>

      <h3 className="mt-2 line-clamp-2 text-sm font-bold uppercase leading-tight tracking-tight md:mt-3 md:text-base">
        {work.title}
      </h3>

      <p className="mt-1 truncate text-[11px] uppercase tracking-widest text-neutral-500">
        {work.location ?? "Unknown"}
      </p>
    </Link>
  );
}
