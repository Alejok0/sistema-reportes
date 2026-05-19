import { Link } from "react-router-dom";

function SinPermisos() {
  return (
    <div className="row justify-content-center">
      <div className="col-md-6">
        <div className="card card-body text-center shadow-sm mt-5">
          <h2 className="text-danger">Sin permisos</h2>

          <p className="text-muted">
            Tu usuario no tiene autorización para acceder a esta sección.
          </p>

          <div className="d-flex justify-content-center gap-2">
            <Link className="btn btn-primary" to="/">
              Ir al inicio
            </Link>

            <button
              className="btn btn-outline-danger"
              onClick={() => {
                localStorage.removeItem("usuario");
                localStorage.removeItem("token");
                window.location.href = "/login";
              }}
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SinPermisos;
