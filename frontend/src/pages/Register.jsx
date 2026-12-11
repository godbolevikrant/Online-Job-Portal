import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";

function Field({ id, label, icon, error, hint, children }) {
  return (
    <div className="mb-3">
      <label htmlFor={id} className="form-label fw-semibold">
        {label}
      </label>
      <div className="input-group input-group-lg has-validation">
        <span className="input-group-text bg-body-tertiary">
          <i className={`bi ${icon} text-secondary`}></i>
        </span>
        {children}
      </div>
      {error ? (
        <div className="invalid-feedback d-block">{error}</div>
      ) : (
        hint && <div className="form-text">{hint}</div>
      )}
    </div>
  );
}

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "seeker", companyName: "" });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const change = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setErrors({});
    setBusy(true);
    try {
      const user = await register(form);
      navigate(user.role === "employer" ? "/employer" : "/jobs", { replace: true });
    } catch (err) {
      setError(err.message);
      setErrors(err.errors || {});
    } finally {
      setBusy(false);
    }
  };

  const isEmployer = form.role === "employer";
  const cls = (name) => `form-control ${errors[name] ? "is-invalid" : ""}`;

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-9 col-lg-7 col-xl-6">
          <div className="card border-0 shadow-lg rounded-4">
            <div className="card-body p-4 p-md-5">
              {/* Heading */}
              <div className="text-center mb-4">
                <span className="d-inline-flex align-items-center justify-content-center bg-primary-subtle text-primary rounded-circle p-3 mb-3">
                  <i className="bi bi-person-plus fs-3"></i>
                </span>
                <h1 className="h3 fw-bold mb-1">Create your account</h1>
                <p className="text-secondary mb-0">
                  It takes less than a minute.
                </p>
              </div>

              <form onSubmit={submit} noValidate>
                {/* Role picker */}
                <fieldset className="mb-4">
                  <legend className="form-label fw-semibold fs-6">I want to</legend>
                  <div className="row g-2">
                    <div className="col-6">
                      <input
                        type="radio"
                        className="btn-check"
                        name="role"
                        id="role-seeker"
                        value="seeker"
                        checked={!isEmployer}
                        onChange={change}
                      />
                      <label
                        className="btn btn-outline-primary w-100 py-3 d-flex flex-column align-items-center gap-1"
                        htmlFor="role-seeker"
                      >
                        <i className="bi bi-search fs-4"></i>
                        <span className="fw-semibold">Find a job</span>
                      </label>
                    </div>

                    <div className="col-6">
                      <input
                        type="radio"
                        className="btn-check"
                        name="role"
                        id="role-employer"
                        value="employer"
                        checked={isEmployer}
                        onChange={change}
                      />
                      <label
                        className="btn btn-outline-primary w-100 py-3 d-flex flex-column align-items-center gap-1"
                        htmlFor="role-employer"
                      >
                        <i className="bi bi-people fs-4"></i>
                        <span className="fw-semibold">Hire people</span>
                      </label>
                    </div>
                  </div>
                </fieldset>

                {/* Full name */}
                <Field id="name" label="Full name" icon="bi-person" error={errors.name}>
                  <input
                    id="name"
                    name="name"
                    className={cls("name")}
                    placeholder="Your full name"
                    autoComplete="name"
                    value={form.name}
                    onChange={change}
                    aria-invalid={!!errors.name}
                  />
                </Field>

                {/* Company (employers only) */}
                {isEmployer && (
                  <Field
                    id="companyName"
                    label="Company name"
                    icon="bi-building"
                    error={errors.companyName}
                  >
                    <input
                      id="companyName"
                      name="companyName"
                      className={cls("companyName")}
                      placeholder="Your company"
                      autoComplete="organization"
                      value={form.companyName}
                      onChange={change}
                      aria-invalid={!!errors.companyName}
                    />
                  </Field>
                )}

                {/* Email */}
                <Field id="email" label="Email" icon="bi-envelope" error={errors.email}>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    className={cls("email")}
                    placeholder="you@example.com"
                    autoComplete="email"
                    value={form.email}
                    onChange={change}
                    aria-invalid={!!errors.email}
                  />
                </Field>

                {/* Password */}
                <Field
                  id="password"
                  label="Password"
                  icon="bi-lock"
                  error={errors.password}
                  hint="Use at least 8 characters."
                >
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    className={cls("password")}
                    placeholder="Create a password"
                    autoComplete="new-password"
                    value={form.password}
                    onChange={change}
                    aria-invalid={!!errors.password}
                  />
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                  >
                    <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`}></i>
                  </button>
                </Field>

                {/* General error */}
                {error && (
                  <div
                    className="alert alert-danger d-flex align-items-start gap-2 py-2 mt-4"
                    role="alert"
                  >
                    <i className="bi bi-exclamation-circle mt-1"></i>
                    <span>{error}</span>
                  </div>
                )}

                {/* Submit */}
                <button
                  className="btn btn-primary btn-lg w-100 fw-semibold mt-3"
                  type="submit"
                  disabled={busy}
                >
                  {busy ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm me-2"
                        aria-hidden="true"
                      ></span>
                      Creating account…
                    </>
                  ) : (
                    "Create account"
                  )}
                </button>
              </form>

              <hr className="my-4" />

              <p className="text-center text-secondary mb-0">
                Already have an account?{" "}
                <Link to="/login" className="fw-semibold text-decoration-none">
                  Log in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}