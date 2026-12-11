
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-dark text-light pt-5 pb-3 mt-auto">
      <div className="container">

        <div className="row g-4 pb-4">

          {/* Brand Section */}
          <div className="col-lg-4 col-md-6">
            <Link
              to="/"
              className="text-decoration-none text-white d-inline-flex align-items-center gap-2 mb-3"
            >
              <span className="bg-primary rounded-3 p-2">
                <i className="bi bi-briefcase-fill fs-5"></i>
              </span>
              <span className="fs-3 fw-bold">
                Job<span className="text-primary">Connect</span>
              </span>
            </Link>

            <p className="text-secondary pe-lg-5">
              Connecting talented people with great opportunities.
              Find your dream job or discover the right talent with
              Job<span className="text-primary">Connect</span>.
            </p>

            <div className="d-flex gap-3 mt-3">
              <a href="https://facebook.com" className="text-secondary fs-5" aria-label="Facebook">
                <i className="bi bi-facebook"></i>
              </a>
              <a href="https://linkedin.com" className="text-secondary fs-5" aria-label="LinkedIn">
                <i className="bi bi-linkedin"></i>
              </a>
              <a href="https://instagram.com" className="text-secondary fs-5" aria-label="Instagram">
                <i className="bi bi-instagram"></i>
              </a>
              <a href="https://x.com" className="text-secondary fs-5" aria-label="X">
                <i className="bi bi-twitter-x"></i>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="col-lg-2 col-md-6 col-6">
            <h6 className="text-white fw-bold mb-3">Quick Links</h6>
            <ul className="list-unstyled d-grid gap-2">
              <li><Link to="/" className="text-secondary text-decoration-none">Home</Link></li>
              <li><Link to="/jobs" className="text-secondary text-decoration-none">Browse Jobs</Link></li>
              <li><Link to="/login" className="text-secondary text-decoration-none">Login</Link></li>
              <li><Link to="/register" className="text-secondary text-decoration-none">Register</Link></li>
            </ul>
          </div>

          {/* For Employers */}
          <div className="col-lg-2 col-md-6 col-6">
            <h6 className="text-white fw-bold mb-3">For Employers</h6>
            <ul className="list-unstyled d-grid gap-2">
              <li><Link to="/employer/jobs/new" className="text-secondary text-decoration-none">Post a Job</Link></li>
              <li><Link to="/employer" className="text-secondary text-decoration-none">Manage Jobs</Link></li>
              <li><Link to="/register" className="text-secondary text-decoration-none">Hire Talent</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="col-lg-4 col-md-6">
            <h6 className="text-white fw-bold mb-3">Get in Touch</h6>

            <p className="text-secondary mb-2">
              <i className="bi bi-envelope me-2 text-primary"></i>
              support@jobconnect.com
            </p>

            <p className="text-secondary mb-2">
              <i className="bi bi-telephone me-2 text-primary"></i>
              +91 98765 43210
            </p>

            <p className="text-secondary mb-0">
              <i className="bi bi-geo-alt me-2 text-primary"></i>
              India
            </p>
          </div>

        </div>

        <hr className="border-secondary opacity-50" />

        {/* Bottom Footer */}
        <div className="row align-items-center text-center text-md-start g-3 pt-2">

          <div className="col-md-6">
            <p className="text-secondary small mb-0">
              © {new Date().getFullYear()} JobConnect. All rights reserved.
            </p>
          </div>

          <div className="col-md-6">
            <div className="d-flex justify-content-center justify-content-md-end gap-3 flex-wrap">
              <Link to="/privacy" className="text-secondary small text-decoration-none">
                Privacy Policy
              </Link>

              <Link to="/terms" className="text-secondary small text-decoration-none">
                Terms & Conditions
              </Link>
            </div>
          </div>

        </div>

      </div>
    </footer>
  );
}
