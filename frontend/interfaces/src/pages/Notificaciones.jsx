import { useEffect, useState } from "react";
import api from "../services/api";

function Notificaciones() {
  const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");
  const usuarioId = usuario.usuarioId || usuario.id;

  const [notificaciones, setNotificaciones] = useState([]);
  const [cargando, setCargando] = useState(false);

  const cargar = async () => {
    try {
      setCargando(true);
      const res = await api.get(`/notificaciones/usuario/${usuarioId}`);
      setNotificaciones(Array.isArray(res.data) ? res.data : []);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    if (usuarioId) cargar();
  }, []);

  const marcarLeida = async (id) => {
    await api.put(`/notificaciones/${id}/leer`);
    cargar();
  };

  const formatearFecha = (fecha) => {
    if (!fecha) return "";
    return new Date(fecha).toLocaleString("es-MX", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  return (
    <div>
      <h2>Notificaciones</h2>
      <p className="text-muted">Avisos relacionados con tus reportes e incidencias.</p>

      {cargando && (
        <div className="text-center my-4">
          <div className="spinner-border text-primary" />
          <p className="mt-2">Cargando notificaciones...</p>
        </div>
      )}

      {!cargando && notificaciones.length === 0 && (
        <div className="alert alert-info">
          No tienes notificaciones.
        </div>
      )}

      {!cargando && (
        <div className="list-group">
          {notificaciones.map((n) => (
            <div
              key={n.id}
              className={`list-group-item ${!n.leida ? "list-group-item-warning" : ""}`}
            >
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="mb-1">
                    {!n.leida ? "Nueva notificación" : "Notificación"}
                  </h6>

                  <p className="mb-1">
                    {n.mensaje || n.descripcion || "Sin mensaje"}
                  </p>

                  <small className="text-muted">
                    {formatearFecha(n.fecha)}
                  </small>
                </div>

                <div className="text-end">
                  {!n.leida ? (
                    <button
                      className="btn btn-sm btn-primary"
                      onClick={() => marcarLeida(n.id)}
                    >
                      Marcar como leída
                    </button>
                  ) : (
                    <span className="badge bg-secondary">Leída</span>
                  )}
                </div>
              </div>

              {(n.reporteId || n.incidenciaId) && (
                <div className="mt-2">
                  {n.reporteId && (
                    <span className="badge bg-info text-dark me-2">
                      Reporte #{n.reporteId}
                    </span>
                  )}

                  {n.incidenciaId && (
                    <span className="badge bg-dark">
                      Incidencia #{n.incidenciaId}
                    </span>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Notificaciones;
