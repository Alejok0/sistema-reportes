import { useEffect, useState } from "react";
import api from "../services/api";
import Swal from "sweetalert2";

function Departamentos() {
  const [departamentos, setDepartamentos] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [pagina, setPagina] = useState(1);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editandoId, setEditandoId] = useState(null);

  const porPagina = 15;

  const [form, setForm] = useState({
    nombre: "",
    descripcion: ""
  });

  const activo = (d) => {
    return (
      d.estado === undefined ||
      d.estado === true ||
      d.estado === 1 ||
      d.estado === "1" ||
      d.estado === "0x01"
    );
  };

  const cargar = async () => {
    try {
      setCargando(true);

      const res = await api.get("http://localhost:8080/gestion/departamentos");

      const ordenados = [...res.data].sort((a, b) => {
        const activoA = activo(a);
        const activoB = activo(b);

        if (activoA && !activoB) return -1;
        if (!activoA && activoB) return 1;

        return Number(a.id) - Number(b.id);
      });

      setDepartamentos(ordenados);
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
      nombre: "",
      descripcion: ""
    });
    setModalAbierto(true);
  };

  const abrirEditar = (d) => {
    if (!activo(d)) {
      Swal.fire({
        icon: "warning",
        title: "Departamento inactivo",
        text: "No se puede modificar un departamento dado de baja."
      });
      return;
    }

    setEditandoId(d.id);
    setForm({
      nombre: d.nombre || "",
      descripcion: d.descripcion || ""
    });
    setModalAbierto(true);
  };

  const guardar = async (e) => {
    e.preventDefault();

    const data = {
      nombre: form.nombre,
      descripcion: form.descripcion,
      estado: true
    };

    if (editandoId) {
      await api.put(`http://localhost:8080/gestion/departamentos/${editandoId}`, data);

      Swal.fire({
        icon: "success",
        title: "Departamento actualizado",
        timer: 1600,
        showConfirmButton: false
      });
    } else {
      await api.post("http://localhost:8080/gestion/departamentos", data);

      Swal.fire({
        icon: "success",
        title: "Departamento creado",
        timer: 1600,
        showConfirmButton: false
      });
    }

    setModalAbierto(false);
    cargar();
  };

  const bajaLogica = async (d) => {
    if (!activo(d)) {
      Swal.fire({
        icon: "info",
        title: "Departamento inactivo",
        text: "Este departamento ya está dado de baja."
      });
      return;
    }

    const confirmar = await Swal.fire({
      title: "¿Dar de baja departamento?",
      text: `¿Seguro que deseas dar de baja ${d.nombre}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, dar de baja",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#dc3545"
    });

    if (!confirmar.isConfirmed) return;

    await api.put(`http://localhost:8080/gestion/departamentos/${d.id}`, {
      ...d,
      estado: false
    });

    Swal.fire({
      icon: "success",
      title: "Departamento dado de baja",
      timer: 1600,
      showConfirmButton: false
    });

    cargar();
  };

  const filtrados = departamentos.filter((d) => {
    const texto = busqueda.toLowerCase();

    return (
      !texto ||
      String(d.nombre || "").toLowerCase().includes(texto) ||
      String(d.descripcion || "").toLowerCase().includes(texto) ||
      (activo(d) ? "activo" : "inactivo").includes(texto)
    );
  });

  const totalPaginas = Math.ceil(filtrados.length / porPagina) || 1;

  const departamentosPagina = filtrados.slice(
    (pagina - 1) * porPagina,
    pagina * porPagina
  );

  return (
    <div>
      <h2>Departamentos</h2>

      <div className="d-flex justify-content-between align-items-center mb-3">
        <input
          className="form-control me-2"
          placeholder="Buscar por nombre, descripción o estado"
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
          <div className="mt-2">Cargando departamentos...</div>
        </div>
      )}

      {!cargando && (
        <>
          <table className="table table-bordered table-striped">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Descripción</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {departamentosPagina.map((d) => (
                <tr key={d.id} className={!activo(d) ? "table-secondary" : ""}>
                  <td>{d.nombre}</td>
                  <td>{d.descripcion}</td>
                  <td>
                    {activo(d) ? (
                      <span className="badge bg-success">ACTIVO</span>
                    ) : (
                      <span className="badge bg-secondary">INACTIVO</span>
                    )}
                  </td>
                  <td>
                    {activo(d) ? (
                      <>
                        <button
                          className="btn btn-warning btn-sm me-2"
                          onClick={() => abrirEditar(d)}
                        >
                          Modificar
                        </button>

                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => bajaLogica(d)}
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

          {filtrados.length === 0 && (
            <div className="alert alert-info">
              No hay departamentos que coincidan con la búsqueda.
            </div>
          )}

          {filtrados.length > 0 && (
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
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
        >
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">
                  {editandoId ? "Modificar departamento" : "Agregar departamento"}
                </h5>

                <button
                  className="btn-close"
                  onClick={() => setModalAbierto(false)}
                ></button>
              </div>

              <form onSubmit={guardar}>
                <div className="modal-body">
                  <input
                    className="form-control mb-2"
                    name="nombre"
                    placeholder="Nombre"
                    value={form.nombre}
                    onChange={cambiar}
                    required
                  />

                  <textarea
                    className="form-control"
                    name="descripcion"
                    placeholder="Descripción"
                    value={form.descripcion}
                    onChange={cambiar}
                    required
                  />
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setModalAbierto(false)}
                  >
                    Cancelar
                  </button>

                  <button className="btn btn-primary">
                    {editandoId ? "Guardar cambios" : "Crear departamento"}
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

export default Departamentos;
