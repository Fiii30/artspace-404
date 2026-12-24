import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  createArtwork,
  uploadArtworkMedia,
} from "../../services/adminArtworkService";

export default function ArtworkFormPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    location: "",
    taken_at: "",
  });

  const [cover, setCover] = useState(null);
  const [pictures, setPictures] = useState([]);
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function updateField(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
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

      if (form.taken_at) {
        payload.append("taken_at", form.taken_at);
      }

      payload.append("cover", cover);

      const created = await createArtwork(payload);

      if (pictures.length > 0 || video) {
        await uploadArtworkMedia(created.id, { pictures, video });
      } 

      navigate("/admin");
    } catch {
      setError("Gagal menyimpan karya. Cek kembali data dan koneksi.");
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
            className="min-h-48px border border-neutral-400 bg-transparent px-3 text-sm outline-none focus:border-black"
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
            className="min-h-48px border border-neutral-400 bg-transparent px-3 text-sm outline-none focus:border-black"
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
            className="min-h-48px border border-neutral-400 bg-transparent px-3 text-sm outline-none focus:border-black"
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
            className="min-h-48px border border-neutral-400 bg-transparent px-3 py-2 text-sm outline-none focus:border-black"
          />
        </label>

        <label className="grid gap-1.5">
          <span className="text-[11px] uppercase tracking-widest text-neutral-500">
            Cover (wajib)
          </span>
          <input
            type="file"
            accept="image/*"
            onChange={(event) => setCover(event.target.files?.[0] ?? null)}
            className="text-sm"
          />
        </label>

        <label className="grid gap-1.5">
          <span className="text-[11px] uppercase tracking-widest text-neutral-500">
            Foto tambahan (maks. 5)
          </span>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(event) =>
              setPictures(Array.from(event.target.files ?? []).slice(0, 5))
            }
            className="text-sm"
          />
        </label>

        <label className="grid gap-1.5">
          <span className="text-[11px] uppercase tracking-widest text-neutral-500">
            Video (opsional)
          </span>
          <input
            type="file"
            accept="video/*"
            onChange={(event) => setVideo(event.target.files?.[0] ?? null)}
            className="text-sm"
          />
        </label>

        {error && <p className="text-sm text-red-700">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="min-h-52px bg-black text-xs uppercase tracking-widest text-[#f4f2ee] transition active:bg-[#ff3b00] disabled:opacity-50 md:hover:bg-[#ff3b00]"
        >
          {loading ? "Menyimpan..." : "Simpan Karya"}
        </button>
      </form>
    </main>
  );
}
