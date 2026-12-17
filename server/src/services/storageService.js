import { supabase, STORAGE_BUCKET } from "../config/supabaseClient.js";

export async function uploadToStorage(file, folder = "media") {
  const extension = file.originalname.split(".").pop();
  const uniqueName = `${Date.now()}-${crypto.randomUUID()}.${extension}`;
  const filePath = `${folder}/${uniqueName}`;

  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(filePath, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
    });

  if (error) {
    throw error;
  }

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(filePath);

  return data.publicUrl;
}
