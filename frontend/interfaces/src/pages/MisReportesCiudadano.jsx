import { lazy, Suspense, useEffect, useState } from "react";
import api from "../services/api";
import SeguimientoIncidencia from "../components/SeguimientoIncidencia";

const MapaDetalleReporte = lazy(() => import("../components/MapaDetalleReporte"));

function MisReportesCiudadano() {
  const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");
  const usuarioId = usuario.usuarioId || usuario.id;

  const [reportes, setReportes] = useState([]);
  const [motivos, setMotivos] = useState({});
  const [detalle, setDetalle] = useState(null);
  const [ubicacionDetalle, setUbicacionDetalle] = useState(null);
  const [incidenciaDetalle, setIncidenciaDetalle] = useState(null);
  const [cargandoUbicacion, setCargandoUbicacion] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [estadoFiltro, setEstadoFiltro] = useState("");
  const [pagina, setPagina] = useState(1);

  const porPagina = 5;

  const cargar = async () => {
    try {
      setCargando(true);

      const [resReportes, resMotivos] = await Promise.all([
        api.get(`/reportes/usuario/${usuarioId}`),
        api.get("/reportes/motivos-cierre").catch(() => ({ data: [] }))
      ]);

      const mapaMotivos = {};
      (Array.isArray(resMotivos.data) ? resMotivos.data : []).forEach((m) => {
        mapaMotivos[m.id] = m.descripcion;
      });

      const lista = Array.isArray(resReportes.data)
        ? resReportes.data
        : Array.isArray(resReportes.data?.content)
          ? resReportes.data.content
          : [];

      setMotivos(mapaMotivos);
      setReportes(lista);
    } catch (error) {
      console.error("Error cargando reportes ciudadano:", error.response?.data || error);
      setReportes([]);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    if (usuarioId) cargar();
  }, []);

  const abrirDetalle = async (reporte) => {
    setDetalle(reporte);
    setUbicacionDetalle(null);
    setIncidenciaDetalle(null);

    try {
      const resRel = await api.get("/reporte-incidencia");
      const relaciones = Array.isArray(resRel.data) ? resRel.data : [];

      const relacion = relaciones.find(
        (r) => Number(r.reporteId) === Number(reporte.id)
      );

      if (relacion?.incidenciaId) {
        setIncidenciaDetalle(relacion.incidenciaId);
      }
    } catch (error) {
      console.error("No se pudo obtener incidencia relacionada:", error);
      setIncidenciaDetalle(null);
    }

    if (!reporte.ubicacionId) return;

    try {
      setCargandoUbicacion(true);
      const res = await api.get(`/ubicaciones/${reporte.ubicacionId}`);
      setUbicacionDetalle(res.data);
    } catch {
      setUbicacionDetalle(null);
    } finally {
      setCargandoUbicacion(false);
    }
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

  const causaCierre = (r) => {
    if (!r.idMotivoCierre) return "";
    return motivos[r.idMotivoCierre] || `Motivo ${r.idMotivoCierre}`;
  };

  const estadoConMotivo = (r) => {
    const motivo = causaCierre(r);
    if (!motivo) return r.estado || "SIN_ESTADO";
    return `${r.estado || "SIN_ESTADO"} - ${motivo}`;
  };

  const claseEstado = (estado) => {
    const e = String(estado || "").toUpperCase();

    if (e === "REPORTADO") return "bg-primary";
    if (e === "REVISANDO") return "bg-warning text-dark";
    if (e === "VALIDADO") return "bg-success";
    if (e === "ATENDIENDO" || e === "EN_PROCESO") return "bg-info text-dark";
    if (e === "FINALIZADO") return "bg-dark";
    if (e === "CERRADO") return "bg-danger";

    return "bg-secondary";
  };

  const reportesFiltrados = reportes.filter((r) => {
    const texto = busqueda.toLowerCase();
    const estado = String(r.estado || "").toUpperCase();

    const coincideTexto =
      !texto ||
      String(r.descripcion || "").toLowerCase().includes(texto) ||
      String(r.estado || "").toLowerCase().includes(texto) ||
      estadoConMotivo(r).toLowerCase().includes(texto);

    const coincideEstado = !estadoFiltro || estado === estadoFiltro;

    return coincideTexto && coincideEstado;
  });

  const estados = [
    ...new Set(reportes.map((r) => String(r.estado || "").toUpperCase()).filter(Boolean))
  ];

  const totalPaginas = Math.ceil(reportesFiltrados.length / porPagina) || 1;

  const reportesPagina = reportesFiltrados.slice(
    (pagina - 1) * porPagina,
    pagina * porPagina
  );

  return (
    <div>
      <h2>Mis reportes</h2>
      <p className="text-muted">Aquí puedes consultar los reportes que enviaste.</p>

      <div className="card card-body mb-3">
        <div className="row">
          <div className="col-md-8 mb-2">
            <input
              className="form-control"
              placeholder="Buscar por descripción o estado"
              value={busqueda}
              onChange={(e) => {
                setPagina(1);
                setBusqueda(e.target.value);
              }}
            />
          </div>

          <div className="col-md-4 mb-2">
            <select
              className="form-control"
              value={estadoFiltro}
              onChange={(e) => {
                setPagina(1);
                setEstadoFiltro(e.target.value);
              }}
            >
              <option value="">Todos los estados</option>
              {estados.map((estado) => (
                <option key={estado} value={estado}>
                  {estado}
                </option>
              ))}
            </select>
          </div>
        </div>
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
              {reportesPagina.map((r) => (
                <tr key={r.id}>
                  <td>{r.descripcion}</td>
                  <td>
                    <span className={`badge ${claseEstado(r.estado)}`}>
                      {estadoConMotivo(r)}
                    </span>
                  </td>
                  <td>{formatearFecha(r.fecha || r.fechaCreacion)}</td>
                  <td>
                    <button className="btn btn-primary btn-sm" onClick={() => abrirDetalle(r)}>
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

          {reportesFiltrados.length > 0 && (
            <div className="d-flex justify-content-between align-items-center">
              <button
                className="btn btn-outline-secondary btn-sm"
                disabled={pagina === 1}
                onClick={() => setPagina(pagina - 1)}
              >
                Anterior
              </button>

              <span>Página {pagina} de {totalPaginas}</span>

              <button
                className="btn btn-outline-secondary btn-sm"
                disabled={pagina === totalPaginas}
                onClick={() => setPagina(pagina + 1)}
              >
                Siguiente
              </button>
            </div>
          )}
        </>
      )}

      {detalle && (
        <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.6)" }}>
          <div className="modal-dialog modal-xl modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Detalle del reporte</h5>
                <button className="btn-close" onClick={() => setDetalle(null)}></button>
              </div>

              <div className="modal-body">
                <p><strong>Reportó:</strong> {usuario.nombre || "Usuario"}</p>

                <p><strong>Descripción:</strong></p>
                <div className="border rounded p-3 mb-3 bg-light">
                  {detalle.descripcion}
                </div>

                <p>
                  <strong>Estado:</strong>{" "}
                  <span className={`badge ${claseEstado(detalle.estado)}`}>
                    {estadoConMotivo(detalle)}
                  </span>
                </p>

                <p><strong>Fecha:</strong> {formatearFecha(detalle.fecha || detalle.fechaCreacion)}</p>

                {detalle.fechaCierre && (
                  <p><strong>Fecha de cierre:</strong> {formatearFecha(detalle.fechaCierre)}</p>
                )}

                <h5>Ubicación</h5>

                {cargandoUbicacion && <div className="alert alert-info">Cargando ubicación...</div>}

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

                <hr />

                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 className="mb-0">Seguimiento de incidencia</h5>

                  {incidenciaDetalle && (
                    <span className="badge bg-dark">
                      Incidencia #{incidenciaDetalle}
                    </span>
                  )}
                </div>

                {incidenciaDetalle ? (
                  <div className="border rounded p-2 bg-light">
                    <SeguimientoIncidencia incidenciaId={incidenciaDetalle} />
                  </div>
                ) : (
                  <div className="alert alert-info">
                    Este reporte aún no tiene una incidencia vinculada.
                  </div>
                )}
              </div>

              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setDetalle(null)}>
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

export default MisReportesCiudadano;
