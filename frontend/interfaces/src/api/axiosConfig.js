import axios from "axios";

export const usuariosApi = axios.create({
  baseURL: "http://192.168.1.124:8081",
});

export const incidenciasApiBase = axios.create({
  baseURL: "http://192.168.1.124:8082",
});

export const gestionApiBase = axios.create({
  baseURL: "http://192.168.1.124:8083",
});

export const ubicacionesApiBase = axios.create({
  baseURL: "http://192.168.1.124:8084",
});
