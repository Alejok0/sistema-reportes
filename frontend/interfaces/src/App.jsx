import "./App.css";
import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

const Home = lazy(() => import("./pages/Home"));
const Login = lazy(() => import("./pages/Login"));
const SinPermisos = lazy(() => import("./pages/SinPermisos"));
const Registro = lazy(() => import("./pages/Registro"));
const Usuarios = lazy(() => import("./pages/Usuarios"));
const Incidencias = lazy(() => import("./pages/Incidencias"));
const Reportes = lazy(() => import("./pages/Reportes"));
const Clima = lazy(() => import("./pages/Clima"));
const Departamentos = lazy(() => import("./pages/Departamentos"));
const Personal = lazy(() => import("./pages/Personal"));
const Ubicaciones = lazy(() => import("./pages/Ubicaciones"));
const CrearReporteUsuario = lazy(() => import("./pages/CrearReporteUsuario"));
const MisReportes = lazy(() => import("./pages/MisReportes"));
const Configuracion = lazy(() => import("./pages/Configuracion"));
const Notificaciones = lazy(() => import("./pages/Notificaciones"));
const InicioResponsable = lazy(() => import("./pages/InicioResponsable"));
const MisIncidencias = lazy(() => import("./pages/MisIncidencias"));
const GestionEmpleadosArea = lazy(() => import("./pages/GestionEmpleadosArea"));
const ReportesPdf = lazy(() => import("./pages/ReportesPdf"));
const Bitacora = lazy(() => import("./pages/Bitacora"));
const ModeracionReportes = lazy(() => import("./pages/ModeracionReportes"));

function obtenerUsuario() {
  return JSON.parse(localStorage.getItem("usuario") || "null");
}

function obtenerRol() {
  const usuario = obtenerUsuario();
  return String(usuario?.rol || "").toUpperCase();
}

function InicioPorRol() {
  const rol = obtenerRol();

  if (rol === "ROLE_CIUDADANO") return <Navigate to="/crear-reporte" replace />;
  if (rol === "ROLE_VERIFICADOR") return <Navigate to="/moderacion-reportes" replace />;
  if (rol === "ROLE_RESPONSABLE") return <Navigate to="/inicio-responsable" replace />;
  if (rol === "ROLE_ADMINISTRADOR") return <Home />;

  return <Navigate to="/login" replace />;
}

function RutaPrivada({ children }) {
  const usuario = obtenerUsuario();
  return usuario ? children : <Navigate to="/login" replace />;
}

function RutaPorRol({ roles, children }) {
  const usuario = obtenerUsuario();
  const rol = obtenerRol();

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  if (!roles.includes(rol)) {
    return <Navigate to="/sin-permisos" replace />;
  }

  return children;
}

function rutaPrivada(Component) {
  return (
    <RutaPrivada>
      <Component />
    </RutaPrivada>
  );
}

function rutaPorRol(Component, roles) {
  return (
    <RutaPorRol roles={roles}>
      <Component />
    </RutaPorRol>
  );
}

function Cargando() {
  return (
    <div className="text-center py-5">
      <div className="spinner-border" role="status" />
      <p className="mt-3 mb-0">Cargando...</p>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="d-flex flex-column min-vh-100">
        <Navbar />

        <main className="flex-grow-1">
          <div className="container mt-4">
            <Suspense fallback={<Cargando />}>
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/sin-permisos" element={<SinPermisos />} />
                <Route path="/registro" element={<Registro />} />

                <Route path="/" element={rutaPrivada(InicioPorRol)} />

                <Route
                  path="/crear-reporte"
                  element={rutaPorRol(CrearReporteUsuario, ["ROLE_CIUDADANO"])}
                />

                <Route
                  path="/mis-reportes"
                  element={rutaPorRol(MisReportes, [
                    "ROLE_CIUDADANO",
                    "ROLE_VERIFICADOR",
                    "ROLE_RESPONSABLE",
                    "ROLE_ADMINISTRADOR"
                  ])}
                />

                <Route
                  path="/configuracion"
                  element={rutaPrivada(Configuracion)}
                />

                <Route
                  path="/notificaciones"
                  element={rutaPorRol(Notificaciones, [
                    "ROLE_CIUDADANO",
                    "ROLE_VERIFICADOR",
                    "ROLE_RESPONSABLE",
                    "ROLE_ADMINISTRADOR"
                  ])}
                />

                <Route
                  path="/inicio-responsable"
                  element={rutaPorRol(InicioResponsable, [
                    "ROLE_RESPONSABLE",
                    "ROLE_ADMINISTRADOR"
                  ])}
                />

                <Route
                  path="/mis-incidencias"
                  element={rutaPorRol(MisIncidencias, [
                    "ROLE_RESPONSABLE",
                    "ROLE_ADMINISTRADOR"
                  ])}
                />

                <Route
                  path="/gestion-empleados-area"
                  element={rutaPorRol(GestionEmpleadosArea, [
                    "ROLE_RESPONSABLE",
                    "ROLE_ADMINISTRADOR"
                  ])}
                />

                <Route
                  path="/reportes-pdf"
                  element={rutaPorRol(ReportesPdf, [
                    "ROLE_VERIFICADOR",
                    "ROLE_RESPONSABLE",
                    "ROLE_ADMINISTRADOR"
                  ])}
                />

                <Route
                  path="/bitacora"
                  element={rutaPorRol(Bitacora, ["ROLE_ADMINISTRADOR"])}
                />

                <Route
                  path="/moderacion-reportes"
                  element={rutaPorRol(ModeracionReportes, [
                    "ROLE_VERIFICADOR",
                    "ROLE_ADMINISTRADOR"
                  ])}
                />

                <Route
                  path="/usuarios"
                  element={rutaPorRol(Usuarios, ["ROLE_ADMINISTRADOR"])}
                />

                <Route
                  path="/incidencias"
                  element={rutaPorRol(Incidencias, [
                    "ROLE_RESPONSABLE",
                    "ROLE_ADMINISTRADOR"
                  ])}
                />

                <Route
                  path="/reportes"
                  element={rutaPorRol(Reportes, [
                    "ROLE_VERIFICADOR",
                    "ROLE_ADMINISTRADOR"
                  ])}
                />

                <Route
                  path="/clima"
                  element={rutaPorRol(Clima, [
                    "ROLE_RESPONSABLE",
                    "ROLE_ADMINISTRADOR"
                  ])}
                />

                <Route
                  path="/departamentos"
                  element={rutaPorRol(Departamentos, ["ROLE_ADMINISTRADOR"])}
                />

                <Route
                  path="/personal"
                  element={rutaPorRol(Personal, [
                    "ROLE_RESPONSABLE",
                    "ROLE_ADMINISTRADOR"
                  ])}
                />

                <Route
                  path="/ubicaciones"
                  element={rutaPorRol(Ubicaciones, ["ROLE_ADMINISTRADOR"])}
                />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </div>
        </main>

        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
