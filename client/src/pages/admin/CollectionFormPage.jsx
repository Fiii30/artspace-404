import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Film, ImagePlus, Plus, Search, X } from "lucide-react";
import { getAllArtwork } from "../../services/artworkService";
import { getCategories } from "../../services/categoryService";
import {
  createCollection,
  addCollectionMedia,
} from "../../services/collectionService";

const MAX_IMAGE_SIZE = 1 * 1024 * 1024; // 1 MB
const MAX_VIDEO_SIZE = 10 * 1024 * 1024; // 10 MB

const inputClass =
  "min-h-[48px] border border-neutral-400 bg-transparent px-3 text-sm outline-none focus:border-black";
const labelClass = "text-[11px] uppercase tracking-widest text-neutral-500";

function ExtraMediaRow({
  extra,
  index,
  categories,
  onChange,
  onRemove,
  onError,
}) {
  const isImage = extra.file?.type.startsWith("image/");
  const isVideo = extra.file?.type.startsWith("video/");

  function handleFileChange(e) {
    const file = e.target.files?.[0] ?? null;
    e.target.value = "";

    if (!file) return;

    const fileIsVideo = file.type.startsWith("video/");
    const maxSize = fileIsVideo ? MAX_VIDEO_SIZE : MAX_IMAGE_SIZE;

    if (file.size > maxSize) {
      onError(
        fileIsVideo
          ? `Video "${file.name}" melebihi batas 10 MB.`
          : `Foto "${file.name}" melebihi batas 1 MB.`,
      );
      return;
    }

    onError("");
    onChange({ file });
  }

  const previewUrl = useMemo(
    () => (isImage ? URL.createObjectURL(extra.file) : ""),
    [extra.file, isImage],
  );

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  return (
    <div className="grid gap-3 border border-neutral-300 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className={labelClass}>Media tambahan {index + 1}</span>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Hapus media tambahan ${index + 1}`}
          className="inline-flex items-center gap-1 text-[10px] uppercase tracking-widest text-neutral-500 transition hover:text-red-700"
        >
          <X className="h-3.5 w-3.5" />
          Hapus
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-[auto_1fr] sm:items-center">
        <label className="relative flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center overflow-hidden border border-dashed border-neutral-400 text-neutral-500 transition hover:border-black hover:text-black">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt={`Preview media ${index + 1}`}
              className="h-full w-full object-cover"
            />
          ) : isVideo ? (
            <Film className="h-5 w-5 text-black" />
          ) : (
            <ImagePlus className="h-5 w-5" />
          )}
          <input
            type="file"
            accept="image/*,video/*"
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>

        <div className="grid min-w-0 gap-2">
          <div className="flex items-center justify-between gap-2 text-xs text-neutral-500">
            <span className="truncate">
              {extra.file
                ? extra.file.name
                : "Pilih foto (maks. 1 MB) atau video (maks. 10 MB)"}
            </span>
            <label className="shrink-0 cursor-pointer text-[10px] uppercase tracking-widest text-black underline underline-offset-4 hover:text-[#ff3b00]">
              {extra.file ? "Ganti" : "Upload"}
              <input
                type="file"
                accept="image/*,video/*"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          </div>

          <select
            value={extra.categoryId}
            onChange={(e) => onChange({ categoryId: e.target.value })}
            className="min-h-[40px] border border-neutral-400 bg-transparent px-3 text-sm outline-none focus:border-black"
          >
            <option value="">Tanpa kategori</option>
            {categories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}

export default function CollectionFormPage() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [artworks, setArtworks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selected, setSelected] = useState([]);
  const [search, setSearch] = useState("");
  const [extras, setExtras] = useState([]);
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

  function addExtra() {
    setExtras((prev) =>
      prev.length >= 2
        ? prev
        : [...prev, { id: crypto.randomUUID(), file: null, categoryId: "" }],
    );
  }

  function removeExtra(index) {
    setExtras((prev) => prev.filter((_, i) => i !== index));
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

  const filteredArtworks = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return artworks;

    return artworks.filter(
      (work) =>
        work.title?.toLowerCase().includes(query) ||
        work.location?.toLowerCase().includes(query),
    );
  }, [artworks, search]);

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

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari artwork..."
              className="min-h-[42px] w-full border border-neutral-400 bg-transparent pl-9 pr-9 text-sm outline-none focus:border-black"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-500 transition hover:text-black"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="grid max-h-80 gap-2 overflow-y-auto border border-neutral-300 p-2">
            {filteredArtworks.length === 0 ? (
              <p className="py-4 text-center text-xs text-neutral-500">
                {search.trim()
                  ? "Artwork tidak ditemukan."
                  : "Belum ada artwork."}
              </p>
            ) : (
              filteredArtworks.map((work) => {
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
              })
            )}
          </div>
        </fieldset>

        <div className="grid gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className={labelClass}>
              Media tambahan ({extras.length}/2, maks. 1 MB/foto · 10 MB/video)
            </span>
          </div>

          {extras.map((extra, index) => (
            <ExtraMediaRow
              key={extra.id}
              extra={extra}
              index={index}
              categories={categories}
              onChange={(patch) => updateExtra(index, patch)}
              onRemove={() => removeExtra(index)}
              onError={setError}
            />
          ))}

          {extras.length < 2 && (
            <button
              type="button"
              onClick={addExtra}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 border border-dashed border-neutral-400 text-[11px] uppercase tracking-widest text-neutral-600 transition hover:border-black hover:text-black"
            >
              <Plus className="h-4 w-4" />
              Tambahkan media
            </button>
          )}
        </div>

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
