import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Registro from "./pages/Registro";
import Usuarios from "./pages/Usuarios";
import Incidencias from "./pages/Incidencias";
import Reportes from "./pages/Reportes";
import Clima from "./pages/Clima";
import Departamentos from "./pages/Departamentos";
import Personal from "./pages/Personal";
import Ubicaciones from "./pages/Ubicaciones";
import CrearReporteUsuario from "./pages/CrearReporteUsuario";
import MisReportes from "./pages/MisReportes";
import Configuracion from "./pages/Configuracion";
import Notificaciones from "./pages/Notificaciones";
import InicioResponsable from "./pages/InicioResponsable";
import MisIncidencias from "./pages/MisIncidencias";
import GestionEmpleadosArea from "./pages/GestionEmpleadosArea";
import ReportesPdf from "./pages/ReportesPdf";
import Bitacora from "./pages/Bitacora";
import ModeracionReportes from "./pages/ModeracionReportes";

function RutaPrivada({ children }) {
  const usuario = localStorage.getItem("usuario");

  if (!usuario) {
    return <Navigate to="/login" />;
  }

  return children;
}

function App() {
  return (
    <BrowserRouter>
      <div className="d-flex flex-column min-vh-100">
        <Navbar />

        <main className="flex-grow-1">
          <div className="container mt-4">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/registro" element={<Registro />} />

              <Route
                path="/"
                element={
                  <RutaPrivada>
                    <Home />
                  </RutaPrivada>
                }
              />

              <Route
                path="/crear-reporte"
                element={
                  <RutaPrivada>
                    <CrearReporteUsuario />
                  </RutaPrivada>
                }
              />

              <Route
                path="/mis-reportes"
                element={
                  <RutaPrivada>
                    <MisReportes />
                  </RutaPrivada>
                }
              />

              <Route
                path="/configuracion"
                element={
                  <RutaPrivada>
                    <Configuracion />
                  </RutaPrivada>
                }
              />

              <Route
                path="/notificaciones"
                element={
                  <RutaPrivada>
                    <Notificaciones />
                  </RutaPrivada>
                }
              />

              <Route
                path="/inicio-responsable"
                element={
                  <RutaPrivada>
                    <InicioResponsable />
                  </RutaPrivada>
                }
              />

              <Route
                path="/mis-incidencias"
                element={
                  <RutaPrivada>
                    <MisIncidencias />
                  </RutaPrivada>
                }
              />

              <Route
                path="/gestion-empleados-area"
                element={
                  <RutaPrivada>
                    <GestionEmpleadosArea />
                  </RutaPrivada>
                }
              />

              <Route
                path="/reportes-pdf"
                element={
                  <RutaPrivada>
                    <ReportesPdf />
                  </RutaPrivada>
                }
              />

              <Route
                path="/bitacora"
                element={
                  <RutaPrivada>
                    <Bitacora />
                  </RutaPrivada>
                }
              />

              <Route
                path="/moderacion-reportes"
                element={
                  <RutaPrivada>
                    <ModeracionReportes />
                  </RutaPrivada>
                }
              />

              <Route
                path="/usuarios"
                element={
                  <RutaPrivada>
                    <Usuarios />
                  </RutaPrivada>
                }
              />

              <Route
                path="/incidencias"
                element={
                  <RutaPrivada>
                    <Incidencias />
                  </RutaPrivada>
                }
              />

              <Route
                path="/reportes"
                element={
                  <RutaPrivada>
                    <Reportes />
                  </RutaPrivada>
                }
              />

              <Route
                path="/clima"
                element={
                  <RutaPrivada>
                    <Clima />
                  </RutaPrivada>
                }
              />

              <Route
                path="/departamentos"
                element={
                  <RutaPrivada>
                    <Departamentos />
                  </RutaPrivada>
                }
              />

              <Route
                path="/personal"
                element={
                  <RutaPrivada>
                    <Personal />
                  </RutaPrivada>
                }
              />

              <Route
                path="/ubicaciones"
                element={
                  <RutaPrivada>
                    <Ubicaciones />
                  </RutaPrivada>
                }
              />
            </Routes>
          </div>
        </main>

        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;