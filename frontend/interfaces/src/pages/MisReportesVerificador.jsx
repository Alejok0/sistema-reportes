import { useEffect, useState } from "react";
import api from "../services/api";

function MisReportesVerificador() {
  const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");
  const usuarioId = usuario.usuarioId || usuario.id;

  const [reportes, setReportes] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [estadoFiltro, setEstadoFiltro] = useState("");
  const [pagina, setPagina] = useState(1);
  const [detalle, setDetalle] = useState(null);

  const porPagina = 5;

  const cargar = async () => {
    try {
      setCargando(true);

      const res = await api.get(`/reportes/verificador/${usuarioId}`);

      const lista = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data?.content)
          ? res.data.content
          : [];

      setReportes(lista);
    } catch (error) {
      console.error("Error cargando reportes del verificador:", error.response?.data || error);
      setReportes([]);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    if (usuarioId) cargar();
  }, []);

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
      String(r.estado || "").toLowerCase().includes(texto);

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
      <h2>Mis reportes revisados</h2>
      <p className="text-muted">Aquí puedes consultar los reportes que revisaste.</p>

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
                      {r.estado || "SIN_ESTADO"}
                    </span>
                  </td>
                  <td>{formatearFecha(r.fecha || r.fechaCreacion)}</td>
                  <td>
                    <button className="btn btn-primary btn-sm" onClick={() => setDetalle(r)}>
                      Ver detalles
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {reportesFiltrados.length === 0 && (
            <div className="alert alert-info">
              No tienes reportes revisados o no coinciden con la búsqueda.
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
          <div className="modal-dialog modal-lg modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Detalle del reporte revisado</h5>
                <button className="btn-close" onClick={() => setDetalle(null)}></button>
              </div>

              <div className="modal-body">
                <p><strong>Descripción:</strong></p>
                <div className="border rounded p-3 mb-3 bg-light">
                  {detalle.descripcion}
                </div>

                <p>
                  <strong>Estado:</strong>{" "}
                  <span className={`badge ${claseEstado(detalle.estado)}`}>
                    {detalle.estado || "SIN_ESTADO"}
                  </span>
                </p>

                <p><strong>Fecha:</strong> {formatearFecha(detalle.fecha || detalle.fechaCreacion)}</p>

                {detalle.fechaCierre && (
                  <p><strong>Fecha de cierre:</strong> {formatearFecha(detalle.fechaCierre)}</p>
                )}

                {detalle.idMotivoCierre && (
                  <p><strong>Motivo cierre ID:</strong> {detalle.idMotivoCierre}</p>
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

export default MisReportesVerificador;
