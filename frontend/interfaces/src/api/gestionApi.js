import api from "../services/api";

export const listarDepartamentos = () => api.get("/gestion/departamentos");
export const crearDepartamento = (data) => api.post("/gestion/departamentos", data);
export const actualizarDepartamento = (id, data) => api.put(`/gestion/departamentos/${id}`, data);
export const eliminarDepartamento = (id) => api.delete(`/gestion/departamentos/${id}`);

export const listarPersonal = () => api.get("/gestion/personal");
export const crearPersonal = (data) => api.post("/gestion/personal", data);
export const actualizarPersonal = (id, data) => api.put(`/gestion/personal/${id}`, data);
export const eliminarPersonal = (id) => api.delete(`/gestion/personal/${id}`);
