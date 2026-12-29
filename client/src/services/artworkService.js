import api from "./api";

export async function getAllArtwork() {
  const response = await api.get("/artwork");
  return response.data.data;
}

export async function getPinnedArtwork() {
  const response = await api.get("/artwork/pinned");
  return response.data.data;
}

export async function getArtworkById(id) {
  const response = await api.get(`/artwork/${id}`);
  return response.data.data;
}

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

export async function uploadArtworkMedia(id, form) {
  const response = await api.post(`/media/artwork/${id}`, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}
