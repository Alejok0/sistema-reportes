import { gestionApiBase } from "./axiosConfig";

export const listarDepartamentos = () => gestionApiBase.get("/gestion/departamentos");
export const crearDepartamento = (data) => gestionApiBase.post("/gestion/departamentos", data);
export const obtenerDepartamento = (id) => gestionApiBase.get(`/gestion/departamentos/${id}`);
export const eliminarDepartamento = (id) => gestionApiBase.delete(`/gestion/departamentos/${id}`);

export const listarPersonal = () => gestionApiBase.get("/gestion/personal");
export const crearPersonal = (data) => gestionApiBase.post("/gestion/personal", data);
export const obtenerPersonal = (id) => gestionApiBase.get(`/gestion/personal/${id}`);
export const listarPersonalPorDepartamento = (id) => gestionApiBase.get(`/gestion/personal/departamento/${id}`);
export const eliminarPersonal = (id) => gestionApiBase.delete(`/gestion/personal/${id}`);
