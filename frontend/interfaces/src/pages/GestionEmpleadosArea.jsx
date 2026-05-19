import { useEffect, useState } from "react";
import api from "../services/api";

function GestionEmpleadosArea() {
  const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");
  const departamentoId = usuario.departamentoId || 1;

  const [personal, setPersonal] = useState([]);
  const [editandoId, setEditandoId] = useState(null);

  const [form, setForm] = useState({
    nombre: "",
    puesto: "",
    departamentoId,
    disponible: true
  });

  const cargar = async () => {
    const res = await api.get(`http://localhost:8080/gestion/personal/departamento/${departamentoId}`);
    setPersonal(res.data);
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

  const limpiar = () => {
    setEditandoId(null);
    setForm({
      nombre: "",
      puesto: "",
      departamentoId,
      disponible: true
    });
  };

  const guardar = async (e) => {
    e.preventDefault();

    const data = {
      nombre: form.nombre,
      puesto: form.puesto,
      departamentoId: Number(departamentoId),
      disponible: form.disponible === true || form.disponible === "true"
    };

    if (editandoId) {
      await api.put(`http://localhost:8080/gestion/personal/${editandoId}`, data);
    } else {
      await api.post("http://localhost:8080/gestion/personal", data);
    }

    limpiar();
    cargar();
  };

  const editar = (p) => {
    setEditandoId(p.id);
    setForm({
      nombre: p.nombre || "",
      puesto: p.puesto || "",
      departamentoId,
      disponible: p.disponible !== false
    });
  };

  const bajaLogica = async (p) => {
    const confirmar = confirm(`¿Seguro que deseas dar de baja a ${p.nombre}?`);
    if (!confirmar) return;

    await api.put(`http://localhost:8080/gestion/personal/${p.id}`, {
      nombre: p.nombre,
      puesto: p.puesto,
      departamentoId: Number(departamentoId),
      disponible: false
    });

    cargar();
  };

  return (
    <div>
      <h2>Gestión de empleados del área</h2>

      <p className="text-muted">
        Personal interno asignable a actividades. Estos empleados no tienen acceso al sistema.
      </p>

      <form onSubmit={guardar} className="card card-body mb-4">
        <h5>{editandoId ? "Modificar empleado" : "Agregar empleado"}</h5>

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
          className="form-control mb-3"
          name="disponible"
          value={form.disponible}
          onChange={cambiar}
        >
          <option value="true">Disponible</option>
          <option value="false">Dado de baja</option>
        </select>

        <div className="d-flex gap-2">
          <button className="btn btn-primary">
            {editandoId ? "Guardar cambios" : "Guardar"}
          </button>

          {editandoId && (
            <button type="button" className="btn btn-secondary" onClick={limpiar}>
              Cancelar
            </button>
          )}
</div>
      </form>

      <table className="table table-bordered table-striped">
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Puesto</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>

        <tbody>
          {personal.map((p) => (
            <tr key={p.id} className={p.disponible === false ? "table-secondary" : ""}>
              <td>{p.nombre}</td>
              <td>{p.puesto}</td>
              <td>
                {p.disponible === false ? (
                  <span className="badge bg-secondary">Dado de baja</span>
                ) : (
                  <span className="badge bg-success">Disponible</span>
                )}
              </td>
              <td>
                {p.disponible === false ? (
                  <span className="text-muted">Sin acciones</span>
                ) : (
                  <>
                    <button className="btn btn-warning btn-sm me-2" onClick={() => editar(p)}>
                      Modificar
                    </button>

                    <button className="btn btn-danger btn-sm" onClick={() => bajaLogica(p)}>
                      Dar de baja
                    </button>
</>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
</div>
  );
}

export default GestionEmpleadosArea;
