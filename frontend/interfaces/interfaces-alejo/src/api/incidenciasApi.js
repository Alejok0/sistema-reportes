import { incidenciasApiBase } from "./axiosConfig";

export const listarIncidencias = () => incidenciasApiBase.get("/incidencias");
export const crearIncidencia = (data) => incidenciasApiBase.post("/incidencias", data);
export const obtenerIncidencia = (id) => incidenciasApiBase.get(`/incidencias/${id}`);
export const actualizarIncidencia = (id, data) => incidenciasApiBase.put(`/incidencias/${id}`, data);
export const eliminarIncidencia = (id) => incidenciasApiBase.delete(`/incidencias/${id}`);

export const obtenerClima = () => incidenciasApiBase.get("/clima");

export const listarReportes = () => incidenciasApiBase.get("/reportes");
export const crearReporte = (data) => incidenciasApiBase.post("/reportes", data);
export const obtenerReporte = (id) => incidenciasApiBase.get(`/reportes/${id}`);
export const cambiarEstadoReporte = (id, data) => incidenciasApiBase.put(`/reportes/${id}/estado`, data);
export const cerrarReporte = (id, data) => incidenciasApiBase.put(`/reportes/${id}/cerrar`, data);
