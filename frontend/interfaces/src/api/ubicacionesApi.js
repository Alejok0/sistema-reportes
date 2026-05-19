import api from "../services/api";

export const listarUbicaciones = () => api.get("/ubicaciones");
export const obtenerUbicacion = (id) => api.get(`/ubicaciones/${id}`);
export const crearUbicacion = (data) => api.post("/ubicaciones", data);
export const actualizarUbicacion = (id, data) => api.put(`/ubicaciones/${id}`, data);
export const eliminarUbicacion = (id) => api.delete(`/ubicaciones/${id}`);
