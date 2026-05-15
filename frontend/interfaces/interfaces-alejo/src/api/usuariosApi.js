import { usuariosApi } from "./axiosConfig";

export const listarUsuarios = () => usuariosApi.get("/usuarios");
export const crearUsuario = (data) => usuariosApi.post("/usuarios", data);
export const obtenerUsuario = (id) => usuariosApi.get(`/usuarios/${id}`);
export const actualizarUsuario = (id, data) => usuariosApi.put(`/usuarios/${id}`, data);
export const eliminarUsuario = (id) => usuariosApi.delete(`/usuarios/${id}`);
