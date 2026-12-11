import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const change = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const user = await login(form);
      navigate(location.state?.from || (user.role === "employer" ? "/employer" : "/dashboard"), { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-8 col-lg-6 col-xl-5">
          <div className="card border-0 shadow-lg rounded-4">
            <div className="card-body p-4 p-md-5">
              {/* Heading */}
              <div className="text-center mb-4">
                <span className="d-inline-flex align-items-center justify-content-center bg-primary-subtle text-primary rounded-circle p-3 mb-3">
                  <i className="bi bi-person-lock fs-3"></i>
                </span>
                <h1 className="h3 fw-bold mb-1">Welcome back</h1>
                <p className="text-secondary mb-0">
                  Log in to continue to your account.
                </p>
              </div>

              <form onSubmit={submit} noValidate={false}>
                {/* Email */}
                <div className="mb-3">
                  <label htmlFor="email" className="form-label fw-semibold">
                    Email
                  </label>
                  <div className="input-group input-group-lg">
                    <span className="input-group-text bg-body-tertiary">
                      <i className="bi bi-envelope text-secondary"></i>
                    </span>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      className="form-control"
                      placeholder="you@example.com"
                      autoComplete="email"
                      value={form.email}
                      onChange={change}
                      required
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="mb-4">
                  <label htmlFor="password" className="form-label fw-semibold">
                    Password
                  </label>
                  <div className="input-group input-group-lg">
                    <span className="input-group-text bg-body-tertiary">
                      <i className="bi bi-lock text-secondary"></i>
                    </span>
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      className="form-control"
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      value={form.password}
                      onChange={change}
                      required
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
                  </div>
                </div>

                {/* Error */}
                {error && (
                  <div
                    className="alert alert-danger d-flex align-items-start gap-2 py-2"
                    role="alert"
                  >
                    <i className="bi bi-exclamation-circle mt-1"></i>
                    <span>{error}</span>
                  </div>
                )}

                {/* Submit */}
                <button
                  className="btn btn-primary btn-lg w-100 fw-semibold"
                  type="submit"
                  disabled={busy}
                >
                  {busy ? (
                    <>
                      <span
                        className="spinner-border spinner-border-sm me-2"
                        aria-hidden="true"
                      ></span>
                      Logging in…
                    </>
                  ) : (
                    "Log in"
                  )}
                </button>
              </form>

              <hr className="my-4" />

              <p className="text-center text-secondary mb-0">
                New here?{" "}
                <Link to="/register" className="fw-semibold text-decoration-none">
                  Create an account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}