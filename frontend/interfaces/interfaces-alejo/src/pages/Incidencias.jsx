import { useEffect, useState } from "react";
import axios from "axios";

function Incidencias() {
  const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");
  const rol = String(usuario.rol || "").toUpperCase();

  const esResponsable = rol.includes("RESPONSABLE");
  const esAdmin = rol.includes("ADMINISTRADOR");
  const departamentoId = usuario.departamentoId || 1;

  const [incidencias, setIncidencias] = useState([]);
  const [reportes, setReportes] = useState([]);
  const [relaciones, setRelaciones] = useState([]);
  const [empleadosArea, setEmpleadosArea] = useState([]);
  const [cargando, setCargando] = useState(false);

  const [detalle, setDetalle] = useState(null);
  const [seguimientoIncidencia, setSeguimientoIncidencia] = useState(null);

  const [filtros, setFiltros] = useState({
    texto: "",
    estado: "",
    fecha: ""
  });

  const [seguimiento, setSeguimiento] = useState({
    estado: "EN_PROCESO",
    empleadoId: "",
    comentario: "",
    imagenes: [],
    previews: []
  });

  const cargar = async () => {
    try {
      setCargando(true);

      const resInc = await axios.get("http://localhost:8082/incidencias");
      const resRep = await axios.get("http://localhost:8082/reportes");
      const resRel = await axios.get("http://localhost:8082/reporte-incidencia");
      const resEmpleados = await axios.get(`http://localhost:8083/gestion/personal/departamento/${departamentoId}`);

      let datos = resInc.data;

      if (esResponsable) {
        datos = datos.filter((i) => Number(i.departamentoId) === Number(departamentoId));
      }

      setIncidencias(datos);
      setReportes(resRep.data);
      setRelaciones(resRel.data);
      setEmpleadosArea(resEmpleados.data.filter((e) => e.disponible !== false));
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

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

  const incidenciasFiltradas = incidencias.filter((i) => {
    const descripcion = descripcionPrincipal(i.id).toLowerCase();
    const estado = String(i.estado || "").toLowerCase();
    const texto = filtros.texto.toLowerCase();

    const coincideTexto =
      !texto ||
      descripcion.includes(texto) ||
      estado.includes(texto);

    const coincideEstado =
      !filtros.estado ||
      String(i.estado || "") === filtros.estado;

    const coincideFecha =
      !filtros.fecha ||
      fechaInput(i.fechaCreacion) === filtros.fecha;

    return coincideTexto && coincideEstado && coincideFecha;
  });

  const abrirDetalle = (incidencia) => {
    setDetalle({
      ...incidencia,
      reportes: reportesDeIncidencia(incidencia.id)
    });
  };

  const abrirSeguimiento = (incidencia) => {
    setSeguimientoIncidencia(incidencia);

    setSeguimiento({
      estado: incidencia.estado || "EN_PROCESO",
      empleadoId: "",
      comentario: "",
      imagenes: [],
      previews: []
    });
  };

  const seleccionarImagenes = (e) => {
    const archivos = Array.from(e.target.files);

    setSeguimiento((prev) => ({
      ...prev,
      imagenes: archivos,
      previews: archivos.map((a) => URL.createObjectURL(a))
    }));
  };

  const guardarSeguimiento = async () => {
    if (!seguimientoIncidencia) return;

    await axios.put(`http://localhost:8082/incidencias/${seguimientoIncidencia.id}`, {
      tipoIncidenciaId: seguimientoIncidencia.tipoIncidenciaId,
      departamentoId: seguimientoIncidencia.departamentoId,
      estado: seguimiento.estado
    });

    alert(
      `Seguimiento guardado. Empleado asignado: ${
        seguimiento.empleadoId || "sin asignar"
      }. Después puedes conectar aquí la notificación a usuarios relacionados.`
    );

    setSeguimientoIncidencia(null);
    cargar();
  };

  const estadosUnicos = [...new Set(incidencias.map((i) => i.estado).filter(Boolean))];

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
              placeholder="Buscar por descripción o estado"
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
          {incidenciasFiltradas.map((i) => (
            <tr key={i.id}>
              <td>{descripcionPrincipal(i.id)}</td>
              <td>{i.estado}</td>
              <td>{formatearFecha(i.fechaCreacion)}</td>
              <td>
                <button className="btn btn-primary btn-sm me-2" onClick={() => abrirDetalle(i)}>
                  Ver detalles
                </button>

                {(esResponsable || esAdmin) && (
                  <button className="btn btn-warning btn-sm" onClick={() => abrirSeguimiento(i)}>
                    Dar seguimiento
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      )}

      {!cargando && incidenciasFiltradas.length === 0 && (
        <div className="alert alert-info">
          No hay incidencias que coincidan con los filtros.
</div>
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
                <h5 className="modal-title">Reportes relacionados</h5>
                <button className="btn-close" onClick={() => setDetalle(null)}></button>
</div>

              <div className="modal-body">
                <p><strong>Estado de incidencia:</strong> {detalle.estado}</p>
                <p><strong>Fecha:</strong> {formatearFecha(detalle.fechaCreacion)}</p>

                {detalle.reportes.length === 0 ? (
                  <div className="alert alert-warning">
                    Esta incidencia no tiene reportes relacionados.
</div>
                ) : (
                  <div className="list-group">
                    {detalle.reportes.map((r) => (
                      <div key={r.id} className="list-group-item">
                        <h6>{r.descripcion}</h6>
                        <small>
                          Estado: {r.estado || "SIN_ESTADO"} | Fecha: {formatearFecha(r.fecha)}
                        </small>

                        {r.evidenciaRutas && r.evidenciaRutas.length > 0 ? (
                          <div className="d-flex flex-wrap gap-3 mt-3">
                            {r.evidenciaRutas.map((ruta, index) => (
                              <div key={index} className="border rounded p-2" style={{ width: "220px" }}>
                                <img
                                  src={ruta.startsWith("http") ? ruta : `http://localhost:8082${ruta}`}
                                  alt={`Evidencia ${index + 1}`}
                                  className="img-thumbnail mb-2"
                                  style={{
                                    width: "100%",
                                    height: "140px",
                                    objectFit: "cover"
                                  }}
                                  onError={(e) => {
                                    e.currentTarget.style.display = "none";
                                  }}
                                />
                                <small className="d-block text-break">{ruta}</small>
</div>
                            ))}
</div>
                        ) : (
                          <div className="alert alert-light border mt-2">
                            Sin evidencias registradas.
</div>
                        )}
</div>
                    ))}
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

      {seguimientoIncidencia && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
        >
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Dar seguimiento</h5>
                <button className="btn-close" onClick={() => setSeguimientoIncidencia(null)}></button>
</div>

              <div className="modal-body">
                <p>
                  <strong>Incidencia:</strong>{" "}
                  {descripcionPrincipal(seguimientoIncidencia.id)}
                </p>

                <label className="form-label">Estado</label>
                <select
                  className="form-control mb-2"
                  value={seguimiento.estado}
                  onChange={(e) => setSeguimiento({ ...seguimiento, estado: e.target.value })}
                >
                  <option value="EN_PROCESO">En proceso</option>
                  <option value="EN_ATENCION">En atención</option>
                  <option value="RESUELTO">Resuelto</option>
                  <option value="CERRADO">Cerrado</option>
                </select>

                <label className="form-label">Empleado asignado</label>
                <select
                  className="form-control mb-2"
                  value={seguimiento.empleadoId}
                  onChange={(e) => setSeguimiento({ ...seguimiento, empleadoId: e.target.value })}
                >
                  <option value="">Selecciona empleado del área</option>
                  {empleadosArea.map((empleado) => (
                    <option key={empleado.id} value={empleado.id}>
                      {empleado.nombre} - {empleado.puesto}
                    </option>
                  ))}
                </select>

                <textarea
                  className="form-control mb-2"
                  placeholder="Comentario de seguimiento"
                  value={seguimiento.comentario}
                  onChange={(e) => setSeguimiento({ ...seguimiento, comentario: e.target.value })}
                />

                <input
                  className="form-control mb-2"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={seleccionarImagenes}
                />

                {seguimiento.previews.length > 0 && (
                  <div className="d-flex flex-wrap gap-2 mb-3">
                    {seguimiento.previews.map((src, index) => (
                      <img
                        key={index}
                        src={src}
                        alt={`Seguimiento ${index + 1}`}
                        className="img-thumbnail"
                        style={{ width: "150px", height: "100px", objectFit: "cover" }}
                      />
                    ))}
</div>
                )}
</div>

              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setSeguimientoIncidencia(null)}>
                  Cancelar
                </button>

                <button className="btn btn-success" onClick={guardarSeguimiento}>
                  Guardar seguimiento y notificar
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
