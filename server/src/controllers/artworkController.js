import { supabase } from "../config/supabaseClient.js";

export async function getAllArtwork(req, res) {
  try {
    const { data, error } = await supabase
      .from("artwork")
      .select("*, category:categories(id, name), media(*)")
      .order("created_at", { ascending: false });

    if (error) throw error;

    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("Get artwork error:", error);
    return res.status(500).json({
      success: false,
      message: "Gagal mengambil karya.",
    });
  }
}

export async function getPinnedArtwork(req, res) {
  try {
    const { data, error } = await supabase
      .from("artwork")
      .select("*, category:categories(id, name), media(*)")
      .eq("is_pinned", true)
      .order("created_at", { ascending: false })
      .limit(3);

    if (error) throw error;

    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("Get pinned artwork error:", error);
    return res.status(500).json({
      success: false,
      message: "Gagal mengambil karya unggulan.",
    });
  }
}

export async function getArtworkById(req, res) {
  try {
    const { data, error } = await supabase
      .from("artwork")
      .select("*, category:categories(id, name), media(*)")
      .eq("id", req.params.id)
      .single();

    if (error || !data) {
      return res.status(404).json({
        success: false,
        message: "Karya tidak ditemukan.",
      });
    }

    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("Get artwork detail error:", error);
    return res.status(500).json({
      success: false,
      message: "Gagal mengambil detail karya.",
    });
  }
}

export async function createArtwork(req, res) {
  try {
    const { title, description, location, taken_at, category_id } = req.body;

    if (!title) {
      return res.status(400).json({
        success: false,
        message: "Judul wajib diisi.",
      });
    }

    if (req.file && req.file.size > 1 * 1024 * 1024) {
      return res.status(400).json({
        success: false,
        message: "Ukuran cover maksimal 1 MB.",
      });
    }

    // 1. Simpan karya dulu.
    const { data: artwork, error: artworkError } = await supabase
      .from("artwork")
      .insert({
        title,
        description: description || null,
        location: location || null,
        taken_at: taken_at || null,
        category_id: category_id || null,
      })
      .select()
      .single();

    if (artworkError) {
      return res.status(400).json({
        success: false,
        message: artworkError.message,
      });
    }

    // 2. Kalau tidak ada cover, selesai sampai di sini.
    if (!req.file) {
      return res.status(201).json({ success: true, data: artwork });
    }

    // 3. Upload cover ke Storage.
    const ext = req.file.originalname.split(".").pop();
    const path = `${artwork.id}/cover.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("works")
      .upload(path, req.file.buffer, {
        contentType: req.file.mimetype,
        upsert: true,
      });

    if (uploadError) {
      // Karya sudah tersimpan, tapi beri tahu upload gagal.
      return res.status(500).json({
        success: false,
        message: `Karya tersimpan, tetapi cover gagal diunggah: ${uploadError.message}`,
        data: artwork,
      });
    }

    // 4. Ambil public URL.
    const { data: publicUrl } = supabase.storage
      .from("works")
      .getPublicUrl(path);

    // 5. Catat ke tabel media sebagai cover.
    const { data: media, error: mediaError } = await supabase
      .from("media")
      .insert({
        artwork_id: artwork.id,
        url: publicUrl.publicUrl,
        media_type: "Picture",
        category_id: category_id || null,
        is_cover: true,
      })
      .select()
      .single();

    if (mediaError) {
      return res.status(500).json({
        success: false,
        message: `Cover terunggah, tetapi gagal dicatat: ${mediaError.message}`,
        data: artwork,
      });
    }

    return res.status(201).json({
      success: true,
      data: { ...artwork, media: [media] },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}

export async function togglePinArtwork(req, res) {
  try {
    const { id } = req.params;

    const { data: existing, error: fetchError } = await supabase
      .from("artwork")
      .select("id, is_pinned")
      .eq("id", id)
      .maybeSingle();

    if (fetchError) {
      throw fetchError;
    }

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Karya tidak ditemukan.",
      });
    }

    const nextPinned = !existing.is_pinned;

    if (nextPinned) {
      const { count, error: countError } = await supabase
        .from("artwork")
        .select("id", { count: "exact", head: true })
        .eq("is_pinned", true);

      if (countError) throw countError;

      if (count >= 3) {
        return res.status(400).json({
          success: false,
          message: "Maksimal 3 karya yang bisa di-pin ke homepage.",
        });
      }
    }

    const { data, error } = await supabase
      .from("artwork")
      .update({ is_pinned: nextPinned })
      .eq("id", id)
      .select("*, category:categories(id, name), media(*)")
      .single();

    if (error) throw error;

    return res.status(200).json({
      success: true,
      message: nextPinned
        ? "Karya berhasil di-pin ke homepage."
        : "Pin karya dilepas.",
      data,
    });
  } catch (error) {
    console.error("Toggle pin artwork error:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Gagal mengubah status pin.",
    });
  }
}

export async function deleteArtwork(req, res) {
  try {
    const { error } = await supabase
      .from("artwork")
      .delete()
      .eq("id", req.params.id);

    if (error) throw error;

    return res.status(200).json({
      success: true,
      message: "Karya berhasil dihapus.",
    });
  } catch (error) {
    console.error("Delete artwork error:", error);
    return res.status(500).json({
      success: false,
      message: "Gagal menghapus karya.",
    });
  }
}
