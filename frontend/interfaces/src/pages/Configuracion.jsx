import { useEffect, useState } from "react";
import api from "../services/api";

function Configuracion() {
  const usuario = JSON.parse(localStorage.getItem("usuario") || "{}");

  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("darkMode") === "true"
  );

  const [form, setForm] = useState({
    actual: "",
    nueva: "",
    confirmar: ""
  });

  useEffect(() => {
    document.body.classList.toggle("dark-mode", darkMode);
    localStorage.setItem("darkMode", darkMode);
  }, [darkMode]);

  const cambiar = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const cambiarPassword = async (e) => {
    e.preventDefault();

    if (form.nueva !== form.confirmar) {
      alert("La nueva contraseña no coincide");
      return;
    }

    try {
      const res = await api.get("http://localhost:8080/usuarios");
      const usuarioActual = res.data.find((u) => Number(u.id) === Number(usuario.id));

      if (!usuarioActual) {
        alert("No se encontró el usuario");
        return;
      }

      if (usuarioActual.contrasena && usuarioActual.contrasena !== form.actual) {
        alert("La contraseña actual es incorrecta");
        return;
      }

      await api.put(`http://localhost:8080/usuarios/${usuario.id}`, {
        nombre: usuarioActual.nombre,
        email: usuarioActual.email,
        telefono: usuarioActual.telefono,
        rolId: obtenerRolId(usuarioActual.rol),
        estado: usuarioActual.estado,
        contrasena: form.nueva
      });

      alert("Contraseña actualizada correctamente");

      setForm({
        actual: "",
        nueva: "",
        confirmar: ""
      });

    } catch (error) {
      console.error(error);
      alert("Error al cambiar contraseña");
    }
  };

  const obtenerRolId = (rol) => {
    const r = String(rol || "").toLowerCase();

    if (r.includes("administrador")) return 1;
    if (r.includes("verificador")) return 2;
    if (r.includes("responsable")) return 3;
    if (r.includes("ciudadano")) return 4;

    return 4;
  };

  return (
    <div>
      <h2>Configuración</h2>

      <div className="card card-body mb-4">
        <h5>Apariencia</h5>

        <div className="form-check form-switch mt-2">
          <input
            className="form-check-input"
            type="checkbox"
            checked={darkMode}
            onChange={() => setDarkMode(!darkMode)}
            id="modoOscuro"
          />

          <label className="form-check-label" htmlFor="modoOscuro">
            Activar modo oscuro
          </label>
</div>
</div>

      <div className="card card-body">
        <h5>Cambiar contraseña</h5>

        <form onSubmit={cambiarPassword}>
          <input
            className="form-control mb-3"
            type="password"
            name="actual"
            placeholder="Contraseña actual"
            value={form.actual}
            onChange={cambiar}
            required
          />

          <input
            className="form-control mb-3"
            type="password"
            name="nueva"
            placeholder="Nueva contraseña"
            value={form.nueva}
            onChange={cambiar}
            required
          />

          <input
            className="form-control mb-3"
            type="password"
            name="confirmar"
            placeholder="Confirmar nueva contraseña"
            value={form.confirmar}
            onChange={cambiar}
            required
          />

          <button className="btn btn-primary">
            Guardar contraseña
          </button>
        </form>
</div>
</div>
  );
}

export default Configuracion;
