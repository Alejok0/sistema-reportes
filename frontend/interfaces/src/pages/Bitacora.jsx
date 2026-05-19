import { useEffect, useMemo, useState } from "react";
import api from "../services/api";

function Bitacora() {
  const API = "http://localhost:8080";

  const [bitacora, setBitacora] = useState([]);
  const [accionesResumen, setAccionesResumen] = useState({});
  const [cargando, setCargando] = useState(false);
  const [detalle, setDetalle] = useState(null);
  const [pagina, setPagina] = useState(1);

  const porPagina = 15;

  const [filtros, setFiltros] = useState({
    usuarioId: "",
    modulo: "",
    accion: "",
    texto: "",
    fechaInicio: "",
    fechaFin: ""
  });

  const cargarTodo = async () => {
    try {
      setCargando(true);

      const [resBitacora, resAcciones] = await Promise.all([
        api.get(`${API}/bitacora`),
        api.get(`${API}/bitacora/acciones`)
      ]);

      const ordenada = [...resBitacora.data].sort(
        (a, b) => new Date(b.fecha) - new Date(a.fecha)
      );

      setBitacora(ordenada);
      setAccionesResumen(resAcciones.data || {});
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarTodo();
  }, []);

  const cargarPorFiltroBackend = async () => {
    try {
      setCargando(true);

      let url = `${API}/bitacora`;

      if (filtros.usuarioId) {
        url = `${API}/bitacora/usuario/${filtros.usuarioId}`;
      } else if (filtros.modulo) {
        url = `${API}/bitacora/modulo/${filtros.modulo}`;
      }

      const res = await api.get(url);

      const ordenada = [...res.data].sort(
        (a, b) => new Date(b.fecha) - new Date(a.fecha)
      );

      setBitacora(ordenada);
      setPagina(1);
    } finally {
      setCargando(false);
    }
  };

  const limpiarFiltros = () => {
    setFiltros({
      usuarioId: "",
      modulo: "",
      accion: "",
      texto: "",
      fechaInicio: "",
      fechaFin: ""
    });

    setPagina(1);
    cargarTodo();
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

  const badgeAccion = (accion) => {
    const a = String(accion || "").toUpperCase();

    if (a === "CREAR_REPORTE") return "badge bg-primary";
    if (a === "VALIDAR_REPORTE") return "badge bg-success";
    if (a === "CERRAR_REPORTE") return "badge bg-danger";
    if (a === "CAMBIO_ESTADO") return "badge bg-warning text-dark";
    if (a === "REVISAR_REPORTE") return "badge bg-warning text-dark";

    return "badge bg-secondary";
  };

  const badgeModulo = (modulo) => {
    const m = String(modulo || "").toUpperCase();

    if (m === "REPORTES") return "badge bg-info text-dark";
    if (m === "INCIDENCIAS") return "badge bg-dark";

    return "badge bg-secondary";
  };

  const accionesUnicas = useMemo(() => {
    return [...new Set(bitacora.map((b) => b.accion).filter(Boolean))];
  }, [bitacora]);

  const bitacoraFiltrada = bitacora.filter((b) => {
    const texto = filtros.texto.toLowerCase();

    const coincideTexto =
      !texto ||
      String(b.descripcion || "").toLowerCase().includes(texto) ||
      String(b.accion || "").toLowerCase().includes(texto) ||
      String(b.modulo || "").toLowerCase().includes(texto) ||
      String(b.reporteId || "").toLowerCase().includes(texto) ||
      String(b.incidenciaId || "").toLowerCase().includes(texto);

    const coincideUsuario =
      !filtros.usuarioId ||
      Number(b.usuarioId) === Number(filtros.usuarioId);

    const coincideModulo =
      !filtros.modulo ||
      String(b.modulo || "").toUpperCase() === filtros.modulo;

    const coincideAccion =
      !filtros.accion ||
      String(b.accion || "").toUpperCase() === filtros.accion;

    const fecha = b.fecha ? new Date(b.fecha) : null;

    const coincideFechaInicio =
      !filtros.fechaInicio ||
      (fecha && fecha >= new Date(`${filtros.fechaInicio}T00:00:00`));

    const coincideFechaFin =
      !filtros.fechaFin ||
      (fecha && fecha <= new Date(`${filtros.fechaFin}T23:59:59`));

    return (
      coincideTexto &&
      coincideUsuario &&
      coincideModulo &&
      coincideAccion &&
      coincideFechaInicio &&
      coincideFechaFin
    );
  });

  const totalPaginas = Math.ceil(bitacoraFiltrada.length / porPagina) || 1;

  const bitacoraPagina = bitacoraFiltrada.slice(
    (pagina - 1) * porPagina,
    pagina * porPagina
  );

  const totalAcciones = Object.values(accionesResumen).reduce(
    (total, valor) => total + Number(valor || 0),
    0
  );

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>Bitácora</h2>
          <p className="text-muted mb-0">
            Historial general de acciones realizadas dentro del sistema.
          </p>
        </div>

        <button className="btn btn-primary" onClick={cargarTodo}>
          Actualizar
        </button>
      </div>

      <div className="row mb-4">
        <div className="col-md-3 mb-2">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h6 className="text-muted">Total acciones</h6>
              <h2>{totalAcciones || bitacora.length}</h2>
            </div>
          </div>
        </div>

        <div className="col-md-3 mb-2">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h6 className="text-muted">Validaciones</h6>
              <h2>{accionesResumen.VALIDAR_REPORTE || 0}</h2>
            </div>
          </div>
        </div>

        <div className="col-md-3 mb-2">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h6 className="text-muted">Cierres</h6>
              <h2>{accionesResumen.CERRAR_REPORTE || 0}</h2>
            </div>
          </div>
        </div>

        <div className="col-md-3 mb-2">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h6 className="text-muted">Cambios de estado</h6>
              <h2>{accionesResumen.CAMBIO_ESTADO || 0}</h2>
            </div>
          </div>
        </div>
      </div>

      <div className="card card-body mb-4 shadow-sm">
        <h5>Filtros</h5>

        <div className="row">
          <div className="col-md-2 mb-2">
            <input
              className="form-control"
              placeholder="Usuario ID"
              value={filtros.usuarioId}
              onChange={(e) => {
                setPagina(1);
                setFiltros({ ...filtros, usuarioId: e.target.value });
              }}
            />
          </div>

          <div className="col-md-2 mb-2">
            <select
              className="form-control"
              value={filtros.modulo}
              onChange={(e) => {
                setPagina(1);
                setFiltros({ ...filtros, modulo: e.target.value });
              }}
            >
              <option value="">Todos los módulos</option>
              <option value="REPORTES">REPORTES</option>
              <option value="INCIDENCIAS">INCIDENCIAS</option>
            </select>
          </div>

          <div className="col-md-3 mb-2">
            <select
              className="form-control"
              value={filtros.accion}
              onChange={(e) => {
                setPagina(1);
                setFiltros({ ...filtros, accion: e.target.value });
              }}
            >
              <option value="">Todas las acciones</option>
              {accionesUnicas.map((accion) => (
                <option key={accion} value={accion}>
                  {accion}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-5 mb-2">
            <input
              className="form-control"
              placeholder="Buscar por descripción, acción, módulo, reporte o incidencia"
              value={filtros.texto}
              onChange={(e) => {
                setPagina(1);
                setFiltros({ ...filtros, texto: e.target.value });
              }}
            />
          </div>

          <div className="col-md-3 mb-2">
            <label className="form-label">Desde</label>
            <input
              className="form-control"
              type="date"
              value={filtros.fechaInicio}
              onChange={(e) => {
                setPagina(1);
                setFiltros({ ...filtros, fechaInicio: e.target.value });
              }}
            />
          </div>

          <div className="col-md-3 mb-2">
            <label className="form-label">Hasta</label>
            <input
              className="form-control"
              type="date"
              value={filtros.fechaFin}
              onChange={(e) => {
                setPagina(1);
                setFiltros({ ...filtros, fechaFin: e.target.value });
              }}
            />
          </div>

          <div className="col-md-6 mb-2 d-flex align-items-end gap-2">
            <button className="btn btn-outline-primary" onClick={cargarPorFiltroBackend}>
              Consultar backend
            </button>

            <button className="btn btn-outline-secondary" onClick={limpiarFiltros}>
              Limpiar filtros
            </button>
          </div>
        </div>
      </div>

      {cargando && (
        <div className="text-center my-4">
          <div className="spinner-border text-primary"></div>
          <p className="mt-2">Cargando bitácora...</p>
        </div>
      )}

      {!cargando && (
        <>
          <div className="table-responsive">
            <table className="table table-bordered table-striped align-middle">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Usuario</th>
                  <th>Módulo</th>
                  <th>Acción</th>
                  <th>Descripción</th>
                  <th>Reporte</th>
                  <th>Incidencia</th>
                  <th>Detalle</th>
                </tr>
              </thead>

              <tbody>
                {bitacoraPagina.map((b) => (
                  <tr key={b.id}>
                    <td>{formatearFecha(b.fecha)}</td>
                    <td>{b.usuarioId || "N/A"}</td>
                    <td>
                      <span className={badgeModulo(b.modulo)}>
                        {b.modulo || "N/A"}
                      </span>
                    </td>
                    <td>
                      <span className={badgeAccion(b.accion)}>
                        {b.accion || "N/A"}
                      </span>
                    </td>
                    <td>{b.descripcion}</td>
                    <td>{b.reporteId || "N/A"}</td>
                    <td>{b.incidenciaId || "N/A"}</td>
                    <td>
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => setDetalle(b)}
                      >
                        Ver
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {bitacoraFiltrada.length === 0 && (
            <div className="alert alert-info">
              No hay registros que coincidan con los filtros.
            </div>
          )}

          {bitacoraFiltrada.length > 0 && (
            <div className="d-flex justify-content-between align-items-center">
              <button
                className="btn btn-outline-secondary btn-sm"
                disabled={pagina === 1}
                onClick={() => setPagina(pagina - 1)}
              >
                Anterior
              </button>

              <span>
                Página {pagina} de {totalPaginas}
              </span>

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
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
        >
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Detalle de bitácora</h5>
                <button
                  className="btn-close"
                  onClick={() => setDetalle(null)}
                ></button>
              </div>

              <div className="modal-body">
                <p>
                  <strong>Fecha completa:</strong>{" "}
                  {formatearFecha(detalle.fecha)}
                </p>

                <p>
                  <strong>Usuario ID:</strong> {detalle.usuarioId || "N/A"}
                </p>

                <p>
                  <strong>Módulo:</strong>{" "}
                  <span className={badgeModulo(detalle.modulo)}>
                    {detalle.modulo || "N/A"}
                  </span>
                </p>

                <p>
                  <strong>Acción:</strong>{" "}
                  <span className={badgeAccion(detalle.accion)}>
                    {detalle.accion || "N/A"}
                  </span>
                </p>

                <p>
                  <strong>Descripción completa:</strong>
                </p>

                <div className="border rounded p-3 bg-light mb-3">
                  {detalle.descripcion}
                </div>

                <div className="row">
                  <div className="col-md-4">
                    <strong>Reporte ID:</strong>
                    <div>{detalle.reporteId || "N/A"}</div>
                  </div>

                  <div className="col-md-4">
                    <strong>Incidencia ID:</strong>
                    <div>{detalle.incidenciaId || "N/A"}</div>
                  </div>

                  <div className="col-md-4">
                    <strong>Registro ID:</strong>
                    <div>{detalle.id}</div>
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => setDetalle(null)}
                >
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

export default Bitacora;
