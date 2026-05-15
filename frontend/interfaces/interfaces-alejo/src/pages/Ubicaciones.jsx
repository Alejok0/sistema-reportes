import { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

function Ubicaciones() {
  const [ubicaciones, setUbicaciones] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [pagina, setPagina] = useState(1);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [detalle, setDetalle] = useState(null);

  const porPagina = 15;

  const [form, setForm] = useState({
    latitud: "",
    longitud: "",
    direccion: "",
    colonia: "",
    ciudad: ""
  });

  const activo = (u) => {
    return (
      u.estado === undefined ||
      u.estado === true ||
      u.estado === 1 ||
      u.estado === "1" ||
      u.estado === "0x01"
    );
  };

  const cargar = async () => {
    try {
      setCargando(true);

      const res = await axios.get("http://localhost:8084/ubicaciones");

      const ordenadas = [...res.data].sort((a, b) => {
        const activoA = activo(a);
        const activoB = activo(b);

        if (activoA && !activoB) return -1;
        if (!activoA && activoB) return 1;

        return Number(a.id) - Number(b.id);
      });

      setUbicaciones(ordenadas);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const cambiar = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const abrirCrear = () => {
    setEditandoId(null);
    setForm({
      latitud: "",
      longitud: "",
      direccion: "",
      colonia: "",
      ciudad: ""
    });
    setModalAbierto(true);
  };

  const abrirEditar = (u) => {
    if (!activo(u)) {
      Swal.fire({
        icon: "warning",
        title: "Ubicación inactiva",
        text: "No se puede modificar una ubicación dada de baja."
      });
      return;
    }

    setEditandoId(u.id);
    setForm({
      latitud: u.latitud || "",
      longitud: u.longitud || "",
      direccion: u.direccion || "",
      colonia: u.colonia || "",
      ciudad: u.ciudad || ""
    });
    setModalAbierto(true);
  };

  const guardar = async (e) => {
    e.preventDefault();

    const data = {
      latitud: Number(form.latitud),
      longitud: Number(form.longitud),
      direccion: form.direccion,
      colonia: form.colonia,
      ciudad: form.ciudad,
      estado: true
    };

    if (editandoId) {
      await axios.put(`http://localhost:8084/ubicaciones/${editandoId}`, data);

      Swal.fire({
        icon: "success",
        title: "Ubicación actualizada",
        timer: 1600,
        showConfirmButton: false
      });
    } else {
      await axios.post("http://localhost:8084/ubicaciones", data);

      Swal.fire({
        icon: "success",
        title: "Ubicación agregada",
        timer: 1600,
        showConfirmButton: false
      });
    }

    setModalAbierto(false);
    cargar();
  };

  const bajaLogica = async (u) => {
    if (!activo(u)) {
      Swal.fire({
        icon: "info",
        title: "Ubicación inactiva",
        text: "Esta ubicación ya está dada de baja."
      });
      return;
    }

    const confirmar = await Swal.fire({
      title: "¿Dar de baja ubicación?",
      text: `¿Seguro que deseas dar de baja la ubicación ${u.direccion || u.id}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, dar de baja",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#dc3545"
    });

    if (!confirmar.isConfirmed) return;

    await axios.put(`http://localhost:8084/ubicaciones/${u.id}`, {
      ...u,
      estado: false
    });

    Swal.fire({
      icon: "success",
      title: "Ubicación dada de baja",
      timer: 1600,
      showConfirmButton: false
    });

    cargar();
  };

  const filtradas = ubicaciones.filter((u) => {
    const texto = busqueda.toLowerCase();

    return (
      !texto ||
      String(u.direccion || "").toLowerCase().includes(texto) ||
      String(u.colonia || "").toLowerCase().includes(texto) ||
      String(u.ciudad || "").toLowerCase().includes(texto) ||
      String(u.latitud || "").toLowerCase().includes(texto) ||
      String(u.longitud || "").toLowerCase().includes(texto) ||
      (activo(u) ? "activo" : "inactivo").includes(texto)
    );
  });

  const totalPaginas = Math.ceil(filtradas.length / porPagina) || 1;

  const ubicacionesPagina = filtradas.slice(
    (pagina - 1) * porPagina,
    pagina * porPagina
  );

  return (
    <div>
      <h2>Ubicaciones</h2>

      <div className="d-flex justify-content-between align-items-center mb-3">
        <input
          className="form-control me-2"
          placeholder="Buscar por dirección, colonia, ciudad o coordenadas"
          value={busqueda}
          onChange={(e) => {
            setPagina(1);
            setBusqueda(e.target.value);
          }}
        />

        <button className="btn btn-primary" onClick={abrirCrear}>
          Agregar
        </button>
      </div>

      {cargando && (
        <div className="text-center my-4">
          <div className="spinner-border text-primary" role="status"></div>
          <div className="mt-2">Cargando ubicaciones...</div>
        </div>
      )}

      {!cargando && (
        <>
          <table className="table table-bordered table-striped">
            <thead>
              <tr>
                <th>Dirección</th>
                <th>Colonia</th>
                <th>Ciudad</th>
                <th>Coordenadas</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {ubicacionesPagina.map((u) => (
                <tr key={u.id} className={!activo(u) ? "table-secondary" : ""}>
                  <td>{u.direccion}</td>
                  <td>{u.colonia}</td>
                  <td>{u.ciudad}</td>
                  <td>{u.latitud}, {u.longitud}</td>
                  <td>
                    {activo(u) ? (
                      <span className="badge bg-success">ACTIVA</span>
                    ) : (
                      <span className="badge bg-secondary">INACTIVA</span>
                    )}
                  </td>
                  <td>
                    <button
                      className="btn btn-primary btn-sm me-2"
                      onClick={() => setDetalle(u)}
                    >
                      Ver detalles
                    </button>

                    {activo(u) ? (
                      <>
                        <button
                          className="btn btn-warning btn-sm me-2"
                          onClick={() => abrirEditar(u)}
                        >
                          Modificar
                        </button>

                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => bajaLogica(u)}
                        >
                          Dar de baja
                        </button>
                      </>
                    ) : (
                      <span className="badge bg-dark">NO MODIFICABLE</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filtradas.length === 0 && (
            <div className="alert alert-info">
              No hay ubicaciones que coincidan con la búsqueda.
            </div>
          )}

          {filtradas.length > 0 && (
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

      {modalAbierto && (
        <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.6)" }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  {editandoId ? "Modificar ubicación" : "Agregar ubicación"}
                </h5>

                <button className="btn-close" onClick={() => setModalAbierto(false)}></button>
              </div>

              <form onSubmit={guardar}>
                <div className="modal-body">
                  <div className="row">
                    <div className="col-md-6">
                      <input
                        className="form-control mb-2"
                        name="latitud"
                        placeholder="Latitud"
                        value={form.latitud}
                        onChange={cambiar}
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <input
                        className="form-control mb-2"
                        name="longitud"
                        placeholder="Longitud"
                        value={form.longitud}
                        onChange={cambiar}
                        required
                      />
                    </div>
                  </div>

                  <input
                    className="form-control mb-2"
                    name="direccion"
                    placeholder="Dirección"
                    value={form.direccion}
                    onChange={cambiar}
                    required
                  />

                  <input
                    className="form-control mb-2"
                    name="colonia"
                    placeholder="Colonia"
                    value={form.colonia}
                    onChange={cambiar}
                    required
                  />

                  <input
                    className="form-control mb-2"
                    name="ciudad"
                    placeholder="Ciudad"
                    value={form.ciudad}
                    onChange={cambiar}
                    required
                  />
                </div>

                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setModalAbierto(false)}>
                    Cancelar
                  </button>

                  <button className="btn btn-primary">
                    {editandoId ? "Guardar cambios" : "Agregar ubicación"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {detalle && (
        <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.6)" }}>
          <div className="modal-dialog modal-xl modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Detalle de ubicación</h5>
                <button className="btn-close" onClick={() => setDetalle(null)}></button>
              </div>

              <div className="modal-body">
                <p><strong>Dirección:</strong> {detalle.direccion}</p>
                <p><strong>Colonia:</strong> {detalle.colonia}</p>
                <p><strong>Ciudad:</strong> {detalle.ciudad}</p>
                <p><strong>Coordenadas:</strong> {detalle.latitud}, {detalle.longitud}</p>

                {detalle.latitud && detalle.longitud ? (
                  <MapContainer
                    center={[Number(detalle.latitud), Number(detalle.longitud)]}
                    zoom={16}
                    style={{ height: "380px", width: "100%" }}
                  >
                    <TileLayer
                      attribution="OpenStreetMap"
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    <Marker position={[Number(detalle.latitud), Number(detalle.longitud)]}>
                      <Popup>{detalle.direccion || "Ubicación"}</Popup>
                    </Marker>
                  </MapContainer>
                ) : (
                  <div className="alert alert-warning">
                    Esta ubicación no tiene coordenadas válidas.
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

export default Ubicaciones;
