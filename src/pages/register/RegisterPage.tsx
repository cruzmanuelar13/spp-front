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
        message: "Validation error",
        description: "Passwords do not match",
        placement: "topRight",
      });
      return;
    }

    setLoading(true);

    try {
      const response = await AuthService.register(name, email, password);
      api.success({
        message: "Registration successful",
        description: "Your account has been created successfully",
        placement: "topRight",
      });
      console.log(response.data);
    } catch (err) {
      console.log(`err: ${err}`);

      api.error({
        message: "Registration error",
        description: "The account could not be created, please try again",
        placement: "topRight",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="register-page">
      {contextHolder}
      <section className="register-card" aria-label="Staff registration">
        <div className="register-card__header">
          <p className="eyebrow">Internal access</p>
          <h2>Create account</h2>
        </div>

        <form
          className="register-form"
          onSubmit={handleRegister}
        >
          <label className="field">
            <span>Full name</span>
            <div className="field-input">
              <input
                type="text" name="name" placeholder="John Smith" autoComplete="name"
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          </label>

          <label className="field">
            <span>Email</span>
            <div className="field-input">
              <input
                type="email" name="email" placeholder="user@gmail.com" autoComplete="email"
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </label>

          <label className="field">
            <span>Password</span>
            <div className="field-input">
              <input
                onChange={(e) => setPassword(e.target.value)}
                type="password" name="password" placeholder="Create a password" autoComplete="new-password"
              />
            </div>
          </label>

          <label className="field">
            <span>Confirm password</span>
            <div className="field-input">
              <input
                onChange={(e) => setConfirmPassword(e.target.value)}
                type="password" name="confirmPassword" placeholder="Repeat your password" autoComplete="new-password"
              />
            </div>
          </label>

          <button type="submit" disabled={loading} className="register-button">
            {
              loading
              ? <>
                <Loader className="[animation:spin_2s_linear_infinite]"/>
                Creating account
              </>
              : <>
                <UserPlus size={18} />
                  Register
                </>
            }
          </button>
        </form>

        <div className="register-footer">
          <span>Secure environment for authorized staff</span>
        </div>
      </section>
    </main>
  );
}