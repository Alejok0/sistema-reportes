import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

function Registro() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    nombre: "",
    email: "",
    contrasena: "",
    telefono: ""
  });

  const cambiar = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const registrar = async (e) => {
    e.preventDefault();

    try {
      await axios.post("http://192.168.1.124:8081/usuarios", {
        nombre: form.nombre,
        email: form.email,
        contrasena: form.contrasena,
        telefono: form.telefono,
        rolId: 4,
        estado: true
      });

      alert("Usuario registrado correctamente. Ahora inicia sesión.");
      navigate("/login");

    } catch (error) {
      console.error(error);
      alert("Error al registrar usuario");
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-md-5">
        <div className="card card-body mt-5">
          <h2 className="mb-4 text-center">Crear cuenta</h2>

          <form onSubmit={registrar}>
            <input
              className="form-control mb-3"
              name="nombre"
              placeholder="Nombre completo"
              value={form.nombre}
              onChange={cambiar}
              required
            />

            <input
              className="form-control mb-3"
              type="email"
              name="email"
              placeholder="Correo electrónico"
              value={form.email}
              onChange={cambiar}
              required
            />

            <input
              className="form-control mb-3"
              type="password"
              name="contrasena"
              placeholder="Contraseña"
              value={form.contrasena}
              onChange={cambiar}
              required
            />

            <input
              className="form-control mb-3"
              name="telefono"
              placeholder="Teléfono"
              value={form.telefono}
              onChange={cambiar}
              required
            />

            <button className="btn btn-primary w-100">
              Registrarme
            </button>
          </form>

          <div className="text-center mt-3">
            <span>¿Ya tienes cuenta? </span>
            <Link to="/login">Inicia sesión</Link>
</div>
</div>
</div>
</div>
  );
}

export default Registro;
