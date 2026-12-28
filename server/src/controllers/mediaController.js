import { supabase } from "../config/supabaseClient.js";
import { uploadToStorage } from "../services/storageService.js";

export async function addMedia(req, res) {
  try {
    const { id } = req.params;
    const { media_type, category_id } = req.body;
    const files = req.files || [];

    if (!files.length) {
      return res.status(400).json({
        success: false,
        message: "Pilih minimal satu file.",
      });
    }

    if (!["Picture", "Video"].includes(media_type)) {
      return res.status(400).json({
        success: false,
        message: "media_type harus Picture atau Video.",
      });
    }

    const maxSize =
      media_type === "Video" ? 10 * 1024 * 1024 : 1 * 1024 * 1024;
    const oversized = files.find((file) => file.size > maxSize);

    if (oversized) {
      return res.status(400).json({
        success: false,
        message:
          media_type === "Video"
            ? "Ukuran video maksimal 10 MB."
            : "Ukuran setiap foto maksimal 1 MB.",
      });
    }

    // Batas: 10 gambar, 1 video per karya.
    const { data: existingMedia, error: countError } = await supabase
      .from("media")
      .select("id, media_type")
      .eq("artwork_id", id);

    if (countError) throw countError;

    const pictureCount = existingMedia.filter(
      (item) => item.media_type === "Picture",
    ).length;

    const videoCount = existingMedia.filter(
      (item) => item.media_type === "Video",
    ).length;

    if (media_type === "Picture" && pictureCount + files.length > 10) {
      return res.status(400).json({
        success: false,
        message: "Maksimal 10 gambar per karya.",
      });
    }

    if (media_type === "Video" && videoCount + files.length > 1) {
      return res.status(400).json({
        success: false,
        message: "Maksimal 1 video per karya.",
      });
    }

    const insertedMedia = [];

    for (const file of files) {
      const folder = `artwork/${id}/${media_type.toLowerCase()}`;
      const url = await uploadToStorage(file, folder);

      const { data, error } = await supabase
        .from("media")
        .insert({
          artwork_id: id,
          url,
          media_type,
          category_id: category_id || null,
        })
        .select("*")
        .single();

      if (error) throw error;

      insertedMedia.push(data);
    }

    return res.status(201).json({
      success: true,
      message: "Media berhasil diunggah.",
      data: insertedMedia,
    });
  } catch (error) {
    console.error("Add media error:", error);
    return res.status(500).json({
      success: false,
      message: "Gagal mengunggah media.",
    });
  }
}

export async function deleteMedia(req, res) {
  try {
    const { error } = await supabase
      .from("media")
      .delete()
      .eq("id", req.params.id);

    if (error) throw error;

    return res.status(200).json({
      success: true,
      message: "Media berhasil dihapus.",
    });
  } catch (error) {
    console.error("Delete media error:", error);
    return res.status(500).json({
      success: false,
      message: "Gagal menghapus media.",
    });
  }
}
