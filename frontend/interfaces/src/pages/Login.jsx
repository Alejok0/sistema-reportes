import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  const cambiar = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const rutaPorRol = (rol) => {
    const r = String(rol || "").toUpperCase();

    if (r === "ROLE_ADMINISTRADOR") return "/";
    if (r === "ROLE_VERIFICADOR") return "/moderacion-reportes";
    if (r === "ROLE_RESPONSABLE") return "/inicio-responsable";
    if (r === "ROLE_CIUDADANO") return "/crear-reporte";

    return "/";
  };


  useEffect(() => {
    const usuarioGuardado = JSON.parse(localStorage.getItem("usuario") || "null");

    if (usuarioGuardado?.rol) {
      navigate(rutaPorRol(usuarioGuardado.rol));
    }
  }, []);

  const ingresar = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setCargando(true);

      const res = await api.post("http://localhost:8080/auth/login", {
        email: form.email,
        password: form.password
      });

      const usuario = {
        id: res.data.usuarioId,
        usuarioId: res.data.usuarioId,
        nombre: res.data.nombre,
        email: res.data.email,
        rol: res.data.rol,
        token: res.data.token
      };

      localStorage.setItem("usuario", JSON.stringify(usuario));
      localStorage.setItem("token", res.data.token);

      navigate(rutaPorRol(res.data.rol));
    } catch (error) {
      console.error(error);

      if (error.response?.status === 401 || error.response?.status === 403) {
        setError("Correo o contraseña incorrectos.");
      } else {
        setError("No se pudo iniciar sesión. Revisa que el backend esté encendido.");
      }
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-md-5">
        <div className="card card-body mt-5 shadow-sm">
          <h2 className="mb-4 text-center">Iniciar sesión</h2>

          {error && (
            <div className="alert alert-danger">
              {error}
            </div>
          )}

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
              name="password"
              placeholder="Contraseña"
              value={form.password}
              onChange={cambiar}
              required
            />

            <button className="btn btn-primary w-100" disabled={cargando}>
              {cargando ? "Entrando..." : "Entrar"}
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
