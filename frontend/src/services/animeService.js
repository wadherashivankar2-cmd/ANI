import api from "./api";


export async function getAnimeDetails(id) {

  const response = await api.get(
    `/anime/${id}`
  );

  return response.data;
}