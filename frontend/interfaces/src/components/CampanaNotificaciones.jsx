import { useEffect, useState } from "react";
import api from "../services/api";

function CampanaNotificaciones() {
  const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");
  const usuarioId = usuario.usuarioId || usuario.id;

  const [abierto, setAbierto] = useState(false);
  const [notificaciones, setNotificaciones] = useState([]);
  const [cargando, setCargando] = useState(false);

  const cargar = async () => {
    if (!usuarioId) return;

    try {
      setCargando(true);
      const res = await api.get(`/notificaciones/usuario/${usuarioId}`);
      setNotificaciones(Array.isArray(res.data) ? res.data : []);
    } catch {
      setNotificaciones([]);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const marcarVista = async (id) => {
    await api.put(`/notificaciones/${id}/leer`);
    await cargar();
  };

  const noLeidas = notificaciones.filter((n) => !n.leida).length;

  return (
    <div className="position-relative me-3">
      <button
        type="button"
        className="btn btn-outline-light btn-sm position-relative"
        onClick={() => {
          setAbierto(!abierto);
          cargar();
        }}
        title="Notificaciones"
      >
        <span className="campana-css"></span>

        {noLeidas > 0 && (
          <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
            {noLeidas}
          </span>
        )}
      </button>

      {abierto && (
        <div
          className="card shadow position-absolute end-0 mt-2"
          style={{ width: "330px", zIndex: 9999 }}
        >
          <div className="card-header fw-bold">
            Notificaciones
          </div>

          <div className="card-body p-2" style={{ maxHeight: "360px", overflowY: "auto" }}>
            {cargando && (
              <div className="text-center text-muted p-3">
                Cargando...
              </div>
            )}

            {!cargando && notificaciones.length === 0 && (
              <div className="alert alert-info mb-0">
                No tienes notificaciones.
              </div>
            )}

            {!cargando && notificaciones.map((n) => (
              <div
                key={n.id}
                className={`border rounded p-2 mb-2 ${!n.leida ? "bg-warning-subtle" : "bg-light"}`}
              >
                <div className="small">
                  {n.mensaje || n.descripcion || "Sin mensaje"}
                </div>

                {!n.leida ? (
                  <button
                    className="btn btn-sm btn-primary mt-2"
                    onClick={() => marcarVista(n.id)}
                  >
                    Marcar como vista
                  </button>
                ) : (
                  <span className="badge bg-secondary mt-2">
                    Vista
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default CampanaNotificaciones;
