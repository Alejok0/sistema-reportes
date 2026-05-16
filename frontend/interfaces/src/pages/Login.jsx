import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    contrasena: ""
  });

  const cambiar = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const ingresar = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.get("http://192.168.1.124:8081/usuarios");

      const usuario = res.data.find((u) => u.email === form.email);

      if (!usuario) {
        alert("Usuario no encontrado");
        return;
      }

      localStorage.setItem("usuario", JSON.stringify(usuario));

      navigate("/crear-reporte");

    } catch (error) {
      console.error(error);
      alert("Error al iniciar sesión");
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-md-5">
        <div className="card card-body mt-5">
          <h2 className="mb-4 text-center">Iniciar sesión</h2>

          <form onSubmit={ingresar}>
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

            <button className="btn btn-primary w-100">
              Entrar
            </button>
          </form>

          <div className="text-center mt-3">
            <span>¿No tienes cuenta? </span>
            <Link to="/registro">Crear cuenta</Link>
</div>
</div>
</div>
</div>
  );
}

export default Login;
