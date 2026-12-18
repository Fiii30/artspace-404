import api from "./api";

export async function createArtwork(payload) {
  const response = await api.post("/artwork", payload, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data.data;
}

export async function deleteArtwork(id) {
  const response = await api.delete(`/artwork/${id}`);
  return response.data;
}

export async function uploadArtworkMedia(id, files) {
  const form = new FormData();

  files.pictures.forEach((file) => {
    form.append("files", file);
    form.append("media_type", "Picture");
  });

  if (files.video) {
    form.append("files", files.video);
    form.append("media_type", "Video");
  }

  const response = await api.post(`/media/artwork/${id}`, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return response.data;
}
