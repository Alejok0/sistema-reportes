import { lazy, Suspense, useEffect, useState } from "react";
import axios from "axios";

const MapaDetalleReporte = lazy(() => import("../components/MapaDetalleReporte"));

function MisReportes() {
  const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");

  const [reportes, setReportes] = useState([]);
  const [motivos, setMotivos] = useState({});
  const [detalle, setDetalle] = useState(null);
  const [ubicacionDetalle, setUbicacionDetalle] = useState(null);
  const [cargandoUbicacion, setCargandoUbicacion] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [busqueda, setBusqueda] = useState("");

  const cargar = async () => {
    try {
      setCargando(true);

      const [resReportes, resMotivos] = await Promise.all([
        axios.get("http://localhost:8080/reportes"),
        axios.get("http://localhost:8080/reportes/motivos-cierre")
      ]);

      const mapaMotivos = {};
      resMotivos.data.forEach((m) => {
        mapaMotivos[m.id] = m.descripcion;
      });

      const rol = String(usuario.rol || "").toUpperCase();

      const datos = resReportes.data.filter((r) => {
        const estado = String(r.estado || "").toUpperCase();

        const estadoPermitido =
          estado === "EN_PROCESO" ||
          estado === "CERRADO" ||
          estado === "REPORTADO" ||
          estado === "REVISANDO" ||
          estado === "VALIDADO" ||
          estado === "ATENDIENDO" ||
          estado === "FINALIZADO";

        if (!estadoPermitido) return false;

        if (rol.includes("CIUDADANO")) {
          return Number(r.usuarioId) === Number(usuario.id);
        }

        return true;
      });

      setMotivos(mapaMotivos);
      setReportes(datos);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const abrirDetalle = async (reporte) => {
    setDetalle(reporte);
    setUbicacionDetalle(null);

    if (!reporte.ubicacionId) return;

    try {
      setCargandoUbicacion(true);
      const res = await axios.get(`http://localhost:8080/ubicaciones/${reporte.ubicacionId}`);
      setUbicacionDetalle(res.data);
    } catch {
      setUbicacionDetalle(null);
    } finally {
      setCargandoUbicacion(false);
    }
  };

  const cerrarDetalle = () => {
    setDetalle(null);
    setUbicacionDetalle(null);
  };

  const formatearFecha = (fecha) => {
    if (!fecha) return "";

    const d = new Date(fecha);

    return d.toLocaleString("es-MX", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const causaCierre = (r) => {
    if (!r.idMotivoCierre) return "";
    return motivos[r.idMotivoCierre] || `Motivo ${r.idMotivoCierre}`;
  };

  const estadoConMotivo = (r) => {
    const motivo = causaCierre(r);
    if (!motivo) return r.estado || "SIN_ESTADO";
    return `${r.estado || "SIN_ESTADO"} - ${motivo}`;
  };

  const nombreUsuario = () => {
    return usuario.nombre || "Usuario";
  };

  const reportesFiltrados = reportes.filter((r) => {
    const texto = busqueda.toLowerCase();

    return (
      !texto ||
      String(r.descripcion || "").toLowerCase().includes(texto) ||
      String(r.estado || "").toLowerCase().includes(texto) ||
      estadoConMotivo(r).toLowerCase().includes(texto)
    );
  });

  return (
    <div>
      <h2>Mis reportes</h2>

      <p className="text-muted">
        Aquí puedes consultar tus reportes.
      </p>

      <div className="card card-body mb-3">
        <input
          className="form-control"
          placeholder="Buscar por descripción o estado"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </div>

      {cargando && (
        <div className="text-center my-4">
          <div className="spinner-border text-primary" role="status"></div>
          <p className="mt-2">Cargando...</p>
        </div>
      )}

      {!cargando && (
        <>
          <table className="table table-bordered table-striped">
            <thead>
              <tr>
                <th>Descripción</th>
                <th>Estado</th>
                <th>Fecha</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {reportesFiltrados.map((r) => (
                <tr key={r.id}>
                  <td>{r.descripcion}</td>
                  <td>{estadoConMotivo(r)}</td>
                  <td>{formatearFecha(r.fecha || r.fechaCreacion)}</td>
                  <td>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => abrirDetalle(r)}
                    >
                      Ver detalles
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {reportesFiltrados.length === 0 && (
            <div className="alert alert-info">
              No hay reportes que coincidan con la búsqueda.
            </div>
          )}
        </>
      )}

      {detalle && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
        >
          <div className="modal-dialog modal-xl modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Detalle del reporte</h5>
                <button className="btn-close" onClick={cerrarDetalle}></button>
              </div>

              <div className="modal-body">
                <p>
                  <strong>Reportó:</strong> {nombreUsuario(detalle.usuarioId)}
                </p>

                <p><strong>Descripción:</strong></p>

                <div className="border rounded p-3 mb-3 bg-light">
                  {detalle.descripcion}
                </div>

                <p>
                  <strong>Estado:</strong> {estadoConMotivo(detalle)}
                </p>

                <p>
                  <strong>Fecha:</strong>{" "}
                  {formatearFecha(detalle.fecha || detalle.fechaCreacion)}
                </p>

                {detalle.fechaCierre && (
                  <p>
                    <strong>Fecha de cierre:</strong>{" "}
                    {formatearFecha(detalle.fechaCierre)}
                  </p>
                )}

                <h5>Ubicación</h5>

                {cargandoUbicacion && (
                  <div className="alert alert-info">
                    Cargando ubicación...
                  </div>
                )}

                {!cargandoUbicacion && ubicacionDetalle?.latitud && ubicacionDetalle?.longitud && (
                  <Suspense fallback={<div className="alert alert-info">Cargando mapa...</div>}>
                    <MapaDetalleReporte ubicacion={ubicacionDetalle} />
                  </Suspense>
                )}

                {!cargandoUbicacion && (!ubicacionDetalle?.latitud || !ubicacionDetalle?.longitud) && (
                  <div className="alert alert-warning">
                    No hay ubicación disponible para este reporte.
                  </div>
                )}

                {detalle.evidenciaRutas && detalle.evidenciaRutas.length > 0 && (
                  <>
                    <h5>Evidencias</h5>

                    <div className="d-flex flex-wrap gap-3">
                      {detalle.evidenciaRutas.map((ruta, index) => (
                        <div
                          key={`${ruta}-${index}`}
                          className="border rounded p-2"
                          style={{ width: "220px" }}
                        >
                          <img
                            src={ruta.startsWith("http") ? ruta : `http://localhost:8080${ruta}`}
                            alt={`Evidencia ${index + 1}`}
                            className="img-thumbnail mb-2"
                            loading="lazy"
                            style={{
                              width: "100%",
                              height: "140px",
                              objectFit: "cover"
                            }}
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />

                          <small className="d-block text-break">
                            {ruta}
                          </small>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>

              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={cerrarDetalle}>
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MisReportes;