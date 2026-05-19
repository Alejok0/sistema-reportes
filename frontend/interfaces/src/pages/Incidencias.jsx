import { useEffect, useState } from "react";
import api from "../services/api";
import SeguimientoIncidencia from "../components/SeguimientoIncidencia";

function Incidencias() {
  const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");
  const usuarioId = usuario.usuarioId || usuario.id;
  const rol = String(usuario.rol || "").toUpperCase();

  const esResponsable = rol === "ROLE_RESPONSABLE";
  const esAdmin = rol === "ROLE_ADMINISTRADOR";
  const departamentoId = usuario.departamentoId || 1;

  const [incidencias, setIncidencias] = useState([]);
  const [reportes, setReportes] = useState([]);
  const [relaciones, setRelaciones] = useState([]);
  const [empleados, setEmpleados] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [detalle, setDetalle] = useState(null);
  const [seguimiento, setSeguimiento] = useState(null);

  const [formSeguimiento, setFormSeguimiento] = useState({
    estado: "EN_PROCESO",
    empleadoId: "",
    comentario: ""
  });

  const [filtros, setFiltros] = useState({
    texto: "",
    estado: "",
    fecha: ""
  });

  const cargar = async () => {
    try {
      setCargando(true);

      const [resInc, resRep, resRel] = await Promise.all([
        api.get("/incidencias"),
        api.get("/reportes"),
        api.get("/reporte-incidencia")
      ]);

      let datos = Array.isArray(resInc.data) ? resInc.data : [];

if (esResponsable) {
  datos = datos.filter((i) => {
    const estado = String(i.estado || "").toUpperCase();

    return (
      Number(i.departamentoId) === Number(departamentoId) &&
      !["RESUELTO", "FINALIZADO", "CERRADO"].includes(estado)
    );
  });
}

      setIncidencias(datos);
      setReportes(Array.isArray(resRep.data) ? resRep.data : []);
      setRelaciones(Array.isArray(resRel.data) ? resRel.data : []);
    } catch (error) {
      console.error("Error cargando incidencias:", error.response?.data || error);
      setIncidencias([]);
    } finally {
      setCargando(false);
    }
  };

  const cargarEmpleados = async (depId) => {
    try {
      const res = await api.get(`/gestion/personal/departamento/${depId}`);
      setEmpleados(Array.isArray(res.data) ? res.data : []);
    } catch {
      setEmpleados([]);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const abrirSeguimiento = async (incidencia) => {
    setSeguimiento(incidencia);
    setFormSeguimiento({
      estado: incidencia.estado || "EN_PROCESO",
      empleadoId: "",
      comentario: ""
    });

    await cargarEmpleados(incidencia.departamentoId);
  };

  const guardarEstadoYComentario = async () => {
    if (!seguimiento) return;

    const empleado = empleados.find(
      (e) => Number(e.id) === Number(formSeguimiento.empleadoId)
    );

    const comentarioFinal = [
      formSeguimiento.comentario?.trim(),
      empleado ? `Empleado asignado: ${empleado.nombre}` : ""
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await api.put(`/incidencias/${seguimiento.id}`, {
        ...seguimiento,
        estado: formSeguimiento.estado
      });

      if (comentarioFinal) {
        await api.post("/api/comentarios", {
          incidenciaId: seguimiento.id,
          usuarioId,
          mensaje: comentarioFinal
        });
      }

      await cargar();

      setSeguimiento({
        ...seguimiento,
        estado: formSeguimiento.estado
      });

      setFormSeguimiento({
        estado: formSeguimiento.estado,
        empleadoId: "",
        comentario: ""
      });
    } catch (error) {
      console.error("Error guardando seguimiento:", error.response?.data || error);
      alert("No se pudo guardar el seguimiento");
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

  const fechaInput = (fecha) => {
    if (!fecha) return "";
    return new Date(fecha).toISOString().slice(0, 10);
  };

  const reportesDeIncidencia = (incidenciaId) => {
    const idsReportes = relaciones
      .filter((r) => Number(r.incidenciaId) === Number(incidenciaId))
      .map((r) => Number(r.reporteId));

    return reportes.filter((r) => idsReportes.includes(Number(r.id)));
  };

  const descripcionPrincipal = (incidenciaId) => {
    const reps = reportesDeIncidencia(incidenciaId);
    return reps[0]?.descripcion || "Sin descripción";
  };

  const claseEstado = (estado) => {
    const e = String(estado || "").toUpperCase();

    if (e === "REPORTADO") return "bg-primary";
    if (e === "REVISANDO") return "bg-warning text-dark";
    if (e === "VALIDADO") return "bg-success";
    if (e === "ATENDIENDO" || e === "EN_PROCESO") return "bg-info text-dark";
    if (e === "EN_ATENCION") return "bg-secondary";
    if (e === "FINALIZADO" || e === "RESUELTO") return "bg-dark";
    if (e === "CERRADO") return "bg-danger";

    return "bg-secondary";
  };

  const incidenciasFiltradas = incidencias.filter((i) => {
    const descripcion = descripcionPrincipal(i.id).toLowerCase();
    const estado = String(i.estado || "").toLowerCase();
    const texto = filtros.texto.toLowerCase();

    const coincideTexto =
      !texto ||
      descripcion.includes(texto) ||
      estado.includes(texto) ||
      String(i.id).includes(texto);

    const coincideEstado =
      !filtros.estado || String(i.estado || "") === filtros.estado;

    const coincideFecha =
      !filtros.fecha || fechaInput(i.fechaCreacion) === filtros.fecha;

    return coincideTexto && coincideEstado && coincideFecha;
  });

  const estadosUnicos = [
    ...new Set(incidencias.map((i) => i.estado).filter(Boolean))
  ];

  const abrirDetalle = (incidencia) => {
    setDetalle({
      ...incidencia,
      reportes: reportesDeIncidencia(incidencia.id)
    });
  };

  return (
    <div>
      <h2>Incidencias</h2>

      {esResponsable && (
        <div className="alert alert-secondary">
          Solo estás viendo incidencias asignadas a tu área.
        </div>
      )}

      <div className="card card-body mb-3">
        <h5>Filtros</h5>

        <div className="row">
          <div className="col-md-5 mb-2">
            <input
              className="form-control"
              placeholder="Buscar por descripción, estado o ID"
              value={filtros.texto}
              onChange={(e) => setFiltros({ ...filtros, texto: e.target.value })}
            />
          </div>

          <div className="col-md-4 mb-2">
            <select
              className="form-control"
              value={filtros.estado}
              onChange={(e) => setFiltros({ ...filtros, estado: e.target.value })}
            >
              <option value="">Todos los estados</option>
              {estadosUnicos.map((estado) => (
                <option key={estado} value={estado}>
                  {estado}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-3 mb-2">
            <input
              className="form-control"
              type="date"
              value={filtros.fecha}
              onChange={(e) => setFiltros({ ...filtros, fecha: e.target.value })}
            />
          </div>
        </div>

        <button
          className="btn btn-outline-secondary btn-sm"
          onClick={() => setFiltros({ texto: "", estado: "", fecha: "" })}
        >
          Limpiar filtros
        </button>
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
                <th>ID</th>
                <th>Descripción</th>
                <th>Estado</th>
                <th>Departamento</th>
                <th>Fecha</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {incidenciasFiltradas.map((i) => (
                <tr key={i.id}>
                  <td>{i.id}</td>
                  <td>{descripcionPrincipal(i.id)}</td>
                  <td>
                    <span className={`badge ${claseEstado(i.estado)}`}>
                      {i.estado}
                    </span>
                  </td>
                  <td>{i.departamentoId}</td>
                  <td>{formatearFecha(i.fechaCreacion)}</td>
                  <td>
                    <button
                      className="btn btn-primary btn-sm me-2"
                      onClick={() => abrirDetalle(i)}
                    >
                      Ver detalles
                    </button>

                    {(esResponsable || esAdmin) && (
                      <button
                        className="btn btn-warning btn-sm"
                        onClick={() => abrirSeguimiento(i)}
                      >
                        Dar seguimiento
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {incidenciasFiltradas.length === 0 && (
            <div className="alert alert-info">
              No hay incidencias para mostrar.
            </div>
          )}
        </>
      )}

      {detalle && (
        <div className="modal d-block" tabIndex="-1" style={{ background: "rgba(0,0,0,.5)" }}>
          <div className="modal-dialog modal-lg modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Detalle de incidencia #{detalle.id}</h5>
                <button className="btn-close" onClick={() => setDetalle(null)}></button>
              </div>

              <div className="modal-body">
                <p><strong>Estado:</strong> {detalle.estado}</p>
                <p><strong>Departamento:</strong> {detalle.departamentoId}</p>
                <p><strong>Fecha:</strong> {formatearFecha(detalle.fechaCreacion)}</p>

                <h6>Reportes relacionados</h6>

                {detalle.reportes?.length > 0 ? (
                  detalle.reportes.map((r) => (
                    <div key={r.id} className="border rounded p-2 mb-2">
                      <strong>Reporte #{r.id}</strong>
                      <p className="mb-0">{r.descripcion}</p>
                    </div>
                  ))
                ) : (
                  <div className="alert alert-warning">
                    No hay reportes relacionados.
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

      {seguimiento && (
        <div className="modal d-block" tabIndex="-1" style={{ background: "rgba(0,0,0,.5)" }}>
          <div className="modal-dialog modal-xl modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header bg-warning">
                <h5 className="modal-title">Seguimiento de incidencia #{seguimiento.id}</h5>
                <button className="btn-close" onClick={() => setSeguimiento(null)}></button>
              </div>

              <div className="modal-body">
                <div className="card card-body mb-3">
                  <h5>Actualizar incidencia</h5>

                  <div className="row">
                    <div className="col-md-4 mb-2">
                      <label className="form-label">Estado</label>
                      <select
                        className="form-control"
                        value={formSeguimiento.estado}
                        onChange={(e) =>
                          setFormSeguimiento({
                            ...formSeguimiento,
                            estado: e.target.value
                          })
                        }
                      >
                        <option value="EN_PROCESO">EN_PROCESO</option>
                        <option value="EN_ATENCION">EN_ATENCION</option>
                        <option value="ATENDIENDO">ATENDIENDO</option>
                        <option value="RESUELTO">RESUELTO</option>
                        <option value="FINALIZADO">FINALIZADO</option>
                      </select>
                    </div>

                    <div className="col-md-4 mb-2">
                      <label className="form-label">Empleado asignado</label>
                      <select
                        className="form-control"
                        value={formSeguimiento.empleadoId}
                        onChange={(e) =>
                          setFormSeguimiento({
                            ...formSeguimiento,
                            empleadoId: e.target.value
                          })
                        }
                      >
                        <option value="">Sin asignar</option>
                        {empleados.map((e) => (
                          <option key={e.id} value={e.id}>
                            {e.nombre}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-4 mb-2 d-flex align-items-end">
                      <button
                        className="btn btn-success w-100"
                        onClick={guardarEstadoYComentario}
                      >
                        Guardar estado/asignación
                      </button>
                    </div>
                  </div>

                  <label className="form-label mt-2">Comentario de cambio</label>
                  <textarea
                    className="form-control"
                    rows="2"
                    placeholder="Ejemplo: Se asignó empleado y se cambió el estado..."
                    value={formSeguimiento.comentario}
                    onChange={(e) =>
                      setFormSeguimiento({
                        ...formSeguimiento,
                        comentario: e.target.value
                      })
                    }
                  />
                </div>

                <SeguimientoIncidencia incidenciaId={seguimiento.id} />
              </div>

              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setSeguimiento(null)}>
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

export default Incidencias;
