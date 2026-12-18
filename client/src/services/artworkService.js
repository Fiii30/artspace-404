import api from "./api";

export async function getAllArtwork() {
  const response = await api.get("/artwork");
  return response.data.data;
}

export async function getArtworkById(id) {
  const response = await api.get(`/artwork/${id}`);
  return response.data.data;
}
 