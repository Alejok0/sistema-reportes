import { useEffect, useState } from "react";
import api from "../services/api";
import Swal from "sweetalert2";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

function ModeracionReportes() {
  const confirmar = async (titulo, texto, boton) => {
    const res = await Swal.fire({
      title: titulo,
      text: texto,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: boton,
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#198754",
      cancelButtonColor: "#6c757d"
    });

    return res.isConfirmed;
  };

  const [reportes, setReportes] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [ubicaciones, setUbicaciones] = useState([]);
  const [departamentos, setDepartamentos] = useState([]);
  const [motivosCierre, setMotivosCierre] = useState([]);

  const [reporteSeleccionado, setReporteSeleccionado] = useState(null);
  const [incidenciasCercanas, setIncidenciasCercanas] = useState([]);

  const [cargando, setCargando] = useState(false);
  const [cargandoIncidencias, setCargandoIncidencias] = useState(false);
  const [pagina, setPagina] = useState(1);
  const [mensaje, setMensaje] = useState(null);
  const [radioBusqueda, setRadioBusqueda] = useState(150);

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

    const usuario = JSON.parse(localStorage.getItem("usuario"));
    const rol = usuario?.rol;
    const usuarioId = usuario?.usuarioId;

    let endpointReportes = "http://localhost:8080/reportes";

    if (rol === "ROLE_VERIFICADOR") {
      endpointReportes = "http://localhost:8080/reportes";
    }

    const [
      resReportes,
      resMotivos,
      resDepartamentos,
      resUbicaciones
    ] = await Promise.all([
      api.get(endpointReportes),
      api.get("http://localhost:8080/reportes/motivos-cierre"),
      api.get("http://localhost:8080/gestion/departamentos"),
      api.get("http://localhost:8080/ubicaciones")
    ]);

    let resUsuarios = { data: [] };

    if (rol === "ROLE_ADMINISTRADOR") {
      resUsuarios = await api.get("http://localhost:8080/usuarios");
    }

    const reportesPendientes = resReportes.data.filter((r) => {
      const estado = String(r.estado || "").toUpperCase();
      return estado !== "VALIDADO" && estado !== "CERRADO" && estado !== "FINALIZADO";
    });

    const ordenados = [...reportesPendientes].sort((a, b) => {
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
  return usuario?.nombre || `Usuario #${usuarioId}`;
};

  const nombreDepartamento = (departamentoId) => {
    const dep = departamentos.find((d) => Number(d.id) === Number(departamentoId));
    return dep?.nombre || `Departamento #${departamentoId || "N/A"}`;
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

  const badgeEstado = (estado) => {
    const e = String(estado || "").toUpperCase();

    if (e === "REPORTADO") return "badge bg-secondary";
    if (e === "REVISANDO") return "badge bg-warning text-dark";
    if (e === "EN_PROCESO") return "badge bg-primary";
    if (e === "CERRADO") return "badge bg-dark";
    if (e === "RECHAZADO") return "badge bg-danger";
    if (e === "RESUELTO") return "badge bg-success";

    return "badge bg-secondary";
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

  const estadosUnicos = [...new Set(reportes.map((r) => r.estado || "SIN_ESTADO"))];

  const buscarIncidenciasCercanas = async (reporteId, radio = radioBusqueda) => {
    try {
      setCargandoIncidencias(true);

      const res = await api.get(
        `http://localhost:8080/reportes/${reporteId}/incidencias-cercanas?radioMetros=${radio}`
      );

      const ordenadas = [...(res.data || [])].sort((a, b) => {
        return Number(a.distanciaMetros || 0) - Number(b.distanciaMetros || 0);
      });

      setIncidenciasCercanas(ordenadas);
    } finally {
      setCargandoIncidencias(false);
    }
  };

  const cambiarEstado = async (reporteId, estado) => {
    await api.put(`http://localhost:8080/reportes/${reporteId}/estado`, {
      nuevoEstado: estado,
      usuarioId: 1
    });
  };

  const revisar = async (reporte) => {
    try {
      await cambiarEstado(reporte.id, "REVISANDO");

      const resDetalle = await api.get(`http://localhost:8080/reportes/${reporte.id}`);

      const detalle = {
        ...resDetalle.data,
        estado: "REVISANDO",
        evidenciaRutas: resDetalle.data.evidenciaRutas || []
      };

      setReporteSeleccionado(detalle);
      await buscarIncidenciasCercanas(reporte.id, radioBusqueda);
      cargar();
    } catch (error) {
      console.error(error);
      mostrarMensaje("No se pudo abrir el reporte", "danger");
    }
  };

  const cerrarReporte = async () => {
    if (!cierre.motivoId) {
      mostrarMensaje("Selecciona un motivo de cierre", "warning");
      return;
    }

    await api.put(`http://localhost:8080/reportes/${reporteSeleccionado.id}/cerrar`, {
      motivoId: Number(cierre.motivoId),
      usuarioId: 1
    });

    mostrarMensaje("Reporte cerrado/rechazado correctamente");
    setReporteSeleccionado(null);
    setIncidenciasCercanas([]);
    setCierre({ motivoId: "" });
    cargar();
  };

const validarComoIncidencia = async () => {
  if (!validacion.tipoIncidenciaId || !validacion.departamentoId) {
    mostrarMensaje("Selecciona tipo de incidencia y departamento", "warning");
    return;
  }

  const hayCercanas = incidenciasCercanas.length > 0;

  const mensajeConfirmacion = hayCercanas
    ? "Hay incidencias cercanas. ¿Seguro que quieres crear una incidencia NUEVA en lugar de anexar este reporte a una existente?"
    : "¿Seguro que quieres validar este reporte como una nueva incidencia?";

  const confirmar = window.confirm(mensajeConfirmacion);

  if (!confirmar) {
    return;
  }

  await api.put(`http://localhost:8080/reportes/${reporteSeleccionado.id}/validar`, {
    tipoIncidenciaId: Number(validacion.tipoIncidenciaId),
    departamentoId: Number(validacion.departamentoId),
    usuarioId: 1,
    nuevoEstado: "EN_PROCESO"
  });

  mostrarMensaje("Reporte validado como nueva incidencia");
  setReporteSeleccionado(null);
  setIncidenciasCercanas([]);
  setValidacion({ tipoIncidenciaId: "", departamentoId: "" });
  cargar();
};

const anexarAIncidencia = async (incidenciaId) => {
  const confirmar = window.confirm(
    `¿Seguro que quieres anexar este reporte a la incidencia #${incidenciaId}?`
  );

  if (!confirmar) {
    return;
  }

  await api.put(
    `http://localhost:8080/reportes/${reporteSeleccionado.id}/anexar-incidencia/${incidenciaId}`
  );

  mostrarMensaje("Reporte anexado a la incidencia correctamente");
  setReporteSeleccionado(null);
  setIncidenciasCercanas([]);
  cargar();
};

  const cerrarModal = () => {
    setReporteSeleccionado(null);
    setIncidenciasCercanas([]);
    setValidacion({ tipoIncidenciaId: "", departamentoId: "" });
    setCierre({ motivoId: "" });
  };

  const ubicacionSeleccionada = reporteSeleccionado
    ? ubicacionReporte(reporteSeleccionado.ubicacionId)
    : null;

  return (
    <div>
      {mensaje && (
        <div
          className={`alert alert-${mensaje.tipo} position-fixed top-0 end-0 m-3 shadow`}
          style={{ zIndex: 9999 }}
        >
          {mensaje.texto}
        </div>
      )}

      <h2>Moderación de reportes</h2>

      <p className="text-muted">
        Panel para revisar reportes ciudadanos, buscar incidencias cercanas, anexar reportes o validar nuevas incidencias.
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
                  <td>
                    <span className={badgeEstado(r.estado)}>
                      {r.estado || "SIN_ESTADO"}
                    </span>
                  </td>
                  <td>{formatearFecha(r.fecha)}</td>
                  <td>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => revisar(r)}
                    >
                      Revisar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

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
        </>
      )}

      {reporteSeleccionado && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
        >
          <div className="modal-dialog modal-xl modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Inspección del reporte</h5>
                <button className="btn-close" onClick={cerrarModal}></button>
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
                      {ubicacionSeleccionada.colonia
                        ? `- ${ubicacionSeleccionada.colonia}`
                        : ""}
                    </p>

                    <MapContainer
                      center={[
                        Number(ubicacionSeleccionada.latitud),
                        Number(ubicacionSeleccionada.longitud)
                      ]}
                      zoom={16}
                      style={{ height: "300px", width: "100%" }}
                    >
                      <TileLayer
                        attribution="OpenStreetMap"
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />
                      <Marker
                        position={[
                          Number(ubicacionSeleccionada.latitud),
                          Number(ubicacionSeleccionada.longitud)
                        ]}
                      >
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
                      <div
                        key={index}
                        className="border rounded p-2"
                        style={{ width: "220px" }}
                      >
                        <img
                          src={ruta.startsWith("http") ? ruta : `http://localhost:8080${ruta}`}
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
                  <div className="alert alert-warning">
                    Este reporte no tiene evidencias disponibles.
                  </div>
                )}

                <hr />

                <h5>Incidencias cercanas</h5>

                <div className="card card-body mb-3">
                  <label className="form-label">
                    Radio de búsqueda
                  </label>

                  <select
                    className="form-control"
                    value={radioBusqueda}
                    onChange={async (e) => {
                      const nuevoRadio = Number(e.target.value);
                      setRadioBusqueda(nuevoRadio);
                      await buscarIncidenciasCercanas(reporteSeleccionado.id, nuevoRadio);
                    }}
                  >
                    <option value={50}>50 metros</option>
                    <option value={100}>100 metros</option>
                    <option value={150}>150 metros</option>
                    <option value={300}>300 metros</option>
                    <option value={500}>500 metros</option>
                  </select>
                </div>

                {incidenciasCercanas.length > 0 && (
                  <div className="alert alert-warning">
                    Hay incidencias cercanas. Si es el mismo problema, anexa este reporte.
                    Si es otro problema cercano, valídalo como una nueva incidencia.
                  </div>
                )}

                {cargandoIncidencias ? (
                  <div className="alert alert-info">
                    Buscando incidencias cercanas...
                  </div>
                ) : incidenciasCercanas.length > 0 ? (
                  <div className="row mb-3">
                    {incidenciasCercanas.map((i) => (
                      <div className="col-md-6 mb-3" key={`${i.incidenciaId}-${i.reporteRelacionadoId}`}>
                        <div className="card h-100 shadow-sm">
                          <div className="card-body">
                            <div className="d-flex justify-content-between align-items-start mb-2">
                              <h6 className="card-title mb-0">
                                Incidencia #{i.incidenciaId}
                              </h6>

                              <span className={badgeEstado(i.estado)}>
                                {i.estado || "SIN_ESTADO"}
                              </span>
                            </div>

                            <p className="mb-1">
                              <strong>Distancia:</strong>{" "}
                              {Number(i.distanciaMetros || 0).toFixed(2)} m
                            </p>

                            <p className="mb-1">
                              <strong>Tipo:</strong>{" "}
                              {i.tipoIncidenciaId || "Sin tipo"}
                            </p>

                            <p className="mb-1">
                              <strong>Departamento:</strong>{" "}
                              {nombreDepartamento(i.departamentoId)}
                            </p>

                            <p className="mb-1">
                              <strong>Dirección:</strong>{" "}
                              {i.direccion || "Sin dirección"}
                            </p>

                            <p className="mb-1">
                              <strong>Colonia:</strong>{" "}
                              {i.colonia || "Sin colonia"}
                            </p>

                            <p className="mb-2">
                              <strong>Fecha:</strong>{" "}
                              {formatearFecha(i.fechaCreacion)}
                            </p>

                            <button
                              className="btn btn-outline-primary w-100 mb-2"
                              onClick={() => anexarAIncidencia(i.incidenciaId)}
                            >
                              Anexar este reporte a la incidencia #{i.incidenciaId}
                            </button>

                            {String(i.estado || "").toUpperCase() === "RESUELTO" && (
                              <small className="text-danger d-block">
                                Esta incidencia aparece como resuelta. Revisa bien antes de anexar.
                              </small>
                            )}

                            {String(i.estado || "").toUpperCase() === "CERRADO" && (
                              <small className="text-danger d-block">
                                Esta incidencia está cerrada. Normalmente conviene crear una nueva.
                              </small>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="alert alert-secondary">
                    No se encontraron incidencias cercanas. Puedes validar este reporte como una incidencia nueva.
                  </div>
                )}

                <hr />

                <div className="row">
                  <div className="col-md-6">
                    <h5>Rechazar / cerrar reporte</h5>

                    <select
                      className="form-control mb-2"
                      value={cierre.motivoId}
                      onChange={(e) => setCierre({ motivoId: e.target.value })}
                    >
                      <option value="">Selecciona motivo de cierre</option>
                      {motivosCierre.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.descripcion}
                        </option>
                      ))}
                    </select>

                    <button className="btn btn-danger w-100" onClick={cerrarReporte}>
                      Rechazar / cerrar reporte
                    </button>
                  </div>

                  <div className="col-md-6">
                    <h5>Validar como nueva incidencia</h5>

                    <input
                      className="form-control mb-2"
                      placeholder="Tipo incidencia ID"
                      value={validacion.tipoIncidenciaId}
                      onChange={(e) =>
                        setValidacion({
                          ...validacion,
                          tipoIncidenciaId: e.target.value
                        })
                      }
                    />

                    <select
                      className="form-control mb-2"
                      value={validacion.departamentoId}
                      onChange={(e) =>
                        setValidacion({
                          ...validacion,
                          departamentoId: e.target.value
                        })
                      }
                    >
                      <option value="">Selecciona departamento</option>
                      {departamentos.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.nombre}
                        </option>
                      ))}
                    </select>

                    {incidenciasCercanas.length > 0 && (
                      <div className="alert alert-light border">
                        Hay incidencias cercanas. Si ninguna corresponde al mismo problema,
                        puedes crear una incidencia nueva.
                      </div>
                    )}

                    <button className="btn btn-success w-100" onClick={validarComoIncidencia}>
                      Validar como nueva incidencia
                    </button>
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={cerrarModal}>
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
