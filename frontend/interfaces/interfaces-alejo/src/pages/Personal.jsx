import { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";

function Personal() {
  const [personal, setPersonal] = useState([]);
  const [departamentos, setDepartamentos] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [pagina, setPagina] = useState(1);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editandoId, setEditandoId] = useState(null);

  const porPagina = 15;

  const [form, setForm] = useState({
    nombre: "",
    puesto: "",
    departamentoId: "",
    disponible: true
  });

  const activo = (p) => {
    return (
      p.disponible === undefined ||
      p.disponible === true ||
      p.disponible === 1 ||
      p.disponible === "1" ||
      p.disponible === "true" ||
      p.disponible === "0x01"
    );
  };

  const cargar = async () => {
    try {
      setCargando(true);

      const resPersonal = await axios.get("http://localhost:8083/gestion/personal");
      const resDepartamentos = await axios.get("http://localhost:8083/gestion/departamentos");

      const ordenados = [...resPersonal.data].sort((a, b) => {
        const activoA = activo(a);
        const activoB = activo(b);

        if (activoA && !activoB) return -1;
        if (!activoA && activoB) return 1;

        return Number(a.id) - Number(b.id);
      });

      setPersonal(ordenados);
      setDepartamentos(resDepartamentos.data);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const nombreDepartamento = (id) => {
    const d = departamentos.find((dep) => Number(dep.id) === Number(id));
    return d?.nombre || "Sin departamento";
  };

  const cambiar = (e) => {
    const { name, value, type, checked } = e.target;

    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value
    });
  };

  const abrirCrear = () => {
    setEditandoId(null);
    setForm({
      nombre: "",
      puesto: "",
      departamentoId: "",
      disponible: true
    });
    setModalAbierto(true);
  };

  const abrirEditar = (p) => {
    if (!activo(p)) {
      Swal.fire({
        icon: "warning",
        title: "Empleado inactivo",
        text: "No se puede modificar un empleado dado de baja."
      });
      return;
    }

    setEditandoId(p.id);
    setForm({
      nombre: p.nombre || "",
      puesto: p.puesto || "",
      departamentoId: p.departamentoId || "",
      disponible: activo(p)
    });
    setModalAbierto(true);
  };

  const guardar = async (e) => {
    e.preventDefault();

    const data = {
      nombre: form.nombre,
      puesto: form.puesto,
      departamentoId: Number(form.departamentoId),
      disponible: form.disponible
    };

    if (editandoId) {
      await axios.put(`http://localhost:8083/gestion/personal/${editandoId}`, data);

      Swal.fire({
        icon: "success",
        title: "Empleado actualizado",
        timer: 1600,
        showConfirmButton: false
      });
    } else {
      await axios.post("http://localhost:8083/gestion/personal", data);

      Swal.fire({
        icon: "success",
        title: "Empleado agregado",
        timer: 1600,
        showConfirmButton: false
      });
    }

    setModalAbierto(false);
    cargar();
  };

  const bajaLogica = async (p) => {
    if (!activo(p)) {
      Swal.fire({
        icon: "info",
        title: "Empleado inactivo",
        text: "Este empleado ya está dado de baja."
      });
      return;
    }

    const confirmar = await Swal.fire({
      title: "¿Dar de baja empleado?",
      text: `¿Seguro que deseas dar de baja a ${p.nombre}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, dar de baja",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#dc3545"
    });

    if (!confirmar.isConfirmed) return;

    await axios.put(`http://localhost:8083/gestion/personal/${p.id}`, {
      nombre: p.nombre,
      puesto: p.puesto,
      departamentoId: p.departamentoId,
      disponible: false
    });

    Swal.fire({
      icon: "success",
      title: "Empleado dado de baja",
      timer: 1600,
      showConfirmButton: false
    });

    cargar();
  };

  const filtrados = personal.filter((p) => {
    const texto = busqueda.toLowerCase();

    return (
      !texto ||
      String(p.nombre || "").toLowerCase().includes(texto) ||
      String(p.puesto || "").toLowerCase().includes(texto) ||
      nombreDepartamento(p.departamentoId).toLowerCase().includes(texto) ||
      (activo(p) ? "activo disponible" : "inactivo baja").includes(texto)
    );
  });

  const totalPaginas = Math.ceil(filtrados.length / porPagina) || 1;

  const personalPagina = filtrados.slice(
    (pagina - 1) * porPagina,
    pagina * porPagina
  );

  return (
    <div>
      <h2>Personal</h2>

      <div className="d-flex justify-content-between align-items-center mb-3">
        <input
          className="form-control me-2"
          placeholder="Buscar por nombre, puesto, departamento o estado"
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
          <div className="mt-2">Cargando personal...</div>
        </div>
      )}

      {!cargando && (
        <>
          <table className="table table-bordered table-striped">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Puesto</th>
                <th>Departamento</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {personalPagina.map((p) => (
                <tr key={p.id} className={!activo(p) ? "table-secondary" : ""}>
                  <td>{p.nombre}</td>
                  <td>{p.puesto}</td>
                  <td>{nombreDepartamento(p.departamentoId)}</td>
                  <td>
                    {activo(p) ? (
                      <span className="badge bg-success">DISPONIBLE</span>
                    ) : (
                      <span className="badge bg-secondary">DADO DE BAJA</span>
                    )}
                  </td>
                  <td>
                    {activo(p) ? (
                      <>
                        <button
                          className="btn btn-warning btn-sm me-2"
                          onClick={() => abrirEditar(p)}
                        >
                          Modificar
                        </button>

                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => bajaLogica(p)}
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
              No hay empleados que coincidan con la búsqueda.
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
                  {editandoId ? "Modificar empleado" : "Agregar empleado"}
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

                  <input
                    className="form-control mb-2"
                    name="puesto"
                    placeholder="Puesto"
                    value={form.puesto}
                    onChange={cambiar}
                    required
                  />

                  <select
                    className="form-control mb-2"
                    name="departamentoId"
                    value={form.departamentoId}
                    onChange={cambiar}
                    required
                  >
                    <option value="">Selecciona departamento</option>
                    {departamentos.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.nombre}
                      </option>
                    ))}
                  </select>

                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      name="disponible"
                      checked={form.disponible}
                      onChange={cambiar}
                      id="disponible"
                    />

                    <label className="form-check-label" htmlFor="disponible">
                      Disponible
                    </label>
                  </div>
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
                    {editandoId ? "Guardar cambios" : "Agregar empleado"}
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

export default Personal;
