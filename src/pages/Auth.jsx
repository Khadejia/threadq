import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useStore } from "../store.jsx";
import { DEMO } from "../data.js";
import { useTitle } from "../lib.js";

const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

export default function Auth({ mode }) {
  const signupMode = mode === "signup";
  useTitle(signupMode ? "Sign up" : "Log in");
  const { signup, login, loginDemo, session, resetDemo } = useStore();
  const { state } = useLocation();
  const from = state?.from || "/";
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  if (session) return <Navigate to={from} replace />;

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (signupMode && form.name.trim().length < 2)
      next.name = "Enter your name (at least 2 characters).";
    if (!emailOk(form.email)) next.email = "Enter a valid email address.";
    if (signupMode ? form.password.length < 8 : form.password.length === 0)
      next.password = signupMode ? "Use at least 8 characters." : "Enter your password.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    const result = signupMode ? await signup(form) : await login(form);
    setBusy(false);
    if (!result.ok) setErrors({ form: result.error });
  };

  const field = (name, label, type, extra = {}) => (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        type={type}
        value={form[name]}
        onChange={set(name)}
        aria-invalid={!!errors[name]}
        aria-describedby={errors[name] ? `${name}-err` : undefined}
        {...extra}
      />
      {errors[name] && (
        <p id={`${name}-err`} className="error" role="alert">
          {errors[name]}
        </p>
      )}
    </div>
  );

  return (
    <div className="container narrow">
      <form className="panel form" onSubmit={submit} noValidate>
        <h1 className="auth-title">{signupMode ? "Create your account" : "Welcome back"}</h1>
        {signupMode && field("name", "Name", "text", { autoComplete: "name" })}
        {field("email", "Email", "email", { autoComplete: "email" })}
        {field("password", "Password", "password", {
          autoComplete: signupMode ? "new-password" : "current-password",
        })}
        {errors.form && (
          <p className="error" role="alert">
            {errors.form}
          </p>
        )}
        <button className="btn btn--primary" type="submit" disabled={busy}>
          {busy ? "One moment..." : signupMode ? "Create account" : "Log in"}
        </button>
        <p className="auth-alt">
          {signupMode ? "Already have an account?" : "New here?"}{" "}
          <Link to={signupMode ? "/login" : "/signup"} state={state} className="linkbtn">
            {signupMode ? "Log in" : "Create an account"}
          </Link>
        </p>
      </form>

      <div className="panel demo">
        <h2>Just looking around?</h2>
        <p>
          Try the demo account ({DEMO.email} / {DEMO.password}) with existing questions and answers.
        </p>
        <button className="btn btn--ghost" onClick={loginDemo}>
          Use the demo account
        </button>
        <p className="auth-note">
          This is a front-end portfolio project. Accounts are saved only in this browser, so please
          do not use a real password.{" "}
          <button
            className="linkbtn"
            onClick={() => window.confirm("Reset all demo data and accounts?") && resetDemo()}
          >
            Reset demo data
          </button>
        </p>
      </div>
    </div>
  );
}
