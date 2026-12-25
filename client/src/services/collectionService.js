import api from "./api";

export async function getCollections() {
  const response = await api.get("/collections");
  return response.data.data;
}

export async function getCollectionById(id) {
  const response = await api.get(`/collections/${id}`);
  return response.data.data;
}

export async function createCollection(payload) {
  const response = await api.post("/collections", payload);
  return response.data.data;
}

export async function addCollectionMedia(id, file, categoryId) {
  const form = new FormData();
  form.append("file", file);
  if (categoryId) form.append("category_id", categoryId);

  const response = await api.post(`/collections/${id}/media`, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}

export async function deleteCollection(id) {
  const response = await api.delete(`/collections/${id}`);
  return response.data;
}
