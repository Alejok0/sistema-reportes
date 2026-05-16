import "./App.css";
import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

const Home = lazy(() => import("./pages/Home"));
const Login = lazy(() => import("./pages/Login"));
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

function RutaPrivada({ children }) {
  const usuario = localStorage.getItem("usuario");
  return usuario ? children : <Navigate to="/login" replace />;
}

function rutaPrivada(Component) {
  return (
    <RutaPrivada>
      <Component />
    </RutaPrivada>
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
                <Route path="/registro" element={<Registro />} />

                <Route path="/" element={rutaPrivada(Home)} />
                <Route path="/crear-reporte" element={rutaPrivada(CrearReporteUsuario)} />
                <Route path="/mis-reportes" element={rutaPrivada(MisReportes)} />
                <Route path="/configuracion" element={rutaPrivada(Configuracion)} />
                <Route path="/notificaciones" element={rutaPrivada(Notificaciones)} />
                <Route path="/inicio-responsable" element={rutaPrivada(InicioResponsable)} />
                <Route path="/mis-incidencias" element={rutaPrivada(MisIncidencias)} />
                <Route path="/gestion-empleados-area" element={rutaPrivada(GestionEmpleadosArea)} />
                <Route path="/reportes-pdf" element={rutaPrivada(ReportesPdf)} />
                <Route path="/bitacora" element={rutaPrivada(Bitacora)} />
                <Route path="/moderacion-reportes" element={rutaPrivada(ModeracionReportes)} />
                <Route path="/usuarios" element={rutaPrivada(Usuarios)} />
                <Route path="/incidencias" element={rutaPrivada(Incidencias)} />
                <Route path="/reportes" element={rutaPrivada(Reportes)} />
                <Route path="/clima" element={rutaPrivada(Clima)} />
                <Route path="/departamentos" element={rutaPrivada(Departamentos)} />
                <Route path="/personal" element={rutaPrivada(Personal)} />
                <Route path="/ubicaciones" element={rutaPrivada(Ubicaciones)} />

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