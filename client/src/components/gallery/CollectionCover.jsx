export default function CollectionCover({ covers = [], name = "" }) {
  const count = covers.length;

  if (count === 0) {
    return <div className="aspect-[4/5] w-full bg-neutral-200" />;
  }

  const img = (url) => (
    <img
      src={url}
      alt={name}
      loading="lazy"
      className="h-full w-full object-cover"
    />
  );

  return (
    <div className="aspect-[4/5] w-full overflow-hidden bg-neutral-200">
      {count === 1 && img(covers[0])}

      {count === 2 && (
        <div className="grid h-full grid-rows-2 gap-0.5">
          {covers.map((url) => (
            <div key={url} className="min-h-0">
              {img(url)}
            </div>
          ))}
        </div>
      )}

      {count === 3 && (
        <div className="grid h-full grid-cols-2 grid-rows-2 gap-0.5">
          <div className="row-span-2 min-h-0">{img(covers[0])}</div>
          <div className="min-h-0">{img(covers[1])}</div>
          <div className="min-h-0">{img(covers[2])}</div>
        </div>
      )}

      {count >= 4 && (
        <div className="grid h-full grid-cols-2 grid-rows-2 gap-0.5">
          {covers.slice(0, 4).map((url) => (
            <div key={url} className="min-h-0">
              {img(url)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
