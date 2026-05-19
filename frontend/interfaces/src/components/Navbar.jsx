import CampanaNotificaciones from "./CampanaNotificaciones";
import { Link, useNavigate } from "react-router-dom";
import logoPagina from "../assets/logo_pagina.svg";

function Navbar() {
  const navigate = useNavigate();
  const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");
  const rol = String(usuario.rol || "").toUpperCase();

  const salir = () => {
    localStorage.removeItem("usuario");
    localStorage.removeItem("token");
    navigate("/login");
  };

  const cerrarMenu = () => {
    const menu = document.getElementById("menuPrincipal");
    if (menu && menu.classList.contains("show")) {
      menu.classList.remove("show");
    }
  };

  const esCiudadano = rol === "ROLE_CIUDADANO";
  const esVerificador = rol === "ROLE_VERIFICADOR";
  const esResponsable = rol === "ROLE_RESPONSABLE";
  const esAdmin = rol === "ROLE_ADMINISTRADOR";

  const LinkMenu = ({ to, children }) => (
    <Link className="nav-link" to={to} onClick={cerrarMenu}>
      {children}
    </Link>
  );

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="container">
        <Link className="navbar-brand d-flex align-items-center gap-2" to="/" onClick={cerrarMenu}>
          <img
            src={logoPagina}
            alt="Denuncie usted"
            style={{ width: "34px", height: "34px", objectFit: "contain" }}
          />
          <span>Reporte ciudadano</span>
        </Link>

        {usuario?.email && (
          <>
            <button
              className="navbar-toggler"
              type="button"
              data-bs-toggle="collapse"
              data-bs-target="#menuPrincipal"
              aria-controls="menuPrincipal"
              aria-expanded="false"
              aria-label="Abrir menú"
            >
              <span className="navbar-toggler-icon"></span>
            </button>

            <div className="collapse navbar-collapse" id="menuPrincipal">
              <div className="navbar-nav ms-auto">

                {esCiudadano && (
                  <>
                    <LinkMenu to="/crear-reporte">Crear reporte</LinkMenu>
                    <LinkMenu to="/mis-reportes">Mis reportes</LinkMenu>
                    <LinkMenu to="/configuracion">Configuración</LinkMenu>
                  </>
                )}

                {esVerificador && (
                  <>
                    <LinkMenu to="/moderacion-reportes">Reportes</LinkMenu>
                    <LinkMenu to="/mis-reportes">Mis reportes</LinkMenu>
                    <LinkMenu to="/reportes-pdf">Reportes PDF</LinkMenu>
                    <LinkMenu to="/configuracion">Configuración</LinkMenu>
                  </>
                )}

                {esResponsable && (
                  <>
                    <LinkMenu to="/inicio-responsable">Inicio</LinkMenu>
                    <LinkMenu to="/incidencias">Incidencias</LinkMenu>
                    <LinkMenu to="/gestion-empleados-area">Gestión empleados</LinkMenu>
                    <LinkMenu to="/mis-incidencias">Mis incidencias</LinkMenu>
                    <LinkMenu to="/reportes-pdf">Reportes PDF</LinkMenu>
                    <LinkMenu to="/configuracion">Configuración</LinkMenu>
                  </>
                )}

                {esAdmin && (
                  <>
                    <LinkMenu to="/">Dashboard</LinkMenu>
                    <LinkMenu to="/usuarios">Usuarios</LinkMenu>
                    <LinkMenu to="/reportes">Reportes</LinkMenu>
                    <LinkMenu to="/incidencias">Incidencias</LinkMenu>
                    <LinkMenu to="/clima">Clima</LinkMenu>
                    <LinkMenu to="/departamentos">Departamentos</LinkMenu>
                    <LinkMenu to="/personal">Personal</LinkMenu>
                    <LinkMenu to="/ubicaciones">Ubicaciones</LinkMenu>
                    <LinkMenu to="/bitacora">Bitácora</LinkMenu>
                    <LinkMenu to="/reportes-pdf">PDF</LinkMenu>
                    <LinkMenu to="/configuracion">Configuración</LinkMenu>
                  </>
                )}
              </div>

              <div className="ms-lg-3 mt-2 mt-lg-0 d-flex align-items-center gap-2">
                <CampanaNotificaciones />

                <button
                  className="btn btn-outline-light btn-sm"
                  onClick={() => {
                    cerrarMenu();
                    salir();
                  }}
                >
                  Cerrar sesión
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
