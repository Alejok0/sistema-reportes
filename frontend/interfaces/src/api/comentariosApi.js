import api from "../services/api";

export const listarComentariosIncidencia = (incidenciaId) => {
  return api.get(`/api/comentarios/incidencia/${incidenciaId}`);
};

export const crearComentario = (data) => {
  return api.post("/api/comentarios", data);
};

export const listarImagenesComentario = (comentarioId) => {
  return api.get(`/api/comentarios/${comentarioId}/evidencias`);
};

export const subirImagenComentario = (comentarioId, archivo) => {
  const formData = new FormData();
  formData.append("file", archivo);

  return api.post(`/api/comentarios/${comentarioId}/evidencias/upload`, formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  });
};

export const urlImagenComentario = (urlImagen) => {
  if (!urlImagen) return "";
  if (urlImagen.startsWith("http")) return urlImagen;
  return `http://localhost:8080${urlImagen}`;
};
