import api from "../services/api";

export const subirEvidenciaIncidencia = (incidenciaId, archivo) => {
  const formData = new FormData();
  formData.append("file", archivo);

  return api.post(`/api/evidencias/upload/${incidenciaId}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  });
};

export const listarEvidenciasIncidencia = (incidenciaId) => {
  return api.get(`/api/evidencias/incidencia/${incidenciaId}`);
};

export const urlEvidencia = (urlImagen) => {
  if (!urlImagen) return "";
  if (urlImagen.startsWith("http")) return urlImagen;
  return `http://localhost:8080${urlImagen}`;
};
