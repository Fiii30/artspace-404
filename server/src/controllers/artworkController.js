import { supabase } from "../config/supabaseClient.js";
import { uploadToStorage } from "../services/storageService.js";

export async function getAllArtwork(req, res) {
  try {
    const { data, error } = await supabase
      .from("artwork")
      .select("*, media(*)")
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

export async function getArtworkById(req, res) {
  try {
    const { data, error } = await supabase
      .from("artwork")
      .select("*, media(*)")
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
    const { title, description, location, taken_at, category } = req.body;
    const coverFile = req.files?.cover?.[0];

    if (!title) {
      return res.status(400).json({
        success: false,
        message: "Title wajib diisi.",
      });
    }

    const { data: artwork, error: artworkError } = await supabase
      .from("artwork")
      .insert({
        title: title.trim(),
        description: description?.trim() || null,
        location: location?.trim() || null,
        taken_at: taken_at || null,
      })
      .select("*")
      .single();

    if (artworkError) throw artworkError;

    // Jika ada cover, simpan sebagai media pertama.
    if (coverFile) {
      const url = await uploadToStorage(
        coverFile,
        `artwork/${artwork.id}/cover`,
      );

      const { error: mediaError } = await supabase.from("media").insert({
        artwork_id: artwork.id,
        url,
        media_type: "Picture",
        category: category || null,
        is_cover: true,
      });

      if (mediaError) throw mediaError;
    }

    return res.status(201).json({
      success: true,
      message: "Karya berhasil dibuat.",
      data: artwork,
    });
  } catch (error) {
    console.error("Create artwork error:", error);
    return res.status(500).json({
      success: false,
      message: "Gagal membuat karya.",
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
