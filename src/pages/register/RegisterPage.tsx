import { Loader, UserPlus } from "lucide-react";
import "./RegisterPage.css";
import { notification } from "antd";
import { AuthService } from "../../services/auth.service";
import { useState } from "react";

export default function RegisterPage() {

  const [api, contextHolder] = notification.useNotification();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {

    e.preventDefault();

    if (password !== confirmPassword) {
      api.error({
        message: "Error de validación",
        description: "Las contraseñas no coinciden",
        placement: "topRight",
      });
      return;
    }

    setLoading(true);

    try {
      const response = await AuthService.register(name, email, password);
      api.success({
        message: "Registro exitoso",
        description: "Tu cuenta ha sido creada correctamente",
        placement: "topRight",
      });
      console.log(response.data);
    } catch (err) {
      console.log(`err: ${err}`);

      api.error({
        message: "Error al registrarse",
        description: "No se pudo crear la cuenta, intenta nuevamente",
        placement: "topRight",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="register-page">
      {contextHolder}
      <section className="register-card" aria-label="Registro de personal">
        <div className="register-card__header">
          <p className="eyebrow">Acceso interno</p>
          <h2>Crear cuenta</h2>
        </div>

        <form
          className="register-form"
          onSubmit={handleRegister}
        >
          <label className="field">
            <span>Nombre completo</span>
            <div className="field-input">
              <input
                type="text" name="name" placeholder="Juan Pérez" autoComplete="name"
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          </label>

          <label className="field">
            <span>Correo</span>
            <div className="field-input">
              <input
                type="email" name="email" placeholder="user@gmail.com" autoComplete="email"
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </label>

          <label className="field">
            <span>Contraseña</span>
            <div className="field-input">
              <input
                onChange={(e) => setPassword(e.target.value)}
                type="password" name="password" placeholder="Crea una contraseña" autoComplete="new-password"
              />
            </div>
          </label>

          <label className="field">
            <span>Confirmar contraseña</span>
            <div className="field-input">
              <input
                onChange={(e) => setConfirmPassword(e.target.value)}
                type="password" name="confirmPassword" placeholder="Repite tu contraseña" autoComplete="new-password"
              />
            </div>
          </label>

          <button type="submit" disabled={loading} className="register-button">
            {
              loading
              ? <>
                <Loader className="[animation:spin_2s_linear_infinite]"/>
                Creando cuenta
              </>
              : <>
                <UserPlus size={18} />
                  Registrarme
                </>
            }
          </button>
        </form>

        <div className="register-footer">
          <span>Ambiente seguro para el personal autorizado</span>
        </div>
      </section>
    </main>
  );
}