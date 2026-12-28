import { supabase } from "../config/supabaseClient.js";

const SELECT = `
  *,
  media(*, category:categories(id, name)),
  collection_artwork(
    position,
    artwork:artwork(*, category:categories(id, name), media(*))
  )
`;

// Rapikan hasil dan hitung kategori gabungan collection.
function format(row) {
  const artworks = (row.collection_artwork ?? [])
    .sort((a, b) => a.position - b.position)
    .map((item) => item.artwork)
    .filter(Boolean);

  const map = new Map();

  artworks.forEach((a) => {
    if (a.category) map.set(a.category.id, a.category);
  });

  (row.media ?? []).forEach((m) => {
    if (m.category) map.set(m.category.id, m.category);
  });

  // Cover tiap artwork, maksimal 4 untuk kolase.
  let covers = artworks
    .map((a) => (a.media?.find((m) => m.is_cover) ?? a.media?.[0])?.url)
    .filter(Boolean)
    .slice(0, 4);

  // Cadangan: kalau belum ada artwork, pakai media tambahan bertipe foto.
  if (covers.length === 0) {
    covers = (row.media ?? [])
      .filter((m) => m.media_type === "Picture")
      .map((m) => m.url)
      .slice(0, 4);
  }

  const { collection_artwork, ...rest } = row;

  return { ...rest, artworks, categories: [...map.values()], covers };
}

export async function getCollections(req, res) {
  const { data, error } = await supabase
    .from("collections")
    .select(SELECT)
    .order("created_at", { ascending: false });

  if (error) {
    return res.status(400).json({ success: false, message: error.message });
  }

  return res.json({ success: true, data: data.map(format) });
}

export async function getCollectionById(req, res) {
  const { data, error } = await supabase
    .from("collections")
    .select(SELECT)
    .eq("id", req.params.id)
    .single();

  if (error) {
    return res
      .status(404)
      .json({ success: false, message: "Collection tidak ditemukan." });
  }

  return res.json({ success: true, data: format(data) });
}

export async function createCollection(req, res) {
  const { name, description, artwork_ids = [] } = req.body;

  if (!name) {
    return res
      .status(400)
      .json({ success: false, message: "Nama wajib diisi." });
  }

  const { data, error } = await supabase
    .from("collections")
    .insert({ name, description: description || null })
    .select()
    .single();

  if (error) {
    return res.status(400).json({ success: false, message: error.message });
  }

  if (artwork_ids.length > 0) {
    const rows = artwork_ids.map((artwork_id, index) => ({
      collection_id: data.id,
      artwork_id,
      position: index,
    }));

    const { error: linkError } = await supabase
      .from("collection_artwork")
      .insert(rows);

    if (linkError) {
      return res
        .status(400)
        .json({ success: false, message: linkError.message });
    }
  }

  return res.status(201).json({ success: true, data });
}

export async function setCollectionArtworks(req, res) {
  const { id } = req.params;
  const { artwork_ids = [] } = req.body;

  await supabase.from("collection_artwork").delete().eq("collection_id", id);

  if (artwork_ids.length > 0) {
    const rows = artwork_ids.map((artwork_id, index) => ({
      collection_id: id,
      artwork_id,
      position: index,
    }));

    const { error } = await supabase.from("collection_artwork").insert(rows);

    if (error) {
      return res.status(400).json({ success: false, message: error.message });
    }
  }

  return res.json({ success: true });
}

export async function addCollectionMedia(req, res) {
  try {
    const { id } = req.params;
    const { category_id } = req.body;

    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "File wajib dikirim." });
    }

    const { count } = await supabase
      .from("media")
      .select("id", { count: "exact", head: true })
      .eq("collection_id", id);

    if (count >= 2) {
      return res.status(400).json({
        success: false,
        message: "Collection maksimal punya 2 media tambahan.",
      });
    }

    const isVideo = req.file.mimetype.startsWith("video/");
    const maxSize = isVideo ? 10 * 1024 * 1024 : 1 * 1024 * 1024;

    if (req.file.size > maxSize) {
      return res.status(400).json({
        success: false,
        message: isVideo
          ? "Ukuran video maksimal 10 MB."
          : "Ukuran setiap foto maksimal 1 MB.",
      });
    }
    const ext = req.file.originalname.split(".").pop();
    const path = `collections/${id}/${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("works")
      .upload(path, req.file.buffer, { contentType: req.file.mimetype });

    if (uploadError) {
      return res
        .status(500)
        .json({ success: false, message: uploadError.message });
    }

    const { data: publicUrl } = supabase.storage
      .from("works")
      .getPublicUrl(path);

    const { data, error } = await supabase
      .from("media")
      .insert({
        collection_id: id,
        url: publicUrl.publicUrl,
        media_type: isVideo ? "Video" : "Picture",
        category_id: category_id || null,
        is_cover: false,
      })
      .select()
      .single();

    if (error) {
      return res.status(400).json({ success: false, message: error.message });
    }

    return res.status(201).json({ success: true, data });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
}

export async function deleteCollection(req, res) {
  const { id } = req.params;

  // Hapus file Storage dulu, karena CASCADE hanya menghapus barisnya.
  const { data: files } = await supabase
    .from("media")
    .select("url")
    .eq("collection_id", id);

  const paths = (files ?? [])
    .map((f) => f.url.split("/works/")[1])
    .filter(Boolean);

  if (paths.length > 0) {
    await supabase.storage.from("works").remove(paths);
  }

  const { error } = await supabase.from("collections").delete().eq("id", id);

  if (error) {
    return res.status(400).json({ success: false, message: error.message });
  }

  return res.json({ success: true });
}
