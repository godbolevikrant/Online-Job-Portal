
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const closeMenu = () => setOpen(false);

  const handleLogout = () => {
    closeMenu();
    logout();
    navigate("/");
  };

  const isEmployer = user?.role === "employer";
  const isSeeker = user?.role === "seeker";

  const roleLabel = isEmployer
    ? "Employer"
    : isSeeker
      ? "Job Seeker"
      : "";

  const linkClass = ({ isActive }) =>
    `nav-link rounded-pill px-3 fw-medium ${
      isActive ? "active bg-primary-subtle text-primary-emphasis" : ""
    }`;

  return (
    <nav className="navbar navbar-expand-lg bg-body border-bottom shadow-sm sticky-top py-2">
      <div className="container">

        {/* Brand */}
        <Link
          className="navbar-brand d-flex align-items-center gap-2 me-lg-4"
          to="/"
          onClick={closeMenu}
        >
          <span className="d-inline-flex align-items-center justify-content-center bg-primary text-white rounded-3 p-2">
            <i className="bi bi-briefcase-fill"></i>
          </span>

          <span className="fw-bold fs-4">
            Job<span className="text-primary">Connect</span>
          </span>
        </Link>

        {/* Mobile Toggle */}
        <button
          className="navbar-toggler border-0 shadow-none"
          type="button"
          aria-controls="northNavbar"
          aria-expanded={open}
          aria-label="Toggle navigation"
          onClick={() => setOpen((prev) => !prev)}
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div
          className={`collapse navbar-collapse ${open ? "show" : ""}`}
          id="northNavbar"
        >

          {/* Navigation Links */}
          <ul className="navbar-nav me-auto mb-2 mb-lg-0 gap-lg-1 mt-3 mt-lg-0">

            {/* Browse Jobs - Both Roles */}
            <li className="nav-item">
              <NavLink
                to="/jobs"
                className={linkClass}
                onClick={closeMenu}
              >
                <i className="bi bi-search me-2"></i>
                Browse Jobs
              </NavLink>
            </li>

            {/* Employer Links */}
            {isEmployer && (
              <>
                <li className="nav-item">
                  <NavLink
                    to="/employer"
                    end
                    className={linkClass}
                    onClick={closeMenu}
                  >
                    <i className="bi bi-grid me-2"></i>
                    My Jobs
                  </NavLink>
                </li>

                <li className="nav-item">
                  <NavLink
                    to="/employer/jobs/new"
                    className={linkClass}
                    onClick={closeMenu}
                  >
                    <i className="bi bi-plus-circle me-2"></i>
                    Post a Job
                  </NavLink>
                </li>
              </>
            )}

            {/* Job Seeker Link */}
            {isSeeker && (
              <li className="nav-item">
                <NavLink
                  to="/dashboard"
                  className={linkClass}
                  onClick={closeMenu}
                >
                  <i className="bi bi-file-earmark-text me-2"></i>
                  My Applications
                </NavLink>
              </li>
            )}

            {/* About - Hidden for Employer */}
            {!isEmployer && (
              <li className="nav-item">
                <NavLink
                  to="/about"
                  className={linkClass}
                  onClick={closeMenu}
                >
                  <i className="bi bi-info-circle me-2"></i>
                  About
                </NavLink>
              </li>
            )}

            {/* Contact - Hidden for Employer */}
            {!isEmployer && (
              <li className="nav-item">
                <NavLink
                  to="/contact"
                  className={linkClass}
                  onClick={closeMenu}
                >
                  <i className="bi bi-envelope me-2"></i>
                  Contact
                </NavLink>
              </li>
            )}
          </ul>

          {/* Right Side */}
          <div className="d-flex flex-column flex-lg-row align-items-stretch align-items-lg-center gap-2 pb-3 pb-lg-0">

            {user ? (
              <div className="dropdown">

                <button
                  type="button"
                  className="btn btn-light border rounded-pill d-flex align-items-center gap-2 py-1 ps-1 pe-3 w-100"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  {/* User Avatar */}
                  <span className="d-inline-flex align-items-center justify-content-center bg-primary text-white fw-semibold rounded-circle px-3 py-2 lh-1">
                    {user.name?.charAt(0).toUpperCase() || "U"}
                  </span>

                  {/* User Details */}
                  <span className="text-start lh-sm me-auto">
                    <span className="d-block fw-semibold small">
                      {user.name}
                    </span>

                    {roleLabel && (
                      <span className="d-block text-secondary small">
                        {roleLabel}
                      </span>
                    )}
                  </span>

                  <i className="bi bi-chevron-down small text-secondary"></i>
                </button>

                {/* Dropdown Menu */}
                <ul className="dropdown-menu dropdown-menu-lg-end shadow border-0 mt-2 w-100">

                  <li>
                    <h6 className="dropdown-header">
                      Signed in as
                    </h6>

                    <div className="px-3 pb-2 fw-semibold text-truncate">
                      {user.name}
                    </div>
                  </li>

                  <li>
                    <hr className="dropdown-divider" />
                  </li>

                  {/* Employer Dropdown Links */}
                  {isEmployer && (
                    <>
                      <li>
                        <Link
                          className="dropdown-item"
                          to="/employer"
                          onClick={closeMenu}
                        >
                          <i className="bi bi-grid me-2"></i>
                          My Jobs
                        </Link>
                      </li>

                      <li>
                        <Link
                          className="dropdown-item"
                          to="/employer/jobs/new"
                          onClick={closeMenu}
                        >
                          <i className="bi bi-plus-circle me-2"></i>
                          Post a Job
                        </Link>
                      </li>
                    </>
                  )}

                  {/* Job Seeker Dropdown Link */}
                  {isSeeker && (
                    <li>
                      <Link
                        className="dropdown-item"
                        to="/dashboard"
                        onClick={closeMenu}
                      >
                        <i className="bi bi-file-earmark-text me-2"></i>
                        My Applications
                      </Link>
                    </li>
                  )}

                  <li>
                    <hr className="dropdown-divider" />
                  </li>

                  {/* Logout */}
                  <li>
                    <button
                      type="button"
                      className="dropdown-item text-danger"
                      onClick={handleLogout}
                    >
                      <i className="bi bi-box-arrow-right me-2"></i>
                      Log Out
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="btn btn-outline-secondary rounded-pill fw-semibold px-4"
                  onClick={closeMenu}
                >
                  Log In
                </Link>

                <Link
                  to="/register"
                  className="btn btn-primary rounded-pill fw-semibold px-4"
                  onClick={closeMenu}
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
