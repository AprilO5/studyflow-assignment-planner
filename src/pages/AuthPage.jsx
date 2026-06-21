import { useState } from "react";
import { usePlanner } from "../context/PlannerContext";

export default function AuthPage() {
  const { login, signup, error } = usePlanner();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    name: "April Lindie",
    email: "april@example.com",
    password: "password123",
  });

  const handleChange = ({ target }) => {
    setForm((current) => ({ ...current, [target.name]: target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const authAction = mode === "login" ? login : signup;
    await authAction(form);
  };

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <div className="auth-copy">
          <span className="brand-mark">S</span>
          <p className="eyebrow light">StudyFlow</p>
          <h1>Plan schoolwork with less panic.</h1>
          <p>
            Sign in to manage your own courses, assignments, and study sessions.
            Each account only has access to its own records.
          </p>
        </div>

        <form className="auth-card" onSubmit={handleSubmit}>
          <p className="eyebrow">Account</p>
          <h2>{mode === "login" ? "Welcome back" : "Create your account"}</h2>
          {error && <div className="form-error">{error}</div>}

          {mode === "signup" && (
            <label className="field">
              Name
              <input name="name" value={form.name} onChange={handleChange} required />
            </label>
          )}
          <label className="field">
            Email
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
            />
          </label>
          <label className="field">
            Password
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              required
            />
          </label>

          <button className="primary-button">
            {mode === "login" ? "Log in" : "Sign up"}
          </button>
          <button
            type="button"
            className="text-button"
            onClick={() => setMode(mode === "login" ? "signup" : "login")}
          >
            {mode === "login"
              ? "Need an account? Sign up"
              : "Already have an account? Log in"}
          </button>
        </form>
      </section>
    </main>
  );
}
