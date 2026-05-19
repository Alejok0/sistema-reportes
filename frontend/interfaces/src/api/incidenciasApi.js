import api from "../services/api";

export const listarIncidencias = () => api.get("/incidencias");
export const crearIncidencia = (data) => api.post("/incidencias", data);
export const obtenerIncidencia = (id) => api.get(`/incidencias/${id}`);
export const actualizarIncidencia = (id, data) => api.put(`/incidencias/${id}`, data);
export const eliminarIncidencia = (id) => api.delete(`/incidencias/${id}`);

export const obtenerClima = () => api.get("/clima");

export const listarReportes = () => api.get("/reportes");
export const crearReporte = (data) => api.post("/reportes", data);
export const obtenerReporte = (id) => api.get(`/reportes/${id}`);
export const cambiarEstadoReporte = (id, data) => api.put(`/reportes/${id}/estado`, data);
export const cerrarReporte = (id, data) => api.put(`/reportes/${id}/cerrar`, data);
export const validarReporte = (id, data) => api.put(`/reportes/${id}/validar`, data);
export const motivosCierre = () => api.get("/reportes/motivos-cierre");
export const incidenciasCercanas = (id, radioMetros = 150) =>
  api.get(`/reportes/${id}/incidencias-cercanas?radioMetros=${radioMetros}`);
export const anexarIncidencia = (reporteId, incidenciaId) =>
  api.put(`/reportes/${reporteId}/anexar-incidencia/${incidenciaId}`);
