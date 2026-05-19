import api from "../services/api";

export const listarUsuarios = () => api.get("/usuarios");
export const obtenerUsuario = (id) => api.get(`/usuarios/${id}`);
export const crearUsuario = (data) => api.post("/usuarios", data);
export const actualizarUsuario = (id, data) => api.put(`/usuarios/${id}`, data);
export const eliminarUsuario = (id) => api.delete(`/usuarios/${id}`);
