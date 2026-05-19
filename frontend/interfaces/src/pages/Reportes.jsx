import { useEffect, useState } from "react";
import api from "../services/api";

function Reportes() {
  const [reportes, setReportes] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [estadoFiltro, setEstadoFiltro] = useState("");
  const [fechaFiltro, setFechaFiltro] = useState("");
  const [detalle, setDetalle] = useState(null);
  const [editando, setEditando] = useState(null);
  const [pagina, setPagina] = useState(1);

  const porPagina = 15;

  const [form, setForm] = useState({
    descripcion: "",
    estado: ""
  });

const cargar = async () => {
  try {

    setCargando(true);

    const usuario = JSON.parse(localStorage.getItem("usuario"));

    const rol = usuario?.rol;
    const usuarioId = usuario?.usuarioId;

    let endpoint = "http://localhost:8080/reportes";

    // CIUDADANO
    if (rol === "ROLE_CIUDADANO") {
      endpoint = `http://localhost:8080/reportes/usuario/${usuarioId}`;
    }

    // VERIFICADOR
    else if (rol === "ROLE_VERIFICADOR") {
      endpoint = `http://localhost:8080/reportes/verificador/${usuarioId}`;
    }

    // RESPONSABLE
    else if (rol === "ROLE_RESPONSABLE") {
      endpoint = "http://localhost:8080/incidencias";
    }

    // ADMINISTRADOR
    else if (rol === "ROLE_ADMINISTRADOR") {
      endpoint = "http://localhost:8080/reportes";
    }

    const res = await api.get(endpoint);

    setReportes(res.data);

  } catch (error) {

    console.error(error);

    setReportes([]);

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

  const abrirModificar = (reporte) => {
    setEditando(reporte);
    setForm({
      descripcion: reporte.descripcion || "",
      estado: reporte.estado || ""
    });
  };

  const guardarCambios = async (e) => {
    e.preventDefault();

    await api.put(`http://localhost:8080/reportes/${editando.id}`, {
      ...editando,
      descripcion: form.descripcion,
      estado: form.estado
    });

    setEditando(null);
    cargar();
  };

  const reportesFiltrados = reportes.filter((r) => {
    const texto = busqueda.toLowerCase();

    const coincideTexto =
      !texto ||
      String(r.descripcion || "").toLowerCase().includes(texto) ||
      String(r.estado || "").toLowerCase().includes(texto);

    const coincideEstado =
      !estadoFiltro ||
      String(r.estado || "") === estadoFiltro;

    const coincideFecha =
      !fechaFiltro ||
      fechaInput(r.fecha || r.fechaCreacion) === fechaFiltro;

    return coincideTexto && coincideEstado && coincideFecha;
  });

  const totalPaginas = Math.ceil(reportesFiltrados.length / porPagina) || 1;

  const reportesPagina = reportesFiltrados.slice(
    (pagina - 1) * porPagina,
    pagina * porPagina
  );

  const estados = [...new Set(reportes.map((r) => r.estado).filter(Boolean))];

  return (
    <div>
      <h2>Reportes</h2>

      <div className="card card-body mb-3">
        <h5>Filtros</h5>

        <div className="row">
          <div className="col-md-5 mb-2">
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

          <div className="col-md-3 mb-2">
            <input
              className="form-control"
              type="date"
              value={fechaFiltro}
              onChange={(e) => {
                setPagina(1);
                setFechaFiltro(e.target.value);
              }}
            />
</div>
</div>

        <button
          className="btn btn-outline-secondary btn-sm"
          onClick={() => {
            setPagina(1);
            setBusqueda("");
            setEstadoFiltro("");
            setFechaFiltro("");
          }}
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
                  <td>{r.estado || "SIN_ESTADO"}</td>
                  <td>{formatearFecha(r.fecha || r.fechaCreacion)}</td>
                  <td className="d-flex gap-2">
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => setDetalle(r)}
                    >
                      Ver detalles
                    </button>

                    <button
                      className="btn btn-warning btn-sm"
                      onClick={() => abrirModificar(r)}
                    >
                      Modificar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {reportesFiltrados.length === 0 && (
            <div className="alert alert-info">
              No hay reportes que coincidan con los filtros.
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
        <div className="modal d-block" style={{ backgroundColor: "rgba(0,0,0,.6)" }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Detalle del reporte</h5>
                <button className="btn-close" onClick={() => setDetalle(null)}></button>
</div>

              <div className="modal-body">
                <p><strong>Descripción:</strong></p>
                <div className="border rounded p-3 mb-3 bg-light">
                  {detalle.descripcion}
</div>

                <p><strong>Estado:</strong> {detalle.estado || "SIN_ESTADO"}</p>
                <p><strong>Fecha:</strong> {formatearFecha(detalle.fecha || detalle.fechaCreacion)}</p>

                {detalle.fechaCierre && (
                  <p><strong>Fecha de cierre:</strong> {formatearFecha(detalle.fechaCierre)}</p>
                )}

                {detalle.idMotivoCierre && (
                  <p><strong>Motivo cierre ID:</strong> {detalle.idMotivoCierre}</p>
                )}

                {detalle.evidenciaRutas?.length > 0 && (
                  <>
                    <h5>Evidencias</h5>
                    <div className="d-flex flex-wrap gap-3">
                      {detalle.evidenciaRutas.map((ruta, index) => (
                        <div key={index} className="border rounded p-2" style={{ width: "220px" }}>
                          <img
                            src={ruta.startsWith("http") ? ruta : `http://localhost:8080${ruta}`}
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
</>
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

      {editando && (
        <div className="modal d-block" style={{ backgroundColor: "rgba(0,0,0,.6)" }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Modificar reporte</h5>
                <button className="btn-close" onClick={() => setEditando(null)}></button>
</div>

              <form onSubmit={guardarCambios}>
                <div className="modal-body">
                  <label className="form-label">Descripción</label>
                  <textarea
                    className="form-control mb-3"
                    value={form.descripcion}
                    onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                    required
                  />

                  <label className="form-label">Estado</label>
                  <select
                    className="form-control"
                    value={form.estado}
                    onChange={(e) => setForm({ ...form, estado: e.target.value })}
                  >
                    <option value="">SIN_ESTADO</option>
                    <option value="REPORTADO">REPORTADO</option>
                    <option value="EN_REVISION">EN_REVISION</option>
                    <option value="EN_PROCESO">EN_PROCESO</option>
                    <option value="CERRADO">CERRADO</option>
                  </select>
</div>

                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setEditando(null)}
                  >
                    Cancelar
                  </button>

                  <button className="btn btn-primary">
                    Guardar cambios
                  </button>
</div>
              </form>
</div>
</div>
</div>
      )}
</div>
  );
}

export default Reportes;
