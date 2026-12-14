import { Loader, ShieldCheck } from "lucide-react";
import "./LoginPage.css";
import { notification } from "antd";
import { AuthService } from "../../services/auth.service";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/auth.store";

export default function LoginPage() {

  const navigate = useNavigate();
  const setToken = useAuthStore((state) => state.setToken);
  const setUser = useAuthStore((state) => state.setUser);

  const [api, contextHolder] = notification.useNotification();
  const [email, setEmail] = useState("admin@gmail.com");
  const [password, setPassword] = useState("Admin123!");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {

    e.preventDefault();
    setLoading(true);

    try {
      const response = await AuthService.login(email, password);
      setToken(response.data.token);
      setUser(response.data.user);

      navigate("/");
      api.success({
        message: "Bienvenido",
        description: "Has iniciado sesión correctamente",
        placement: "topRight",
      });
    } catch (err) {
      console.log(`err: ${err}`);
      
      api.error({
        message: "Error al iniciar sesión",
        description: "Correo o contraseña incorrectos",
        placement: "topRight",
      });
    } finally {
      setLoading(false);
    }
  } 

  return (
    <main className="login-page">
      {contextHolder}
      <section className="login-card" aria-label="Acceso del personal">
        <div className="login-card__header">
          <p className="eyebrow">Acceso interno</p>
          <h2>Inicia sesión en el sistema</h2>
        </div>

        <form
          className="login-form"
          onSubmit={handleLogin}
        >
          <label className="field">
            <span>Correo</span>
            <div className="field-input">
              <input 
                value={email}
                type="email" name="email" placeholder="usuario@gmail.com" autoComplete="email"
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </label>

          <label className="field">
            <span>Contraseña</span>
            <div className="field-input">
              <input 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password" name="password" placeholder="Ingresa tu contraseña" autoComplete="current-password"
              />
            </div>
          </label>

          <div className="login-options">
            <div></div>
            <a href="/" className="help-link">¿Olvidaste tu contraseña?</a>
          </div>

          <button type="submit" disabled={loading} className="login-button">
            {
              loading
              ? <>
                <Loader className="[animation:spin_2s_linear_infinite]"/>
                Ingresando
              </>
              : <>
                <ShieldCheck size={18} />
                  Ingresar al sistema
                </>
            }
          </button>
        </form>

        <div className="login-footer">
          <span>Entorno seguro para personal autorizado</span>
        </div>
      </section>
    </main>
  );
}