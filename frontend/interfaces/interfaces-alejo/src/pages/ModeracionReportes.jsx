import { useEffect, useState } from "react";
import axios from "axios";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

function ModeracionReportes() {
  const [reportes, setReportes] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [ubicaciones, setUbicaciones] = useState([]);
  const [departamentos, setDepartamentos] = useState([]);
  const [motivosCierre, setMotivosCierre] = useState([]);
  const [reporteSeleccionado, setReporteSeleccionado] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [pagina, setPagina] = useState(1);
  const [mensaje, setMensaje] = useState(null);

  const [filtros, setFiltros] = useState({
    texto: "",
    estado: "",
    fecha: ""
  });

  const [validacion, setValidacion] = useState({
    tipoIncidenciaId: "",
    departamentoId: ""
  });

  const [cierre, setCierre] = useState({
    motivoId: ""
  });

  const porPagina = 15;

  const cargar = async () => {
    try {
      setCargando(true);

      const resReportes = await axios.get("http://localhost:8082/reportes");
      const resMotivos = await axios.get("http://localhost:8082/reportes/motivos-cierre");
      const resDepartamentos = await axios.get("http://localhost:8083/gestion/departamentos");
      const resUsuarios = await axios.get("http://localhost:8081/usuarios");
      const resUbicaciones = await axios.get("http://localhost:8084/ubicaciones");

      const reportesPendientes = resReportes.data.filter((r) => {
        const estado = String(r.estado || "").toUpperCase();
        return estado !== "EN_PROCESO" && estado !== "CERRADO";
      });

      const ordenados = [...reportesPendientes].sort((a, b) => {
        if (a.estado === "CERRADO" && b.estado !== "CERRADO") return 1;
        if (a.estado !== "CERRADO" && b.estado === "CERRADO") return -1;
        return new Date(b.fecha) - new Date(a.fecha);
      });

      setReportes(ordenados);
      setMotivosCierre(resMotivos.data);
      setDepartamentos(resDepartamentos.data);
      setUsuarios(resUsuarios.data);
      setUbicaciones(resUbicaciones.data);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const mostrarMensaje = (texto, tipo = "success") => {
    setMensaje({ texto, tipo });
    setTimeout(() => setMensaje(null), 3000);
  };

  const nombreUsuario = (usuarioId) => {
    const usuario = usuarios.find((u) => Number(u.id) === Number(usuarioId));
    if (!usuario?.nombre) return "Usuario no disponible";
    return usuario.nombre.split(" ")[0];
  };

  const ubicacionReporte = (ubicacionId) => {
    return ubicaciones.find((u) => Number(u.id) === Number(ubicacionId));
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

  const fechaInput = (fecha) => {
    if (!fecha) return "";
    return new Date(fecha).toISOString().slice(0, 10);
  };

  const reportesFiltrados = reportes.filter((r) => {
    const texto = filtros.texto.toLowerCase();
    const descripcion = String(r.descripcion || "").toLowerCase();
    const estado = String(r.estado || "SIN_ESTADO").toLowerCase();

    return (
      (!texto || descripcion.includes(texto) || estado.includes(texto)) &&
      (!filtros.estado || String(r.estado || "SIN_ESTADO") === filtros.estado) &&
      (!filtros.fecha || fechaInput(r.fecha) === filtros.fecha)
    );
  });

  const totalPaginas = Math.ceil(reportesFiltrados.length / porPagina) || 1;

  const reportesPagina = reportesFiltrados.slice(
    (pagina - 1) * porPagina,
    pagina * porPagina
  );

  const cambiarEstado = async (reporteId, estado) => {
    await axios.put(`http://localhost:8082/reportes/${reporteId}/estado`, {
      nuevoEstado: estado,
      usuarioId: 1
    });
  };

  const revisar = async (reporte) => {
    await cambiarEstado(reporte.id, "EN_REVISION");

    const resDetalle = await axios.get(`http://localhost:8082/reportes/${reporte.id}`);

    setReporteSeleccionado({
      ...resDetalle.data,
      estado: "EN_REVISION",
      evidenciaRutas: resDetalle.data.evidenciaRutas || []
    });

    cargar();
  };

  const cerrarReporte = async () => {
    if (!cierre.motivoId) {
      mostrarMensaje("Selecciona un motivo de cierre", "warning");
      return;
    }

    await axios.put(`http://localhost:8082/reportes/${reporteSeleccionado.id}/cerrar`, {
      motivoId: Number(cierre.motivoId),
      usuarioId: 1
    });

    mostrarMensaje("Reporte cerrado/rechazado correctamente");
    setReporteSeleccionado(null);
    setCierre({ motivoId: "" });
    cargar();
  };

  const validarComoIncidencia = async () => {
    if (!validacion.tipoIncidenciaId || !validacion.departamentoId) {
      mostrarMensaje("Selecciona tipo de incidencia y departamento", "warning");
      return;
    }

    await axios.put(`http://localhost:8082/reportes/${reporteSeleccionado.id}/validar`, {
      tipoIncidenciaId: Number(validacion.tipoIncidenciaId),
      departamentoId: Number(validacion.departamentoId),
      usuarioId: 1,
      nuevoEstado: "EN_PROCESO"
    });

    mostrarMensaje("Reporte validado como incidencia");
    setReporteSeleccionado(null);
    setValidacion({ tipoIncidenciaId: "", departamentoId: "" });
    cargar();
  };

  const badgeEstado = (estado) => {
    if (estado === "REPORTADO") return "badge bg-secondary";
    if (estado === "EN_REVISION") return "badge bg-warning text-dark";
    if (estado === "EN_PROCESO") return "badge bg-primary";
    if (estado === "CERRADO") return "badge bg-dark";
    if (estado === "RECHAZADO") return "badge bg-danger";
    if (estado === "RESUELTO") return "badge bg-success";
    return "badge bg-secondary";
  };

  const estadosUnicos = [...new Set(reportes.map((r) => r.estado || "SIN_ESTADO"))];
  const ubicacionSeleccionada = reporteSeleccionado
    ? ubicacionReporte(reporteSeleccionado.ubicacionId)
    : null;

  return (
    <div>
      {mensaje && (
        <div className={`alert alert-${mensaje.tipo} position-fixed top-0 end-0 m-3 shadow`} style={{ zIndex: 9999 }}>
          {mensaje.texto}
</div>
      )}

      <h2>Moderación de reportes</h2>

      <p className="text-muted">
        Panel para revisar reportes ciudadanos, marcarlos en revisión, cerrarlos o validarlos como incidencia.
      </p>

      <div className="card card-body mb-3">
        <h5>Filtros</h5>

        <div className="row">
          <div className="col-md-5 mb-2">
            <input
              className="form-control"
              placeholder="Buscar por descripción o estado"
              value={filtros.texto}
              onChange={(e) => {
                setPagina(1);
                setFiltros({ ...filtros, texto: e.target.value });
              }}
            />
</div>

          <div className="col-md-4 mb-2">
            <select
              className="form-control"
              value={filtros.estado}
              onChange={(e) => {
                setPagina(1);
                setFiltros({ ...filtros, estado: e.target.value });
              }}
            >
              <option value="">Todos los estados</option>
              {estadosUnicos.map((estado) => (
                <option key={estado} value={estado}>{estado}</option>
              ))}
            </select>
</div>

          <div className="col-md-3 mb-2">
            <input
              className="form-control"
              type="date"
              value={filtros.fecha}
              onChange={(e) => {
                setPagina(1);
                setFiltros({ ...filtros, fecha: e.target.value });
              }}
            />
</div>
</div>

        <button
          className="btn btn-outline-secondary btn-sm"
          onClick={() => {
            setPagina(1);
            setFiltros({ texto: "", estado: "", fecha: "" });
          }}
        >
          Limpiar filtros
        </button>
</div>

      {cargando && (
        <div className="text-center my-4">
          <div className="spinner-border text-primary"></div>
          <p className="mt-2">Cargando reportes...</p>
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
                  <td><span className={badgeEstado(r.estado)}>{r.estado || "SIN_ESTADO"}</span></td>
                  <td>{formatearFecha(r.fecha)}</td>
                  <td>
                    <button className="btn btn-primary btn-sm" onClick={() => revisar(r)}>
                      Revisar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="d-flex justify-content-between align-items-center">
            <button className="btn btn-outline-secondary btn-sm" disabled={pagina === 1} onClick={() => setPagina(pagina - 1)}>
              Anterior
            </button>

            <span>Página {pagina} de {totalPaginas}</span>

            <button className="btn btn-outline-secondary btn-sm" disabled={pagina === totalPaginas} onClick={() => setPagina(pagina + 1)}>
              Siguiente
            </button>
</div>
</>
      )}

      {reporteSeleccionado && (
        <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.6)" }}>
          <div className="modal-dialog modal-xl modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Inspección del reporte</h5>
                <button className="btn-close" onClick={() => setReporteSeleccionado(null)}></button>
</div>

              <div className="modal-body">
                <p>
                  <strong>Estado:</strong>{" "}
                  <span className={badgeEstado(reporteSeleccionado.estado)}>
                    {reporteSeleccionado.estado}
                  </span>
                </p>

                <p><strong>Fecha:</strong> {formatearFecha(reporteSeleccionado.fecha)}</p>
                <p><strong>Usuario:</strong> {nombreUsuario(reporteSeleccionado.usuarioId)}</p>

                <p><strong>Descripción completa:</strong></p>
                <div className="border rounded p-3 mb-3 bg-light">
                  {reporteSeleccionado.descripcion}
</div>

                <h5>Ubicación</h5>

                {ubicacionSeleccionada?.latitud && ubicacionSeleccionada?.longitud ? (
                  <div className="mb-3">
                    <p>
                      {ubicacionSeleccionada.direccion || "Sin dirección"}{" "}
                      {ubicacionSeleccionada.colonia ? `- ${ubicacionSeleccionada.colonia}` : ""}
                    </p>

                    <MapContainer
                      center={[Number(ubicacionSeleccionada.latitud), Number(ubicacionSeleccionada.longitud)]}
                      zoom={16}
                      style={{ height: "300px", width: "100%" }}
                    >
                      <TileLayer
                        attribution="OpenStreetMap"
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />
                      <Marker position={[Number(ubicacionSeleccionada.latitud), Number(ubicacionSeleccionada.longitud)]}>
                        <Popup>
                          {ubicacionSeleccionada.direccion || "Ubicación del reporte"}
                        </Popup>
                      </Marker>
                    </MapContainer>
</div>
                ) : (
                  <div className="alert alert-secondary">
                    No hay ubicación disponible para este reporte.
                  </div>
                )}

                <h5>Evidencias</h5>

                {reporteSeleccionado.evidenciaRutas?.length > 0 ? (
                  <div className="d-flex flex-wrap gap-3 mb-3">
                    {reporteSeleccionado.evidenciaRutas.map((ruta, index) => (
                      <div key={index} className="border rounded p-2" style={{ width: "220px" }}>
                        <img
                          src={ruta.startsWith("http") ? ruta : `http://localhost:8082${ruta}`}
                          alt={`Evidencia ${index + 1}`}
                          className="img-thumbnail mb-2"
                          style={{ width: "100%", height: "140px", objectFit: "cover" }}
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                        <small className="d-block text-break">{ruta}</small>
</div>
                    ))}
</div>
                ) : (
                  <div className="alert alert-warning">
                    Este reporte no tiene evidencias disponibles.
</div>
                )}

                <hr />

                <div className="row">
                  <div className="col-md-6">
                    <h5>Rechazar / cerrar reporte</h5>

                    <select className="form-control mb-2" value={cierre.motivoId} onChange={(e) => setCierre({ motivoId: e.target.value })}>
                      <option value="">Selecciona motivo de cierre</option>
                      {motivosCierre.map((m) => (
                        <option key={m.id} value={m.id}>{m.descripcion}</option>
                      ))}
                    </select>

                    <button className="btn btn-danger w-100" onClick={cerrarReporte}>
                      Rechazar / cerrar reporte
                    </button>
</div>

                  <div className="col-md-6">
                    <h5>Validar como incidencia</h5>

                    <input
                      className="form-control mb-2"
                      placeholder="Tipo incidencia ID"
                      value={validacion.tipoIncidenciaId}
                      onChange={(e) => setValidacion({ ...validacion, tipoIncidenciaId: e.target.value })}
                    />

                    <select
                      className="form-control mb-2"
                      value={validacion.departamentoId}
                      onChange={(e) => setValidacion({ ...validacion, departamentoId: e.target.value })}
                    >
                      <option value="">Selecciona departamento</option>
                      {departamentos.map((d) => (
                        <option key={d.id} value={d.id}>{d.nombre}</option>
                      ))}
                    </select>

                    <button className="btn btn-success w-100" onClick={validarComoIncidencia}>
                      Validar y convertir en incidencia
                    </button>
</div>
</div>
</div>

              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setReporteSeleccionado(null)}>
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

export default ModeracionReportes;
