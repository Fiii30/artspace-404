import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllArtwork } from "../../services/artworkService";
import { getCategories } from "../../services/categoryService";
import {
  createCollection,
  addCollectionMedia,
} from "../../services/collectionService";

const inputClass =
  "min-h-[48px] border border-neutral-400 bg-transparent px-3 text-sm outline-none focus:border-black";
const labelClass = "text-[11px] uppercase tracking-widest text-neutral-500";

export default function CollectionFormPage() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [artworks, setArtworks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selected, setSelected] = useState([]);
  const [extras, setExtras] = useState([
    { file: null, categoryId: "" },
    { file: null, categoryId: "" },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getAllArtwork()
      .then(setArtworks)
      .catch(() => {});
    getCategories()
      .then(setCategories)
      .catch(() => {});
  }, []);

  function toggleArtwork(id) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function updateExtra(index, patch) {
    setExtras((prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const created = await createCollection({
        name,
        description,
        artwork_ids: selected,
      });

      for (const extra of extras) {
        if (extra.file) {
          await addCollectionMedia(created.id, extra.file, extra.categoryId);
        }
      }

      navigate("/admin/collections");
    } catch {
      setError("Gagal menyimpan collection.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="px-5 py-10 md:px-10 md:py-16">
      <p className={labelClass}>Admin</p>
      <h1 className="mt-2 text-3xl font-extrabold uppercase tracking-tight md:text-5xl">
        New Collection
      </h1>

      <form onSubmit={handleSubmit} className="mt-8 grid max-w-2xl gap-5">
        <label className="grid gap-1.5">
          <span className={labelClass}>Nama</span>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
          />
        </label>

        <label className="grid gap-1.5">
          <span className={labelClass}>Deskripsi</span>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="border border-neutral-400 bg-transparent px-3 py-2 text-sm outline-none focus:border-black"
          />
        </label>

        <fieldset className="grid gap-2">
          <legend className={labelClass}>
            Artwork ({selected.length} dipilih)
          </legend>

          <div className="grid max-h-80 gap-2 overflow-y-auto border border-neutral-300 p-2">
            {artworks.map((work) => {
              const cover =
                work.media?.find((m) => m.is_cover) ?? work.media?.[0];

              return (
                <label
                  key={work.id}
                  className="flex min-h-[56px] items-center gap-3 p-1"
                >
                  <input
                    type="checkbox"
                    checked={selected.includes(work.id)}
                    onChange={() => toggleArtwork(work.id)}
                    className="h-5 w-5"
                  />
                  <div className="h-12 w-12 shrink-0 bg-neutral-200">
                    {cover && (
                      <img
                        src={cover.url}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <span className="truncate text-sm font-bold uppercase">
                    {work.title}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {extras.map((extra, index) => (
          <div key={index} className="grid gap-2 border border-neutral-300 p-3">
            <span className={labelClass}>
              Media tambahan {index + 1} (opsional)
            </span>

            <input
              type="file"
              accept="image/*,video/*"
              onChange={(e) =>
                updateExtra(index, { file: e.target.files?.[0] ?? null })
              }
              className="text-sm"
            />

            <select
              value={extra.categoryId}
              onChange={(e) =>
                updateExtra(index, { categoryId: e.target.value })
              }
              className={inputClass}
            >
              <option value="">Tanpa kategori</option>
              {categories.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
        ))}

        {error && <p className="text-sm text-red-700">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="min-h-[52px] bg-black text-xs uppercase tracking-widest text-[#f4f2ee] transition active:bg-[#ff3b00] disabled:opacity-50 md:hover:bg-[#ff3b00]"
        >
          {loading ? "Menyimpan..." : "Simpan Collection"}
        </button>
      </form>
    </main>
  );
}
