import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { ImagePlus, Plus, X } from "lucide-react";
import {
  createArtwork,
  uploadArtworkMedia,
} from "../../services/adminArtworkService";
import { getCategories } from "../../services/categoryService";

const MAX_IMAGE_SIZE = 1 * 1024 * 1024; // 1 MB
const MAX_VIDEO_SIZE = 10 * 1024 * 1024; // 10 MB

export default function ArtworkFormPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    location: "",
    taken_at: "",
    category_id: "",
  });

  const [cover, setCover] = useState(null);
  const [pictures, setPictures] = useState([]);
  const [video, setVideo] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const coverPreview = useMemo(
    () => (cover ? URL.createObjectURL(cover) : ""),
    [cover],
  );

  const picturePreviews = useMemo(
    () => pictures.map((file) => ({ file, url: URL.createObjectURL(file) })),
    [pictures],
  );

  useEffect(() => {
    return () => {
      if (coverPreview) URL.revokeObjectURL(coverPreview);
    };
  }, [coverPreview]);

  useEffect(() => {
    return () => {
      picturePreviews.forEach((item) => URL.revokeObjectURL(item.url));
    };
  }, [picturePreviews]);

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

  function updateField(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleCoverChange(event) {
    const file = event.target.files?.[0] ?? null;
    event.target.value = "";

    if (!file) return;

    if (file.size > MAX_IMAGE_SIZE) {
      setError(`Cover "${file.name}" melebihi batas 1 MB.`);
      return;
    }

    setError("");
    setCover(file);
  }

  function handlePicturesChange(event) {
    const incoming = Array.from(event.target.files ?? []);
    event.target.value = "";

    if (incoming.length === 0) return;

    const valid = incoming.filter((file) => file.size <= MAX_IMAGE_SIZE);
    const rejectedCount = incoming.length - valid.length;

    if (rejectedCount > 0) {
      setError(`${rejectedCount} foto dilewati karena melebihi batas 1 MB.`);
    } else {
      setError("");
    }

    if (valid.length > 0) {
      setPictures((prev) => [...prev, ...valid].slice(0, 5));
    }
  }

  function handleVideoChange(event) {
    const file = event.target.files?.[0] ?? null;

    if (!file) {
      setVideo(null);
      return;
    }

    if (file.size > MAX_VIDEO_SIZE) {
      setError(`Video "${file.name}" melebihi batas 10 MB.`);
      event.target.value = "";
      return;
    }

    setError("");
    setVideo(file);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!cover) {
      setError("Cover wajib dipilih.");
      return;
    }

    setLoading(true);

    try {
      const payload = new FormData();
      payload.append("title", form.title);
      payload.append("description", form.description);
      payload.append("location", form.location);
      payload.append("category_id", form.category_id);
      if (form.taken_at) {
        payload.append("taken_at", form.taken_at);
      }

      payload.append("cover", cover);

      const created = await createArtwork(payload);

      if (pictures.length > 0 || video) {
        await uploadArtworkMedia(created.id, {
          pictures,
          video,
          category_id: form.category_id,
        });
      }

      navigate("/admin");
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        "Gagal menyimpan karya. Cek kembali data dan koneksi.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="px-5 py-10 md:px-10 md:py-16">
      <p className="text-[11px] uppercase tracking-[0.2em] text-neutral-500">
        Admin
      </p>

      <h1 className="mt-2 text-3xl font-extrabold uppercase tracking-tight md:text-5xl">
        New Work
      </h1>

      <form onSubmit={handleSubmit} className="mt-8 grid max-w-2xl gap-5">
        <label className="grid gap-1.5">
          <span className="text-[11px] uppercase tracking-widest text-neutral-500">
            Judul
          </span>
          <input
            name="title"
            required
            value={form.title}
            onChange={updateField}
            className="min-h-[48px] border border-neutral-400 bg-transparent px-3 text-sm outline-none focus:border-black"
          />
        </label>

        <label className="grid gap-1.5">
          <span className="text-[11px] uppercase tracking-widest text-neutral-500">
            Lokasi
          </span>
          <input
            name="location"
            value={form.location}
            onChange={updateField}
            className="min-h-[48px] border border-neutral-400 bg-transparent px-3 text-sm outline-none focus:border-black"
          />
        </label>

        <label className="grid gap-1.5">
          <span className="text-[11px] uppercase tracking-widest text-neutral-500">
            Tahun
          </span>
          <input
            name="taken_at"
            type="date"
            value={form.taken_at}
            onChange={updateField}
            className="min-h-[48px] border border-neutral-400 bg-transparent px-3 text-sm outline-none focus:border-black"
          />
        </label>

        <label className="grid gap-1.5">
          <span className="text-[11px] uppercase tracking-widest text-neutral-500">
            Deskripsi
          </span>
          <textarea
            name="description"
            rows={4}
            value={form.description}
            onChange={updateField}
            className="min-h-[48px] border border-neutral-400 bg-transparent px-3 py-2 text-sm outline-none focus:border-black"
          />
        </label>

        <div className="grid gap-1.5">
          <span className="text-[11px] uppercase tracking-widest text-neutral-500">
            Cover (wajib, maks. 1 MB)
          </span>
          <div className="flex items-center gap-3">
            {coverPreview ? (
              <div className="relative h-24 w-24 shrink-0 overflow-hidden border border-neutral-400 bg-neutral-200">
                <img
                  src={coverPreview}
                  alt="Preview cover"
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setCover(null)}
                  aria-label="Hapus cover"
                  className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center bg-black/80 text-[#f4f2ee] transition hover:bg-[#ff3b00]"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ) : (
              <label className="flex h-24 w-24 shrink-0 cursor-pointer flex-col items-center justify-center gap-1 border border-dashed border-neutral-400 text-neutral-500 transition hover:border-black hover:text-black">
                <ImagePlus className="h-5 w-5" />
                <span className="text-[10px] uppercase tracking-widest">
                  Cover
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleCoverChange}
                  className="sr-only"
                />
              </label>
            )}
            <div className="min-w-0 text-xs text-neutral-500">
              {cover ? (
                <>
                  <p className="truncate text-neutral-800">{cover.name}</p>
                  <label className="mt-1 inline-block cursor-pointer text-[11px] uppercase tracking-widest underline underline-offset-4 hover:text-[#ff3b00]">
                    Ganti
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCoverChange}
                      className="sr-only"
                    />
                  </label>
                </>
              ) : (
                <p>Pilih gambar cover utama (maks. 1 MB).</p>
              )}
            </div>
          </div>
        </div>

        <div className="grid gap-1.5">
          <span className="text-[11px] uppercase tracking-widest text-neutral-500">
            Foto tambahan ({pictures.length}/5, maks. 1 MB/foto)
          </span>
          <div className="flex flex-wrap gap-2">
            {picturePreviews.map((item, index) => (
              <div
                key={`${item.file.name}-${item.file.lastModified}-${index}`}
                className="relative h-20 w-20 overflow-hidden border border-neutral-400 bg-neutral-200"
              >
                <img
                  src={item.url}
                  alt={`Preview ${index + 1}`}
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() =>
                    setPictures((prev) => prev.filter((_, i) => i !== index))
                  }
                  aria-label={`Hapus foto ${index + 1}`}
                  className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center bg-black/80 text-[#f4f2ee] transition hover:bg-[#ff3b00]"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}

            {pictures.length < 5 && (
              <label className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center gap-1 border border-dashed border-neutral-400 text-neutral-500 transition hover:border-black hover:text-black">
                <Plus className="h-4 w-4" />
                <span className="text-[10px] uppercase tracking-widest">
                  Foto
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePicturesChange}
                  className="sr-only"
                />
              </label>
            )}
          </div>
        </div>

        <label className="grid gap-1.5">
          <span className="text-[11px] uppercase tracking-widest text-neutral-500">
            Video (opsional, maks. 10 MB)
          </span>
          <input
            type="file"
            accept="video/*"
            onChange={handleVideoChange}
            className="text-sm"
          />
        </label>

        <label className="grid gap-1.5">
          <span className="text-[11px] uppercase tracking-widest text-neutral-500">
            Kategori
          </span>
          <select
            name="category_id"
            value={form.category_id}
            onChange={updateField}
            className="min-h-[48px] border border-neutral-400 bg-transparent px-3 text-sm outline-none focus:border-black"
          >
            <option value="">Tanpa kategori</option>
            {categories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>

        {error && <p className="text-sm text-red-700">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="min-h-[52px] bg-black text-xs uppercase tracking-widest text-[#f4f2ee] transition active:bg-[#ff3b00] disabled:opacity-50 md:hover:bg-[#ff3b00]"
        >
          {loading ? "Menyimpan..." : "Simpan Karya"}
        </button>
      </form>
    </main>
  );
}
