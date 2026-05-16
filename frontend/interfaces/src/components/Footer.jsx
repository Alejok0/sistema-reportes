export default function Footer() {
  return (
    <footer className="bg-dark text-light py-4 mt-5 border-top">
      <div className="container">
        <div className="row">

          <div className="col-md-4 mb-3">
            <h5>Sistema de Reportes Ciudadanos</h5>

            <p className="small mb-1">
              Plataforma de gestión de incidencias y reportes.
            </p>

            <p className="small text-warning mb-0">
              API Status: Offline
            </p>
          </div>

          <div className="col-md-4 mb-3">
            <h6>Navegación</h6>

            <ul className="list-unstyled small">
              <li><a href="/" className="text-light text-decoration-none">Inicio</a></li>
              <li><a href="/reportes" className="text-light text-decoration-none">Reportes</a></li>
              <li><a href="/incidencias" className="text-light text-decoration-none">Incidencias</a></li>
              <li><a href="/usuarios" className="text-light text-decoration-none">Usuarios</a></li>
            </ul>
          </div>

          <div className="col-md-4 mb-3">
            <h6>Recursos</h6>

            <ul className="list-unstyled small">
              <li>
                <a href="/docs" className="text-info text-decoration-none">
                  Documentación
                </a>
              </li>

              <li>
                <a href="/manuales" className="text-info text-decoration-none">
                  Manuales
                </a>
              </li>
            </ul>
          </div>

        </div>

        <hr className="border-secondary" />

        <div className="d-flex justify-content-between small">
          <span>© 2026 Sistema de Reportes</span>
          <span>v1.0.0</span>
        </div>
      </div>
    </footer>
  );
}
