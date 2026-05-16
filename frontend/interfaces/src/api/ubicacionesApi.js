import { ubicacionesApiBase } from "./axiosConfig";

export const listarUbicaciones = () => ubicacionesApiBase.get("/ubicaciones");
export const crearUbicacion = (data) => ubicacionesApiBase.post("/ubicaciones", data);
export const obtenerUbicacion = (id) => ubicacionesApiBase.get(`/ubicaciones/${id}`);
export const buscarUbicacionPorColonia = (colonia) => ubicacionesApiBase.get(`/ubicaciones/colonia/${colonia}`);
export const actualizarUbicacion = (id, data) => ubicacionesApiBase.put(`/ubicaciones/${id}`, data);
export const eliminarUbicacion = (id) => ubicacionesApiBase.delete(`/ubicaciones/${id}`);
