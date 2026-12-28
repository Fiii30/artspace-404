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
  const results = [];

  if (files.pictures.length > 0) {
    const pictureForm = new FormData();
    files.pictures.forEach((file) => {
      pictureForm.append("files", file);
    });
    pictureForm.append("media_type", "Picture");

    const response = await api.post(`/media/artwork/${id}`, pictureForm, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    results.push(response.data);
  }

  if (files.video) {
    const videoForm = new FormData();
    videoForm.append("files", files.video);
    videoForm.append("media_type", "Video");

    const response = await api.post(`/media/artwork/${id}`, videoForm, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    results.push(response.data);
  }

  return results;
}
