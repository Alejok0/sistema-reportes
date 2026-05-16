import { useEffect, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";

function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [departamentos, setDepartamentos] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [pagina, setPagina] = useState(1);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editandoId, setEditandoId] = useState(null);

  const porPagina = 15;

  const [form, setForm] = useState({
    nombre: "",
    email: "",
    telefono: "",
    contrasena: "",
    rolId: 4,
    dependenciaId: ""
  });

  const cargar = async () => {
    try {
      setCargando(true);

      const resUsuarios = await axios.get("http://localhost:8080/usuarios");
      const resDepartamentos = await axios.get("http://localhost:8080/gestion/departamentos");

      const ordenados = [...resUsuarios.data].sort((a, b) => {
        const activoA = usuarioActivo(a);
        const activoB = usuarioActivo(b);

        if (activoA && !activoB) return -1;
        if (!activoA && activoB) return 1;

        return Number(a.id) - Number(b.id);
      });

      setUsuarios(ordenados);
      setDepartamentos(resDepartamentos.data);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const usuarioActivo = (usuario) => {
    return (
      usuario.estado === true ||
      usuario.estado === 1 ||
      usuario.estado === "1" ||
      usuario.estado === "0x01"
    );
  };

  const rolNombre = (rolId) => {
    const id = Number(rolId);

    if (id === 1) return "Administrador";
    if (id === 2) return "Empleado-verificador";
    if (id === 3) return "Empleado-responsable";
    if (id === 4) return "Ciudadano";
    if (id === 5) return "Trabajador";

    return "Sin rol";
  };

  const obtenerRolId = (u) => {
    if (u.rolId) return u.rolId;
    if (u.idRol) return u.idRol;

    const rol = String(u.rol || "").toLowerCase();

    if (rol.includes("administrador")) return 1;
    if (rol.includes("verificador")) return 2;
    if (rol.includes("responsable")) return 3;
    if (rol.includes("ciudadano")) return 4;
    if (rol.includes("trabajador")) return 5;

    return 4;
  };

  const dependenciaNombre = (id) => {
    if (!id) return "Ninguna";

    const d = departamentos.find((dep) => Number(dep.id) === Number(id));
    return d?.nombre || "Ninguna";
  };

  const usuariosFiltrados = usuarios.filter((u) => {
    const texto = busqueda.toLowerCase();

    return (
      !texto ||
      String(u.nombre || "").toLowerCase().includes(texto) ||
      String(u.email || "").toLowerCase().includes(texto) ||
      String(u.telefono || "").toLowerCase().includes(texto) ||
      rolNombre(obtenerRolId(u)).toLowerCase().includes(texto) ||
      dependenciaNombre(u.dependenciaId || u.departamentoId).toLowerCase().includes(texto)
    );
  });

  const totalPaginas = Math.ceil(usuariosFiltrados.length / porPagina) || 1;

  const usuariosPagina = usuariosFiltrados.slice(
    (pagina - 1) * porPagina,
    pagina * porPagina
  );

  const cambiar = (e) => {
    const { name, value } = e.target;

    if (name === "rolId" && Number(value) === 4) {
      setForm({
        ...form,
        rolId: value,
        dependenciaId: ""
      });
      return;
    }

    setForm({
      ...form,
      [name]: value
    });
  };

  const abrirCrear = () => {
    setEditandoId(null);
    setForm({
      nombre: "",
      email: "",
      telefono: "",
      contrasena: "",
      rolId: 4,
      dependenciaId: ""
    });
    setModalAbierto(true);
  };

  const abrirEditar = (usuario) => {
    if (!usuarioActivo(usuario)) {
      Swal.fire({
      icon: "warning",
      title: "Usuario bloqueado",
      text: "Los usuarios inactivos no pueden modificarse"
    });
      return;
    }

    const rolId = obtenerRolId(usuario);

    setEditandoId(usuario.id);
    setForm({
      nombre: usuario.nombre || "",
      email: usuario.email || "",
      telefono: usuario.telefono || "",
      contrasena: usuario.contrasena || "",
      rolId,
      dependenciaId: rolId === 4 ? "" : usuario.dependenciaId || usuario.departamentoId || ""
    });
    setModalAbierto(true);
  };

  const guardar = async (e) => {
    e.preventDefault();

    const data = {
      nombre: form.nombre,
      email: form.email,
      telefono: form.telefono,
      contrasena: form.contrasena,
      rolId: Number(form.rolId),
      dependenciaId: Number(form.rolId) === 4 ? null : Number(form.dependenciaId || 0) || null,
      departamentoId: Number(form.rolId) === 4 ? null : Number(form.dependenciaId || 0) || null,
      estado: true
    };

    if (editandoId) {
      await axios.put(`http://localhost:8080/usuarios/${editandoId}`, data);

      Swal.fire({
        icon: "success",
        title: "Usuario actualizado",
        timer: 1800,
        showConfirmButton: false
      });
    } else {
      await axios.post("http://localhost:8080/usuarios", data);

      Swal.fire({
        icon: "success",
        title: "Usuario creado",
        timer: 1800,
        showConfirmButton: false
      });
    }

    setModalAbierto(false);
    cargar();
  };

  const bajaLogica = async (usuario) => {
    if (!usuarioActivo(usuario)) {
      Swal.fire({
      icon: "info",
      title: "Usuario inactivo",
      text: "El usuario ya está dado de baja"
    });
      return;
    }

    const confirmar = await Swal.fire({
      title: "¿Dar de baja usuario?",
      text: `¿Seguro que deseas dar de baja a ${usuario.nombre}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sí, dar de baja",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#dc3545"
    });

    if (!confirmar.isConfirmed) return;

    await axios.put(`http://localhost:8080/usuarios/${usuario.id}`, {
      ...usuario,
      rolId: obtenerRolId(usuario),
      estado: false
    });

    Swal.fire({
      icon: "success",
      title: "Usuario dado de baja",
      timer: 1800,
      showConfirmButton: false
    });

    cargar();
  };

  return (
    <div>
      <h2>Usuarios</h2>

      <div className="d-flex justify-content-between align-items-center mb-3">
        <input
          className="form-control me-2"
          placeholder="Buscar por nombre, email, teléfono, rol o dependencia"
          value={busqueda}
          onChange={(e) => {
            setPagina(1);
            setBusqueda(e.target.value);
          }}
        />

        <button className="btn btn-primary" onClick={abrirCrear}>
          Crear usuario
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
                <th>Nombre</th>
                <th>Email</th>
                <th>Teléfono</th>
                <th>Rol</th>
                <th>Dependencia</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {usuariosPagina.map((u) => (
                <tr key={u.id} className={!usuarioActivo(u) ? "table-secondary" : ""}>
                  <td>{u.nombre}</td>
                  <td>{u.email}</td>
                  <td>{u.telefono}</td>
                  <td>{u.rol || rolNombre(obtenerRolId(u))}</td>
                  <td>{dependenciaNombre(u.dependenciaId || u.departamentoId)}</td>
                  <td>
                    {usuarioActivo(u) ? (
                      <span className="badge bg-success">ACTIVO</span>
                    ) : (
                      <span className="badge bg-secondary">INACTIVO</span>
                    )}
                  </td>
                  <td>
                    {usuarioActivo(u) ? (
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

          {usuariosFiltrados.length === 0 && (
            <div className="alert alert-info">
              No hay usuarios que coincidan con la búsqueda.
</div>
          )}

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
                  {editandoId ? "Modificar usuario" : "Crear usuario"}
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
                    name="email"
                    type="email"
                    placeholder="Correo"
                    value={form.email}
                    onChange={cambiar}
                    required
                  />

                  <input
                    className="form-control mb-2"
                    name="telefono"
                    placeholder="Teléfono"
                    value={form.telefono}
                    onChange={cambiar}
                    required
                  />

                  <input
                    className="form-control mb-2"
                    name="contrasena"
                    placeholder="Contraseña"
                    value={form.contrasena}
                    onChange={cambiar}
                    required
                  />

                  <select
                    className="form-control mb-2"
                    name="rolId"
                    value={form.rolId}
                    onChange={cambiar}
                  >
                    <option value={1}>Administrador</option>
                    <option value={2}>Empleado-verificador</option>
                    <option value={3}>Empleado-responsable</option>
                    <option value={4}>Ciudadano</option>
                    <option value={5}>Trabajador</option>
                  </select>

                  <select
                    className="form-control mb-2"
                    name="dependenciaId"
                    value={form.dependenciaId}
                    onChange={cambiar}
                    disabled={Number(form.rolId) === 4}
                  >
                    <option value="">Ninguna</option>
                    {departamentos.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.nombre}
                      </option>
                    ))}
                  </select>

                  {Number(form.rolId) === 4 && (
                    <small className="text-muted">
                      Los ciudadanos no pertenecen a una dependencia.
                    </small>
                  )}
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
                    {editandoId ? "Guardar cambios" : "Crear usuario"}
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

export default Usuarios;
