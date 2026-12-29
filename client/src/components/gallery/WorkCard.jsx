import { Link } from "react-router-dom";

export default function WorkCard({ work }) {
  const cover = work.media?.find((item) => item.is_cover) ?? work.media?.[0];

  return (
    <Link to={`/work/${work.id}`} className="group block">
      <div className="overflow-hidden bg-neutral-200">
        {cover ? (
          <div className="w-full aspect-4/3 overflow-hidden">
              <img
                src={cover.url}
                alt="{work.title}"
                className="w-full h-full object-cover"
              />
            </div>
        ) : (
          <div className="aspect-4/3 w-full" />
        )}
      </div>

      <div className="flex justify-between items-center mt-1">
        <p className="text-lg font-mono font-extrabold">
          {work.category?.name || "Tanpa kategori"}
        </p>
        <p className="text-[11px] uppercase tracking-widest text-neutral-500">
          {work.location ?? "Unknown"}
        </p>
      </div>
    </Link>
  );
}
